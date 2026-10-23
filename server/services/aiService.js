const Anthropic = require('@anthropic-ai/sdk');
const AIResponse = require('../models/AIResponse');

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MODEL = process.env.AI_MODEL || 'claude-sonnet-4-6';

const MAX_RETRIES = 2;
const BASE_DELAY_MS = 500;
const REQUEST_TIMEOUT_MS = 20000;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Custom error so callers can distinguish "AI is temporarily unavailable"
// (retry later / degrade gracefully) from a genuine bug in our own code.
class AIUnavailableError extends Error {
  constructor(message, cause) {
    super(message);
    this.name = 'AIUnavailableError';
    this.cause = cause;
  }
}

// Every AI feature in the app funnels through this one file. Swapping providers
// (e.g. to OpenAI/Gemini) later means editing `callModel` only.
//
// Handles three failure modes explicitly:
// - Rate limits (429) / overload (529) → retried with backoff, since these are transient
// - Timeouts → aborted after REQUEST_TIMEOUT_MS so a hung request can't block the AI race forever
// - Anything else (auth errors, bad requests) → fails fast, no retry, surfaced as AIUnavailableError
async function callModel(prompt, { maxTokens = 1000 } = {}) {
  let lastError;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await anthropic.messages.create(
        { model: MODEL, max_tokens: maxTokens, messages: [{ role: 'user', content: prompt }] },
        { signal: controller.signal }
      );
      clearTimeout(timeout);

      const text = response.content.find((b) => b.type === 'text')?.text || '';
      if (!text.trim()) {
        // Empty response is unusual but not an exception — treat as a soft failure so
        // callers get a chance to fall back rather than storing a blank AI answer.
        throw new AIUnavailableError('AI returned an empty response');
      }
      return { text, tokensUsed: response.usage?.output_tokens || 0 };
    } catch (err) {
      clearTimeout(timeout);
      lastError = err;

      const status = err?.status;
      const isRetryable = status === 429 || status === 529 || err.name === 'AbortError';

      if (!isRetryable || attempt === MAX_RETRIES) break;

      await sleep(BASE_DELAY_MS * 2 ** attempt); // 500ms, 1000ms
    }
  }

  throw new AIUnavailableError(`AI request failed after ${MAX_RETRIES + 1} attempt(s): ${lastError.message}`, lastError);
}

async function logAIResponse({ questionId, answerId, feature, prompt, rawResponse, tokensUsed }) {
  await AIResponse.create({ questionId, answerId, feature, prompt, rawResponse, model: MODEL, tokensUsed });
}

// --- 1. Answer generation (the AI Answer Race fallback) ---
async function generateAnswer({ title, body, questionId }) {
  const prompt = `You are an expert on a Q&A learning platform. Answer this question clearly, accurately, and concisely. Include code examples if relevant.

Question title: ${title}
Question body: ${body}

Respond with ONLY the answer text (no preamble like "Here's the answer:").`;

  const { text, tokensUsed } = await callModel(prompt, { maxTokens: 1200 }); // let this one throw — no answer text means the race genuinely has nothing to post
  await logAIResponse({ questionId, feature: 'answer_generation', prompt, rawResponse: text, tokensUsed });

  let confidence;
  try {
    confidence = await estimateConfidence(text, title);
  } catch (err) {
    console.error('estimateConfidence degraded, defaulting to null:', err.message);
    confidence = null; // the answer itself still posts; UI just won't show a confidence figure
  }
  return { body: text, confidence };
}

async function estimateConfidence(answerText, questionTitle) {
  const prompt = `On a scale of 0-100, how confident are you that this answer to "${questionTitle}" is accurate and complete? Respond with ONLY a number.

Answer: ${answerText}`;
  const { text } = await callModel(prompt, { maxTokens: 10 });
  const num = parseInt(text.match(/\d+/)?.[0] || '70', 10);
  return Math.min(100, Math.max(0, num));
}

// --- 2. Duplicate question detection ---
async function findDuplicates(newTitle, candidateQuestions) {
  if (candidateQuestions.length === 0) return [];
  const list = candidateQuestions.map((q, i) => `${i}. ${q.title}`).join('\n');
  const prompt = `A user is about to post this new question: "${newTitle}"

Here is a list of existing questions:
${list}

Which existing questions (by index) are likely duplicates or near-duplicates of the new one? Respond with ONLY a comma-separated list of indices, or "none" if there are no duplicates.`;

  try {
    const { text } = await callModel(prompt, { maxTokens: 50 });
    if (/none/i.test(text)) return [];
    const indices = text.match(/\d+/g)?.map(Number) || [];
    return indices.filter((i) => i < candidateQuestions.length).map((i) => candidateQuestions[i]);
  } catch (err) {
    // Duplicate detection failing shouldn't block posting — just skip the check.
    console.error('findDuplicates degraded:', err.message);
    return [];
  }
}

