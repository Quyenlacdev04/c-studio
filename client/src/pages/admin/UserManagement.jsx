import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiUsers, FiSearch, FiToggleLeft, FiToggleRight, FiEdit2, FiShield } from 'react-icons/fi';
import { userService } from '../../services/commentService';
import { formatDate, getInitials, ROLE_LABELS } from '../../utils/formatters';
import toast from 'react-hot-toast';

const roleColors = { admin: 'badge-admin', editor: 'badge-editor', client: 'badge-client' };

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await userService.getAll({ search, role: roleFilter, page, limit: 15 });
      setUsers(data.users);
      setTotalPages(data.totalPages);
    } catch { toast.error('Không thể tải danh sách người dùng'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, [search, roleFilter, page]);

  const handleToggle = async (user) => {
    try {
      await userService.toggleActive(user.id);
      setUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, is_active: !u.is_active } : u));
      toast.success(`Tài khoản ${user.name} đã ${user.is_active ? 'bị khóa' : 'được mở'}`);
    } catch { toast.error('Không thể thay đổi trạng thái'); }
  };

  const handleRoleChange = async (user, newRole) => {
    try {
      await userService.update(user.id, { role: newRole });
      setUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, role: newRole } : u));
      toast.success('Đã cập nhật vai trò');
    } catch { toast.error('Không thể cập nhật vai trò'); }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
            <FiUsers className="text-violet-400" /> Quản lý người dùng
          </h2>
          <p className="text-slate-400 text-sm mt-0.5">{users.length} người dùng</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-52">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
          <input className="input pl-10 w-full" placeholder="Tìm theo tên, email..." value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select className="input w-40" value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}>
          <option value="">Tất cả vai trò</option>
          <option value="admin">Admin</option>
          <option value="editor">Editor</option>
          <option value="client">Khách hàng</option>
        </select>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/[0.06]">
                {['Người dùng', 'Email', 'Vai trò', 'Ngày tạo', 'Trạng thái', 'Hành động'].map((h) => (
                  <th key={h} className="text-left px-5 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="border-b border-white/[0.04]">
                    {[...Array(6)].map((_, j) => (
                      <td key={j} className="px-5 py-4"><div className="skeleton h-5 rounded w-full" /></td>
                    ))}
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-slate-500">Không có người dùng nào</td></tr>
              ) : users.map((u) => (
                <motion.tr key={u.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-xs font-bold text-white shrink-0 overflow-hidden">
                        {u.avatar_url ? <img src={u.avatar_url} alt="" className="w-full h-full object-cover" /> : getInitials(u.name)}
                      </div>
                      <div>
                        <p className="font-medium text-slate-200 text-sm">{u.name}</p>
                        {u.phone && <p className="text-xs text-slate-500">{u.phone}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-400">{u.email}</td>
                  <td className="px-5 py-4">
                    <select className="bg-transparent border-0 outline-none text-sm cursor-pointer"
                      value={u.role} onChange={(e) => handleRoleChange(u, e.target.value)}>
                      <option value="admin">Admin</option>
                      <option value="editor">Editor</option>
                      <option value="client">Khách hàng</option>
                    </select>
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-500">{formatDate(u.created_at)}</td>
                  <td className="px-5 py-4">
                    <span className={`badge ${u.is_active ? 'badge-completed' : 'badge-urgent'}`}>
                      {u.is_active ? 'Hoạt động' : 'Đã khóa'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <button onClick={() => handleToggle(u)}
                      className={`flex items-center gap-2 text-sm font-medium transition-colors ${u.is_active ? 'text-red-400 hover:text-red-300' : 'text-emerald-400 hover:text-emerald-300'}`}>
                      {u.is_active ? <FiToggleRight size={18} /> : <FiToggleLeft size={18} />}
                      {u.is_active ? 'Khóa' : 'Mở'}
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button key={p} onClick={() => setPage(p)}
              className={`w-9 h-9 rounded-xl text-sm font-medium transition-all ${page === p ? 'bg-violet-500 text-white shadow-glow-violet' : 'btn-secondary'}`}>{p}</button>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserManagement;
