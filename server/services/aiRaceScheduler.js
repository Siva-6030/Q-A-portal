const Question = require('../models/Question');
const Answer = require('../models/Answer');
const aiService = require('./aiService');
const notificationService = require('./notificationService');
const { getIO } = require('../config/socket');

const RACE_MS = (parseInt(process.env.AI_RACE_SECONDS, 10) || 60) * 1000;

// NOTE: setTimeout is fine for a demo/MVP but does NOT survive a server restart.
// For production, replace this with a persistent job queue (Agenda, BullMQ, or
// a cron sweep of Questions where aiRaceDeadline < now && aiRaceResolved === false)
// so races aren't lost on redeploys.
const activeTimers = new Map();

function scheduleRace(questionId) {
  const timer = setTimeout(() => resolveRace(questionId), RACE_MS);
  activeTimers.set(String(questionId), timer);

  // Emit tick updates every second so the client's CountdownRace bar stays in sync
  // even if the browser tab was backgrounded (client also runs its own local timer;
  // this is just a periodic resync).
  const io = safeGetIO();
  if (io) {
    let remaining = RACE_MS / 1000;
    const interval = setInterval(() => {
      remaining -= 1;
      io.to(`question:${questionId}`).emit('raceTick', { questionId, remaining });
      if (remaining <= 0) clearInterval(interval);
    }, 1000);
  }
}

function cancelRace(questionId) {
  const timer = activeTimers.get(String(questionId));
  if (timer) {
    clearTimeout(timer);
    activeTimers.delete(String(questionId));
  }
}

async function resolveRace(questionId) {
  activeTimers.delete(String(questionId));
  const question = await Question.findById(questionId);
  if (!question || question.aiRaceResolved) return;

  // If an accepted answer already exists, the AI does not answer.
  if (question.acceptedAnswerId) {
    question.aiRaceResolved = true;
    await question.save();
    return;
  }

  try {
    const { body, confidence } = await aiService.generateAnswer({
      title: question.title,
      body: question.body,
      questionId: question._id,
    });

    const aiAnswer = await Answer.create({
      questionId: question._id,
      authorId: null,
      body,
      isAIGenerated: true,
      aiConfidenceScore: confidence,
    });

    question.aiAnswerGenerated = true;
    question.aiRaceResolved = true;
    question.answerCount += 1;
    if (question.status === 'open') question.status = 'answered';
    await question.save();

    const io = safeGetIO();
    if (io) io.to(`question:${questionId}`).emit('aiAnswerPosted', { questionId, answer: aiAnswer });

    await notificationService.notify({
      userId: question.authorId,
      type: 'ai_response',
      message: `AI generated an answer to your question: "${question.title}"`,
      link: `/questions/${question._id}`,
    });
  } catch (err) {
    console.error(`AI race resolution failed for question ${questionId}:`, err.message);
    question.aiRaceResolved = true; // don't retry forever
    await question.save();
  }
}

function safeGetIO() {
  try {
    return getIO();
  } catch {
    return null; // socket not initialized (e.g. in tests) — fail silently
  }
}

module.exports = { scheduleRace, cancelRace, resolveRace };
