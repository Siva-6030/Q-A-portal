import { useEffect, useState } from 'react';
import api from '../services/api';
import QuestionCard from '../components/question/QuestionCard';

export default function Trending() {
  const [questions, setQuestions] = useState([]);

  useEffect(() => {
    api.get('/questions', { params: { sort: 'votes', limit: 20 } }).then(({ data }) => setQuestions(data.questions));
  }, []);

  return (
    <div>
      <h1 className="text-xl font-display font-bold mb-4">Trending</h1>
      <div className="space-y-3">
        {questions.map((q) => <QuestionCard key={q._id} question={q} />)}
      </div>
    </div>
  );
}
