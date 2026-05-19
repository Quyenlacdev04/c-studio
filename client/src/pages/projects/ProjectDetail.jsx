import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiFolder, FiPaperclip, FiMessageSquare, FiCheckSquare, FiEdit2, FiTrash2, FiArrowLeft } from 'react-icons/fi';
import { projectService } from '../../services/projectService';
import { fileService } from '../../services/fileService';
import { commentService } from '../../services/commentService';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { formatDate, STATUS_LABELS, PRIORITY_LABELS, formatCurrency } from '../../utils/formatters';
import toast from 'react-hot-toast';
import FileUploader from '../../components/file/FileUploader';
import FileGrid from '../../components/file/FileGrid';
import CommentThread from '../../components/comment/CommentThread';
import TaskList from '../../components/task/TaskList';
import ProjectFormModal from '../../components/project/ProjectFormModal';

const TABS = [
  { id: 'overview', label: 'Tổng quan', icon: FiFolder },
  { id: 'files', label: 'Files', icon: FiPaperclip },
  { id: 'tasks', label: 'Tasks', icon: FiCheckSquare },
  { id: 'comments', label: 'Bình luận', icon: FiMessageSquare },
];

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { joinProject, leaveProject, socket } = useSocket();
  const [project, setProject] = useState(null);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');
  const [showEdit, setShowEdit] = useState(false);

  const fetchProject = useCallback(async () => {
    try {
      const { data } = await projectService.getById(id);
      setProject(data.project);
    } catch { toast.error('Không tìm thấy dự án'); navigate('/projects'); }
    finally { setLoading(false); }
  }, [id, navigate]);

  const fetchFiles = useCallback(async () => {
    try {
      const { data } = await fileService.getByProject(id);
      setFiles(data.files);
    } catch {}
  }, [id]);

  useEffect(() => {
    fetchProject();
    fetchFiles();
    joinProject(id);
    return () => leaveProject(id);
  }, [id]);

  useEffect(() => {
    if (!socket) return;
    socket.on('project:updated', (updated) => {
      if (String(updated.id) === String(id)) setProject(updated);
    });
    socket.on('file:uploaded', (file) => {
      if (String(file.project_id) === String(id)) setFiles((prev) => [file, ...prev]);
    });
    socket.on('file:deleted', ({ id: fid }) => {
      setFiles((prev) => prev.filter((f) => f.id !== fid));
    });
    return () => {
      socket.off('project:updated');
      socket.off('file:uploaded');
      socket.off('file:deleted');
    };
  }, [socket, id]);

  const handleDelete = async () => {
    if (!window.confirm('Xóa dự án này? Hành động không thể hoàn tác!')) return;
    try {
      await projectService.delete(id);
      toast.success('Đã xóa dự án');
      navigate('/projects');
    } catch { toast.error('Không thể xóa dự án'); }
  };

  if (loading) return (
    <div className="space-y-4">
      <div className="skeleton h-48 rounded-2xl" />
      <div className="skeleton h-32 rounded-2xl" />
    </div>
  );

  if (!project) return null;

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Back button */}
      <button onClick={() => navigate('/projects')} className="btn-ghost text-sm -ml-2">
        <FiArrowLeft size={16} /> Danh sách dự án
      </button>

      {/* Header */}
      <div className="glass-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex gap-4">
            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-dark-600 shrink-0">
              {project.thumbnail_url
                ? <img src={project.thumbnail_url} alt="" className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center text-slate-600"><FiFolder size={28} /></div>
              }
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-white mb-2">{project.title}</h1>
              <div className="flex flex-wrap gap-2">
                <span className={`badge-${project.status}`}>{STATUS_LABELS[project.status]}</span>
                <span className={`badge-${project.priority}`}>{PRIORITY_LABELS[project.priority]}</span>
              </div>
            </div>
          </div>
          {(user?.role === 'admin' || user?.id === project.client_id) && (
            <div className="flex gap-2">
              <button onClick={() => setShowEdit(true)} className="btn-secondary text-sm"><FiEdit2 size={14} /> Chỉnh sửa</button>
              {user?.role === 'admin' && (
                <button onClick={handleDelete} className="btn-danger text-sm"><FiTrash2 size={14} /> Xóa</button>
              )}
            </div>
          )}
        </div>

        {/* Meta info */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-5 border-t border-white/[0.06]">
          {[
            { label: 'Khách hàng', value: project.client?.name || '—' },
            { label: 'Deadline', value: formatDate(project.deadline) },
            { label: 'Ngân sách', value: formatCurrency(project.budget) },
            { label: 'Tiến độ', value: `${project.progress || 0}%` },
          ].map((m) => (
            <div key={m.label}>
              <p className="text-xs text-slate-500 mb-1">{m.label}</p>
              <p className="font-medium text-slate-200">{m.value}</p>
            </div>
          ))}
        </div>

        {project.progress > 0 && (
          <div className="mt-4">
            <div className="h-2 bg-white/[0.05] rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }} animate={{ width: `${project.progress}%` }} transition={{ duration: 0.8 }}
                className="h-full bg-gradient-to-r from-violet-500 to-cyan-500 rounded-full"
              />
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-dark-700 p-1.5 rounded-2xl border border-white/[0.06] w-fit">
        {TABS.map(({ id: tabId, label, icon: Icon }) => (
          <button key={tabId} onClick={() => setTab(tabId)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab === tabId ? 'bg-violet-500/20 text-violet-300 shadow-inner' : 'text-slate-500 hover:text-slate-300'}`}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="animate-fade-in">
        {tab === 'overview' && (
          <div className="glass-card p-6">
            <h3 className="font-semibold text-white mb-3">Mô tả dự án</h3>
            <p className="text-slate-400 leading-relaxed whitespace-pre-wrap">
              {project.description || 'Không có mô tả'}
            </p>
          </div>
        )}
        {tab === 'files' && (
          <div className="space-y-4">
            <FileUploader projectId={id} onUploaded={(f) => setFiles((prev) => [f, ...prev])} />
            <FileGrid files={files} onDeleted={(fid) => setFiles((prev) => prev.filter((f) => f.id !== fid))} />
          </div>
        )}
        {tab === 'tasks' && <TaskList projectId={id} />}
        {tab === 'comments' && <CommentThread projectId={id} />}
      </div>

      {showEdit && (
        <ProjectFormModal project={project} onClose={() => setShowEdit(false)}
          onCreated={(updated) => { setProject(updated); setShowEdit(false); }} />
      )}
    </div>
  );
};

export default ProjectDetail;
