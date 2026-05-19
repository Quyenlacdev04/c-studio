import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiCalendar, FiDollarSign, FiType, FiAlignLeft, FiUser } from 'react-icons/fi';
import { projectService } from '../../services/projectService';
import { userService } from '../../services/commentService';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const ProjectFormModal = ({ onClose, onCreated, project }) => {
  const { user } = useAuth();
  const [clients, setClients] = useState([]);
  const [form, setForm] = useState({
    title: project?.title || '',
    description: project?.description || '',
    priority: project?.priority || 'medium',
    deadline: project?.deadline || '',
    budget: project?.budget || '',
    client_id: project?.client_id || '',
  });
  const [thumbnail, setThumbnail] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.role === 'admin') {
      userService.getAll({ role: 'client' }).then(({ data }) => setClients(data.users)).catch(() => {});
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error('Vui lòng nhập tên dự án');
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, v); });
      if (thumbnail) fd.append('thumbnail', thumbnail);

      const { data } = project
        ? await projectService.update(project.id, fd)
        : await projectService.create(fd);

      toast.success(project ? 'Cập nhật dự án thành công' : 'Tạo dự án thành công');
      onCreated(data.project);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }} className="modal-content max-w-xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-bold text-xl text-white">{project ? 'Cập nhật dự án' : 'Tạo dự án mới'}</h2>
          <button onClick={onClose} className="btn-icon"><FiX /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Tên dự án *</label>
            <div className="relative">
              <FiType className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input className="input pl-10" placeholder="Tên dự án video..." value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
          </div>

          <div>
            <label className="label">Mô tả</label>
            <div className="relative">
              <FiAlignLeft className="absolute left-3.5 top-3 text-slate-500" size={16} />
              <textarea className="input pl-10 resize-none" rows={3} placeholder="Mô tả chi tiết dự án..."
                value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Ưu tiên</label>
              <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="low">Thấp</option>
                <option value="medium">Trung bình</option>
                <option value="high">Cao</option>
                <option value="urgent">Khẩn cấp</option>
              </select>
            </div>
            <div>
              <label className="label">Deadline</label>
              <div className="relative">
                <FiCalendar className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input type="date" className="input pl-10" value={form.deadline}
                  onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
              </div>
            </div>
          </div>

          <div>
            <label className="label">Ngân sách (VNĐ)</label>
            <div className="relative">
              <FiDollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input type="number" className="input pl-10" placeholder="0"
                value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} />
            </div>
          </div>

          {user?.role === 'admin' && clients.length > 0 && (
            <div>
              <label className="label">Khách hàng</label>
              <select className="input" value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })}>
                <option value="">Chọn khách hàng...</option>
                {clients.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.email}</option>)}
              </select>
            </div>
          )}

          <div>
            <label className="label">Thumbnail</label>
            <input type="file" accept="image/*" className="input py-2 text-sm file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-violet-500/20 file:text-violet-300 file:text-xs file:cursor-pointer"
              onChange={(e) => setThumbnail(e.target.files[0])} />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Hủy</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
              {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : project ? 'Cập nhật' : 'Tạo dự án'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default ProjectFormModal;
