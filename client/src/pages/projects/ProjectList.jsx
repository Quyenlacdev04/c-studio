import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPlus, FiSearch, FiFilter, FiFolder, FiClock, FiGrid, FiList, FiX } from 'react-icons/fi';
import { projectService } from '../../services/projectService';
import { userService } from '../../services/commentService';
import { useAuth } from '../../context/AuthContext';
import { formatDate, STATUS_LABELS, PRIORITY_LABELS } from '../../utils/formatters';
import toast from 'react-hot-toast';
import ProjectFormModal from '../../components/project/ProjectFormModal';

const statusColors = { pending: 'badge-pending', editing: 'badge-editing', reviewing: 'badge-reviewing', completed: 'badge-completed' };
const priorityColors = { low: 'badge-low', medium: 'badge-medium', high: 'badge-high', urgent: 'badge-urgent' };

const ProjectCard = ({ project, view }) => {
  if (view === 'list') {
    return (
      <Link to={`/projects/${project.id}`}
        className="flex items-center gap-4 p-4 glass-card hover:border-violet-500/20 transition-all group">
        <div className="w-12 h-12 rounded-xl overflow-hidden bg-dark-600 shrink-0">
          {project.thumbnail_url
            ? <img src={project.thumbnail_url} alt="" className="w-full h-full object-cover" />
            : <div className="w-full h-full flex items-center justify-center text-slate-600"><FiFolder size={20} /></div>
          }
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-slate-100 truncate group-hover:text-white">{project.title}</p>
          <p className="text-xs text-slate-500 truncate mt-0.5">{project.description || 'Không có mô tả'}</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className={statusColors[project.status]}>{STATUS_LABELS[project.status]}</span>
          <span className={priorityColors[project.priority]}>{PRIORITY_LABELS[project.priority]}</span>
          {project.deadline && (
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <FiClock size={12} /> {formatDate(project.deadline)}
            </span>
          )}
        </div>
      </Link>
    );
  }

  return (
    <Link to={`/projects/${project.id}`}
      className="glass-card overflow-hidden hover:border-violet-500/20 transition-all group block">
      <div className="h-36 bg-dark-600 overflow-hidden relative">
        {project.thumbnail_url
          ? <img src={project.thumbnail_url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          : <div className="w-full h-full flex items-center justify-center text-slate-700"><FiFolder size={40} /></div>
        }
        <div className="absolute top-3 right-3 flex gap-2">
          <span className={statusColors[project.status]}>{STATUS_LABELS[project.status]}</span>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-slate-100 truncate group-hover:text-white mb-1">{project.title}</h3>
        <p className="text-xs text-slate-500 line-clamp-2 mb-3">{project.description || 'Không có mô tả'}</p>
        <div className="flex items-center justify-between">
          <span className={priorityColors[project.priority]}>{PRIORITY_LABELS[project.priority]}</span>
          {project.deadline && (
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <FiClock size={11} /> {formatDate(project.deadline)}
            </span>
          )}
        </div>
        {project.progress > 0 && (
          <div className="mt-3">
            <div className="h-1 bg-white/[0.05] rounded-full">
              <div className="h-full bg-gradient-to-r from-violet-500 to-cyan-500 rounded-full" style={{ width: `${project.progress}%` }} />
            </div>
          </div>
        )}
      </div>
    </Link>
  );
};

const ProjectList = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('grid');
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const { data } = await projectService.getAll({ search, status: filterStatus, page, limit: 12 });
      setProjects(data.projects);
      setTotalPages(data.totalPages);
    } catch { toast.error('Không thể tải danh sách dự án'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProjects(); }, [search, filterStatus, page]);

  const handleCreated = (project) => {
    setProjects((prev) => [project, ...prev]);
    setShowModal(false);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Dự án</h2>
          <p className="text-slate-400 text-sm mt-0.5">{projects.length} dự án</p>
        </div>
        {(user?.role === 'admin' || user?.role === 'client') && (
          <button onClick={() => setShowModal(true)} className="btn-primary"><FiPlus /> Tạo dự án</button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-52">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
          <input className="input pl-10 w-full" placeholder="Tìm kiếm dự án..." value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select className="input w-44" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}>
          <option value="">Tất cả trạng thái</option>
          <option value="pending">Chờ xử lý</option>
          <option value="editing">Đang chỉnh sửa</option>
          <option value="reviewing">Đang review</option>
          <option value="completed">Hoàn thành</option>
        </select>
        {filterStatus && (
          <button onClick={() => setFilterStatus('')} className="btn-ghost text-sm"><FiX size={14} /> Xóa lọc</button>
        )}
        <div className="flex gap-1 bg-dark-700 rounded-xl p-1 border border-white/[0.06]">
          <button onClick={() => setView('grid')} className={`p-2 rounded-lg transition-colors ${view === 'grid' ? 'bg-violet-500/20 text-violet-300' : 'text-slate-500 hover:text-slate-300'}`}><FiGrid size={16} /></button>
          <button onClick={() => setView('list')} className={`p-2 rounded-lg transition-colors ${view === 'list' ? 'bg-violet-500/20 text-violet-300' : 'text-slate-500 hover:text-slate-300'}`}><FiList size={16} /></button>
        </div>
      </div>

      {/* Projects */}
      {loading ? (
        <div className={view === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
          {[1,2,3,4,5,6].map((i) => <div key={i} className="skeleton h-52 rounded-2xl" />)}
        </div>
      ) : projects.length === 0 ? (
        <div className="glass-card py-20 text-center">
          <FiFolder size={48} className="mx-auto mb-4 text-slate-700" />
          <p className="text-slate-400 font-medium">Không có dự án nào</p>
          {(user?.role === 'admin' || user?.role === 'client') && (
            <button onClick={() => setShowModal(true)} className="btn-primary mt-4"><FiPlus /> Tạo dự án đầu tiên</button>
          )}
        </div>
      ) : (
        <motion.div
          className={view === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        >
          {projects.map((p, i) => (
            <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <ProjectCard project={p} view={view} />
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 pt-4">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button key={p} onClick={() => setPage(p)}
              className={`w-9 h-9 rounded-xl text-sm font-medium transition-all ${page === p ? 'bg-violet-500 text-white shadow-glow-violet' : 'btn-secondary'}`}>
              {p}
            </button>
          ))}
        </div>
      )}

      {showModal && <ProjectFormModal onClose={() => setShowModal(false)} onCreated={handleCreated} />}
    </div>
  );
};

export default ProjectList;
