import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiX, FiEdit2, FiTrash2, FiUser, FiCalendar } from 'react-icons/fi';
import { taskService } from '../../services/taskService';
import { userService } from '../../services/commentService';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { formatDate, STATUS_LABELS, PRIORITY_LABELS } from '../../utils/formatters';
import toast from 'react-hot-toast';

const priorityColors = { low: 'badge-low', medium: 'badge-medium', high: 'badge-high', urgent: 'badge-urgent' };
const statusColors = { todo: 'badge-pending', in_progress: 'badge-editing', review: 'badge-reviewing', done: 'badge-completed' };

const TaskFormModal = ({ task, projectId, onClose, onSaved }) => {
  const { user } = useAuth();
  const [editors, setEditors] = useState([]);
  const [form, setForm] = useState({
    title: task?.title || '', description: task?.description || '',
    status: task?.status || 'todo', priority: task?.priority || 'medium',
    assigned_to: task?.assigned_to || '', due_date: task?.due_date || '',
    project_id: projectId,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    userService.getEditors().then(({ data }) => setEditors(data.editors)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error('Vui lòng nhập tiêu đề task');
    setLoading(true);
    try {
      const { data } = task ? await taskService.update(task.id, form) : await taskService.create(form);
      toast.success(task ? 'Cập nhật task thành công' : 'Tạo task thành công');
      onSaved(data.task);
    } catch (err) { toast.error(err.response?.data?.message || 'Có lỗi xảy ra'); }
    finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="modal-content">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display font-bold text-lg text-white">{task ? 'Cập nhật Task' : 'Tạo Task mới'}</h2>
          <button onClick={onClose} className="btn-icon"><FiX /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Tiêu đề *</label>
            <input className="input" placeholder="Tiêu đề task..." value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="label">Mô tả</label>
            <textarea className="input resize-none" rows={2} placeholder="Mô tả chi tiết..."
              value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Trạng thái</label>
              <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="todo">Cần làm</option>
                <option value="in_progress">Đang làm</option>
                <option value="review">Review</option>
                <option value="done">Xong</option>
              </select>
            </div>
            <div>
              <label className="label">Ưu tiên</label>
              <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="low">Thấp</option>
                <option value="medium">Trung bình</option>
                <option value="high">Cao</option>
                <option value="urgent">Khẩn cấp</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Giao cho</label>
              <select className="input" value={form.assigned_to} onChange={(e) => setForm({ ...form, assigned_to: e.target.value })}>
                <option value="">Chưa giao</option>
                {editors.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Deadline</label>
              <input type="date" className="input" value={form.due_date}
                onChange={(e) => setForm({ ...form, due_date: e.target.value })} />
            </div>
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Hủy</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
              {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : task ? 'Cập nhật' : 'Tạo task'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

const TaskList = ({ projectId }) => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);

  useEffect(() => {
    taskService.getAll({ project_id: projectId }).then(({ data }) => { setTasks(data.tasks); setLoading(false); }).catch(() => setLoading(false));
  }, [projectId]);

  useEffect(() => {
    if (!socket) return;
    socket.on('task:created', (t) => { if (String(t.project_id) === String(projectId)) setTasks((p) => [t, ...p]); });
    socket.on('task:updated', (t) => { if (String(t.project_id) === String(projectId)) setTasks((p) => p.map((tk) => tk.id === t.id ? t : tk)); });
    socket.on('task:deleted', ({ id }) => setTasks((p) => p.filter((t) => t.id !== id)));
    return () => { socket.off('task:created'); socket.off('task:updated'); socket.off('task:deleted'); };
  }, [socket, projectId]);

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa task này?')) return;
    try { await taskService.delete(id); setTasks((p) => p.filter((t) => t.id !== id)); toast.success('Đã xóa task'); }
    catch { toast.error('Không thể xóa task'); }
  };

  return (
    <div className="glass-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-white">Tasks ({tasks.length})</h3>
        {(user?.role === 'admin' || user?.role === 'editor') && (
          <button onClick={() => { setEditTask(null); setShowModal(true); }} className="btn-primary text-sm py-2">
            <FiPlus size={15} /> Tạo task
          </button>
        )}
      </div>
      {loading ? (
        <div className="space-y-3">{[1,2,3].map((i) => <div key={i} className="skeleton h-16 rounded-xl" />)}</div>
      ) : tasks.length === 0 ? (
        <div className="py-8 text-center text-slate-500">Chưa có task nào</div>
      ) : (
        <div className="space-y-3">
          {tasks.map((t) => (
            <motion.div key={t.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="flex items-center gap-4 p-4 bg-white/[0.03] hover:bg-white/[0.05] rounded-xl group transition-all">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-200 truncate">{t.title}</p>
                <div className="flex items-center gap-3 mt-1">
                  {t.assignee && (
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <FiUser size={11} /> {t.assignee.name}
                    </span>
                  )}
                  {t.due_date && (
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <FiCalendar size={11} /> {formatDate(t.due_date)}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={statusColors[t.status]}>{STATUS_LABELS[t.status]}</span>
                <span className={priorityColors[t.priority]}>{PRIORITY_LABELS[t.priority]}</span>
                {user?.role === 'admin' && (
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => { setEditTask(t); setShowModal(true); }} className="btn-icon p-1.5"><FiEdit2 size={13} /></button>
                    <button onClick={() => handleDelete(t.id)} className="btn-icon p-1.5 text-red-400"><FiTrash2 size={13} /></button>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
      <AnimatePresence>
        {showModal && <TaskFormModal task={editTask} projectId={projectId} onClose={() => setShowModal(false)}
          onSaved={(t) => { setTasks((p) => editTask ? p.map((tk) => tk.id === t.id ? t : tk) : [t, ...p]); setShowModal(false); }} />}
      </AnimatePresence>
    </div>
  );
};

export default TaskList;