// --- 3. Auto tagging + difficulty (merged into one call) ---
async function generateTagsAndDifficulty({ title, body }) {
  const prompt = `Analyze this question and respond ONLY with valid JSON in this exact format:
{"tags": ["tag1", "tag2", "tag3"], "difficulty": "beginner|intermediate|advanced"}

Title: ${title}
Body: ${body}`;

  try {
    const { text } = await callModel(prompt, { maxTokens: 150 });
    const clean = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(clean);
    if (!Array.isArray(parsed.tags) || !parsed.difficulty) throw new Error('Malformed tagging response');
    return parsed;
  } catch (err) {
    // A question must still be postable even if tagging fails entirely.
    console.error('generateTagsAndDifficulty degraded:', err.message);
    return { tags: [], difficulty: 'intermediate' };
  }
}

// --- 4. Quality score for an answer ---
async function scoreAnswerQuality({ questionTitle, answerBody }) {
  const prompt = `Rate this answer to the question "${questionTitle}" on three dimensions, each 0-100. Respond ONLY with JSON:
{"accuracy": N, "completeness": N, "readability": N}

Answer: ${answerBody}`;

  try {
    const { text } = await callModel(prompt, { maxTokens: 100 });
    const clean = text.replace(/```json|```/g, '').trim();
    return JSON.parse(clean);
  } catch (err) {
    console.error('scoreAnswerQuality degraded:', err.message);
    return { accuracy: null, completeness: null, readability: null };
  }
}

// --- 5. Debate mode — compares two conflicting answers ---
async function debateAnswers({ questionTitle, answerA, answerB }) {
  const prompt = `Two answers were given to the question "${questionTitle}" and they disagree. Compare them.

Answer A: ${answerA}
Answer B: ${answerB}

Respond ONLY with JSON:
{"strengthsA": "...", "weaknessesA": "...", "strengthsB": "...", "weaknessesB": "...", "likelyMoreAccurate": "A|B|inconclusive", "reasoning": "..."}`;

  const { text, tokensUsed } = await callModel(prompt, { maxTokens: 600 }); // let this one throw — the controller surfaces a clear "try again" error
  await logAIResponse({ feature: 'debate_mode', prompt, rawResponse: text, tokensUsed });
  try {
    return JSON.parse(text.replace(/```json|```/g, '').trim());
  } catch {
    return null;
  }
}

// --- 6. ELI5 simplification ---
async function explainLikeImFive(answerBody) {
  const prompt = `Rewrite this technical answer so a complete beginner can understand it. Keep it short, use a simple analogy if helpful.

${answerBody}`;
  const { text } = await callModel(prompt, { maxTokens: 400 });
  return text;
}

// --- 7. Grammar improvement ---
async function improveGrammar(text) {
  const prompt = `Fix grammar and clarity in the following text. Preserve meaning and technical accuracy. Respond ONLY with the corrected text.\n\n${text}`;
  const { text: corrected } = await callModel(prompt, { maxTokens: 800 });
  return corrected;
}

// --- 8. Summarization (question or answer) ---
async function summarize(text) {
  const prompt = `Summarize the following in 2-3 sentences:\n\n${text}`;
  const { text: summary } = await callModel(prompt, { maxTokens: 150 });
  return summary;
}

// --- 9. Spam / toxicity detection (combined moderation check) ---
async function moderateContent(text) {
  const prompt = `Analyze this user-submitted text for a Q&A platform. Respond ONLY with JSON:
{"isSpam": true|false, "isToxic": true|false, "reason": "brief reason or empty string"}

Text: ${text}`;
  try {
    const { text: result } = await callModel(prompt, { maxTokens: 100 });
    return JSON.parse(result.replace(/```json|```/g, '').trim());
  } catch (err) {
    // Fail OPEN, not closed: if moderation is down, content still posts (matches how
    // most human-reviewed platforms behave when automated checks are unavailable),
    // but this is logged loudly since a silent moderation gap is worth knowing about.
    console.error('moderateContent unavailable — content posted WITHOUT automated moderation check:', err.message);
    return { isSpam: false, isToxic: false, reason: '' };
  }
}

module.exports = {
  AIUnavailableError,
  generateAnswer,
  findDuplicates,
  generateTagsAndDifficulty,
  scoreAnswerQuality,
  debateAnswers,
  explainLikeImFive,
  improveGrammar,
  summarize,
  moderateContent,
};
