import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSend, FiEdit2, FiTrash2, FiCornerDownRight } from 'react-icons/fi';
import { commentService } from '../../services/commentService';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { timeAgo, getInitials } from '../../utils/formatters';
import toast from 'react-hot-toast';

const Avatar = ({ user, size = 'sm' }) => {
  const sz = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-sm';
  return (
    <div className={`${sz} rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center font-bold text-white shrink-0 overflow-hidden`}>
      {user?.avatar_url ? <img src={user.avatar_url} alt="" className="w-full h-full object-cover" /> : getInitials(user?.name)}
    </div>
  );
};

const CommentInput = ({ onSubmit, placeholder = 'Thêm bình luận...', autoFocus = false }) => {
  const [value, setValue] = useState('');
  const [loading, setLoading] = useState(false);
  const ref = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!value.trim()) return;
    setLoading(true);
    await onSubmit(value.trim());
    setValue('');
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-3 items-end">
      <textarea ref={ref} autoFocus={autoFocus} rows={2} value={value} onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder} className="input flex-1 resize-none"
        onKeyDown={(e) => { if (e.key === 'Enter' && e.ctrlKey) handleSubmit(e); }} />
      <button type="submit" disabled={loading || !value.trim()} className="btn-primary p-3 h-10 shrink-0">
        {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FiSend size={16} />}
      </button>
    </form>
  );
};

const CommentItem = ({ comment, onDelete, onReply }) => {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(comment.content);
  const [showReply, setShowReply] = useState(false);
  const [replies, setReplies] = useState(comment.replies || []);

  const canEdit = user?.id === comment.user_id || user?.role === 'admin';

  const handleEdit = async () => {
    try {
      await commentService.update(comment.id, { content: editValue });
      setEditing(false);
      toast.success('Đã cập nhật bình luận');
    } catch { toast.error('Không thể cập nhật'); }
  };

  const handleReply = async (content) => {
    try {
      const { data } = await onReply(comment.id, content);
      setReplies((prev) => [...prev, data.comment]);
      setShowReply(false);
    } catch {}
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-3">
        <Avatar user={comment.author} />
        <div className="flex-1 min-w-0">
          <div className="glass-card p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-200">{comment.author?.name}</span>
                <span className={`badge badge-${comment.author?.role}`}>{comment.author?.role}</span>
                {comment.is_edited && <span className="text-xs text-slate-600">(đã sửa)</span>}
              </div>
              <span className="text-xs text-slate-600">{timeAgo(comment.created_at)}</span>
            </div>
            {editing ? (
              <div className="space-y-2">
                <textarea className="input resize-none w-full" rows={2} value={editValue}
                  onChange={(e) => setEditValue(e.target.value)} autoFocus />
                <div className="flex gap-2">
                  <button onClick={handleEdit} className="btn-primary text-xs py-1.5 px-3">Lưu</button>
                  <button onClick={() => setEditing(false)} className="btn-ghost text-xs">Hủy</button>
                </div>
              </div>
            ) : (
              <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{comment.content}</p>
            )}
          </div>
          <div className="flex items-center gap-4 mt-1.5 px-1">
            <button onClick={() => setShowReply(!showReply)}
              className="text-xs text-slate-500 hover:text-violet-400 flex items-center gap-1 transition-colors">
              <FiCornerDownRight size={12} /> Trả lời
            </button>
            {canEdit && (
              <>
                <button onClick={() => setEditing(true)} className="text-xs text-slate-500 hover:text-slate-300 flex items-center gap-1">
                  <FiEdit2 size={12} /> Sửa
                </button>
                <button onClick={() => onDelete(comment.id)} className="text-xs text-red-500 hover:text-red-400 flex items-center gap-1">
                  <FiTrash2 size={12} /> Xóa
                </button>
              </>
            )}
          </div>
          {showReply && (
            <div className="mt-3 pl-2">
              <CommentInput onSubmit={handleReply} placeholder="Trả lời..." autoFocus />
            </div>
          )}
        </div>
      </div>

      {/* Replies */}
      {replies.length > 0 && (
        <div className="pl-11 space-y-3 border-l border-white/[0.06] ml-4">
          {replies.map((r) => (
            <div key={r.id} className="flex gap-3">
              <Avatar user={r.author} size="sm" />
              <div className="flex-1 glass-card p-3">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-xs font-semibold text-slate-200">{r.author?.name}</span>
                  <span className="text-xs text-slate-600">{timeAgo(r.created_at)}</span>
                </div>
                <p className="text-slate-300 text-sm">{r.content}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const CommentThread = ({ projectId }) => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await commentService.getByProject(projectId);
        setComments(data.comments);
      } catch {} finally { setLoading(false); }
    };
    fetch();
  }, [projectId]);

  useEffect(() => {
    if (!socket) return;
    const handler = (c) => {
      if (!c.parent_id) setComments((prev) => [c, ...prev]);
    };
    socket.on('comment:new', handler);
    return () => socket.off('comment:new', handler);
  }, [socket]);

  const handleSubmit = async (content) => {
    try {
      const { data } = await commentService.create(projectId, { content });
      setComments((prev) => [data.comment, ...prev]);
    } catch { toast.error('Không thể gửi bình luận'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa bình luận này?')) return;
    try {
      await commentService.delete(id);
      setComments((prev) => prev.filter((c) => c.id !== id));
      toast.success('Đã xóa bình luận');
    } catch { toast.error('Không thể xóa'); }
  };

  const handleReply = async (parentId, content) => {
    return await commentService.create(projectId, { content, parent_id: parentId });
  };

  return (
    <div className="glass-card p-6 space-y-5">
      <h3 className="font-semibold text-white">Bình luận ({comments.length})</h3>
      <div className="flex gap-3">
        <Avatar user={user} />
        <div className="flex-1"><CommentInput onSubmit={handleSubmit} /></div>
      </div>
      <div className="divider" />
      {loading ? (
        <div className="space-y-4">{[1,2,3].map((i) => <div key={i} className="skeleton h-20 rounded-xl" />)}</div>
      ) : comments.length === 0 ? (
        <div className="py-8 text-center text-slate-500">Chưa có bình luận nào. Hãy là người đầu tiên!</div>
      ) : (
        <AnimatePresence>
          <div className="space-y-5">
            {comments.map((c) => (
              <motion.div key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <CommentItem comment={c} onDelete={handleDelete} onReply={handleReply} />
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      )}
    </div>
  );
};

export default CommentThread;
