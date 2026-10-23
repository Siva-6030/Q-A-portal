import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function Categories() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.categories));
  }, []);

  const follow = async (id) => {
    await api.post(`/categories/${id}/follow`);
  };

  return (
    <div>
      <h1 className="text-xl font-display font-bold mb-4">Categories</h1>
      <div className="grid sm:grid-cols-2 gap-3">
        {categories.map((c) => (
          <div key={c._id} className="card flex items-center justify-between">
            <div>
              <Link to={`/search?category=${c._id}`} className="font-semibold text-sm hover:text-signal-to">{c.name}</Link>
              <p className="text-xs text-slate-400">{c.questionCount} questions</p>
            </div>
            <button onClick={() => follow(c._id)} className="btn-secondary text-xs">Follow</button>
          </div>
        ))}
      </div>
    </div>
  );
}
