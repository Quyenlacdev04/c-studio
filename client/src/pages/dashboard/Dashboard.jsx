import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiFolder, FiCheckSquare, FiClock, FiTrendingUp, FiArrowRight, FiPlus } from 'react-icons/fi';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { projectService } from '../../services/projectService';
import { useAuth } from '../../context/AuthContext';
import { formatDate, STATUS_LABELS, PRIORITY_LABELS } from '../../utils/formatters';
import toast from 'react-hot-toast';

const chartData = [
  { month: 'T1', projects: 2 }, { month: 'T2', projects: 4 }, { month: 'T3', projects: 3 },
  { month: 'T4', projects: 6 }, { month: 'T5', projects: 5 }, { month: 'T6', projects: 8 },
  { month: 'T7', projects: 7 }, { month: 'T8', projects: 10 }, { month: 'T9', projects: 9 },
  { month: 'T10', projects: 12 }, { month: 'T11', projects: 11 }, { month: 'T12', projects: 15 },
];

const StatCard = ({ icon: Icon, label, value, color, change }) => (
  <div className="stat-card group">
    <div className="flex items-start justify-between mb-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="text-white text-lg" />
      </div>
      {change && (
        <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
          +{change}%
        </span>
      )}
    </div>
    <div className="text-3xl font-display font-black text-white mb-1">{value ?? <div className="skeleton h-8 w-16 rounded" />}</div>
    <div className="text-sm text-slate-500">{label}</div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await projectService.getStats();
        setStats(data);
      } catch {
        toast.error('Không thể tải dữ liệu dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const statCards = [
    { icon: FiFolder, label: 'Tổng dự án', value: stats?.stats?.totalProjects, color: 'bg-violet-500', change: 12 },
    { icon: FiCheckSquare, label: 'Tổng task', value: stats?.stats?.totalTasks, color: 'bg-cyan-500', change: 8 },
    { icon: FiClock, label: 'Đang xử lý', value: stats?.stats?.editing, color: 'bg-amber-500' },
    { icon: FiTrendingUp, label: 'Hoàn thành', value: stats?.stats?.completed, color: 'bg-emerald-500', change: 20 },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Xin chào, <span className="gradient-text">{user?.name?.split(' ').pop()} 👋</span>
          </h2>
          <p className="text-slate-400 text-sm mt-1">Đây là tổng quan hoạt động của bạn hôm nay</p>
        </div>
        {(user?.role === 'admin' || user?.role === 'client') && (
          <Link to="/projects" className="btn-primary">
            <FiPlus /> Dự án mới
          </Link>
        )}
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <StatCard {...s} />
          </motion.div>
        ))}
      </div>

      {/* Chart + Recent Projects */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Chart */}
        <motion.div className="lg:col-span-2 glass-card p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <h3 className="font-display font-semibold text-white mb-1">Thống kê dự án</h3>
          <p className="text-xs text-slate-500 mb-5">Dự án hoàn thành theo tháng (2024)</p>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="violet" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(139,92,246,0.2)', borderRadius: 12, fontSize: 13 }}
                labelStyle={{ color: '#a78bfa' }}
                itemStyle={{ color: '#f1f5f9' }}
              />
              <Area type="monotone" dataKey="projects" stroke="#8b5cf6" strokeWidth={2} fill="url(#violet)" name="Dự án" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Status Overview */}
        <motion.div className="glass-card p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          <h3 className="font-display font-semibold text-white mb-5">Trạng thái dự án</h3>
          <div className="space-y-4">
            {[
              { key: 'pending', label: 'Chờ xử lý', color: 'bg-amber-500', value: stats?.stats?.pending },
              { key: 'editing', label: 'Đang chỉnh sửa', color: 'bg-blue-500', value: stats?.stats?.editing },
              { key: 'reviewing', label: 'Đang review', color: 'bg-violet-500', value: stats?.stats?.reviewing },
              { key: 'completed', label: 'Hoàn thành', color: 'bg-emerald-500', value: stats?.stats?.completed },
            ].map((s) => {
              const total = stats?.stats?.totalProjects || 1;
              const pct = Math.round(((s.value || 0) / total) * 100);
              return (
                <div key={s.key}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-slate-400">{s.label}</span>
                    <span className="text-slate-300 font-medium">{s.value ?? 0}</span>
                  </div>
                  <div className="h-1.5 bg-white/[0.05] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ delay: 0.5, duration: 0.8 }}
                      className={`h-full ${s.color} rounded-full`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Recent Projects */}
      <motion.div className="glass-card p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display font-semibold text-white">Dự án gần đây</h3>
          <Link to="/projects" className="text-sm text-violet-400 hover:text-violet-300 flex items-center gap-1">
            Xem tất cả <FiArrowRight size={14} />
          </Link>
        </div>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <div key={i} className="skeleton h-14 rounded-xl" />)}
          </div>
        ) : stats?.recentProjects?.length === 0 ? (
          <div className="py-12 text-center text-slate-500">
            <FiFolder size={40} className="mx-auto mb-3 opacity-30" />
            <p>Chưa có dự án nào</p>
          </div>
        ) : (
          <div className="space-y-3">
            {stats?.recentProjects?.map((p) => (
              <Link key={p.id} to={`/projects/${p.id}`}
                className="flex items-center gap-4 p-4 bg-white/[0.03] hover:bg-white/[0.06] rounded-xl transition-all group">
                <div className="w-10 h-10 rounded-xl overflow-hidden bg-dark-600 shrink-0">
                  {p.thumbnail_url
                    ? <img src={p.thumbnail_url} alt="" className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-slate-600"><FiFolder /></div>
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200 truncate group-hover:text-white transition-colors">{p.title}</p>
                  <p className="text-xs text-slate-500">{p.client?.name} • {formatDate(p.deadline)}</p>
                </div>
                <span className={`badge-${p.status} shrink-0`}>{STATUS_LABELS[p.status]}</span>
              </Link>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Dashboard;
