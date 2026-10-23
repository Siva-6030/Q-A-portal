import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

function buildTree(comments) {
  const byId = {};
  comments.forEach((c) => (byId[c._id] = { ...c, replies: [] }));
  const roots = [];
  comments.forEach((c) => {
    if (c.parentCommentId && byId[c.parentCommentId]) {
      byId[c.parentCommentId].replies.push(byId[c._id]);
    } else {
      roots.push(byId[c._id]);
    }
  });
  return roots;
}

function Comment({ comment, parentType, parentId, onReplyPosted, depth = 0 }) {
  const [replying, setReplying] = useState(false);
  const [text, setText] = useState('');
  const { profile } = useAuth();

  const submitReply = async () => {
    if (!text.trim()) return;
    const { data } = await api.post('/comments', {
      parentType,
      parentId,
      body: text,
      parentCommentId: comment._id,
    });
    onReplyPosted(data.comment);
    setText('');
    setReplying(false);
  };

  return (
    <div className={depth > 0 ? 'ml-6 mt-2 pl-3 border-l-2 border-black/5 dark:border-white/10' : 'mt-2'}>
      <div className="text-xs">
        <span className="font-medium">{comment.authorId?.name}</span>{' '}
        <span className="text-slate-500 dark:text-slate-400">{comment.body}</span>
      </div>
      {profile && (
        <button onClick={() => setReplying((r) => !r)} className="text-[11px] text-signal-to hover:underline mt-0.5">
          Reply
        </button>
      )}
      {replying && (
        <div className="flex gap-2 mt-1.5">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="input-field py-1 text-xs flex-1"
            placeholder="Write a reply..."
          />
          <button onClick={submitReply} className="btn-secondary py-1 text-xs">Post</button>
        </div>
      )}
      {comment.replies.map((r) => (
        <Comment key={r._id} comment={r} parentType={parentType} parentId={parentId} onReplyPosted={onReplyPosted} depth={depth + 1} />
      ))}
    </div>
  );
}

export default function CommentThread({ parentType, parentId }) {
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const { profile } = useAuth();

  const load = async () => {
    const { data } = await api.get('/comments', { params: { parentType, parentId } });
    setComments(data.comments);
  };

  useEffect(() => {
    load();
  }, [parentType, parentId]);

  const submitTopLevel = async () => {
    if (!text.trim()) return;
    const { data } = await api.post('/comments', { parentType, parentId, body: text });
    setComments((c) => [...c, data.comment]);
    setText('');
  };

  const tree = buildTree(comments);

  return (
    <div className="mt-3 pt-3 border-t border-black/5 dark:border-white/10">
      {tree.map((c) => (
        <Comment key={c._id} comment={c} parentType={parentType} parentId={parentId} onReplyPosted={load} />
      ))}
      {profile && (
        <div className="flex gap-2 mt-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="input-field py-1.5 text-xs flex-1"
            placeholder="Add a comment..."
          />
          <button onClick={submitTopLevel} className="btn-secondary py-1.5 text-xs">Post</button>
        </div>
      )}
    </div>
  );
}
