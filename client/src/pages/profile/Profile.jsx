import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { FiCamera, FiUser, FiMail, FiPhone, FiLock, FiSave, FiEdit2 } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/commentService';
import { authService } from '../../services/authService';
import { getInitials, ROLE_LABELS, formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const fileRef = useRef(null);
  const [tab, setTab] = useState('profile');
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', bio: user?.bio || '' });
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAvatarChange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setAvatar(f);
    setAvatarPreview(URL.createObjectURL(f));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('phone', form.phone);
      fd.append('bio', form.bio);
      if (avatar) fd.append('avatar', avatar);
      const { data } = await userService.updateMe(fd);
      updateUser(data.user);
      toast.success('Cập nhật hồ sơ thành công');
      setAvatar(null);
    } catch (err) { toast.error(err.response?.data?.message || 'Có lỗi xảy ra'); }
    finally { setLoading(false); }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passForm.newPassword !== passForm.confirm) return toast.error('Mật khẩu mới không khớp');
    if (passForm.newPassword.length < 6) return toast.error('Mật khẩu ít nhất 6 ký tự');
    setLoading(true);
    try {
      await authService.changePassword({ currentPassword: passForm.currentPassword, newPassword: passForm.newPassword });
      toast.success('Đổi mật khẩu thành công');
      setPassForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Có lỗi xảy ra'); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Header card */}
      <div className="glass-card p-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          {/* Avatar */}
          <div className="relative group">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-2xl font-bold text-white overflow-hidden shadow-glow-violet">
              {avatarPreview || user?.avatar_url
                ? <img src={avatarPreview || user?.avatar_url} alt="" className="w-full h-full object-cover" />
                : getInitials(user?.name)
              }
            </div>
            <button onClick={() => fileRef.current?.click()}
              className="absolute -bottom-2 -right-2 w-8 h-8 bg-violet-500 rounded-xl flex items-center justify-center hover:bg-violet-600 transition-colors shadow-glow-violet">
              <FiCamera size={14} className="text-white" />
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          </div>

          {/* Info */}
          <div className="text-center sm:text-left">
            <h2 className="font-display text-2xl font-bold text-white">{user?.name}</h2>
            <p className="text-slate-400 text-sm mt-0.5">{user?.email}</p>
            <div className="flex items-center gap-3 mt-3 justify-center sm:justify-start">
              <span className={`badge badge-${user?.role}`}>{ROLE_LABELS[user?.role]}</span>
              <span className="text-xs text-slate-500">Tham gia {formatDate(user?.created_at)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-dark-700 p-1.5 rounded-2xl border border-white/[0.06] w-fit">
        {[{ id: 'profile', label: 'Hồ sơ', icon: FiUser }, { id: 'security', label: 'Bảo mật', icon: FiLock }].map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${tab === id ? 'bg-violet-500/20 text-violet-300' : 'text-slate-500 hover:text-slate-300'}`}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {tab === 'profile' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6">
          <h3 className="font-display font-semibold text-white mb-5 flex items-center gap-2"><FiEdit2 className="text-violet-400" /> Thông tin cá nhân</h3>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="label">Họ và tên</label>
              <div className="relative">
                <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input className="input pl-10" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="label">Email</label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input className="input pl-10 opacity-60 cursor-not-allowed" value={user?.email} readOnly />
              </div>
            </div>
            <div>
              <label className="label">Số điện thoại</label>
              <div className="relative">
                <FiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input className="input pl-10" placeholder="+84..." value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="label">Giới thiệu bản thân</label>
              <textarea className="input resize-none" rows={3} placeholder="Mô tả về bạn..."
                value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
            </div>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><FiSave size={16} /> Lưu thay đổi</>}
            </button>
          </form>
        </motion.div>
      )}

      {/* Security Tab */}
      {tab === 'security' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6">
          <h3 className="font-display font-semibold text-white mb-5 flex items-center gap-2"><FiLock className="text-violet-400" /> Đổi mật khẩu</h3>
          <form onSubmit={handleChangePassword} className="space-y-4">
            {[
              { label: 'Mật khẩu hiện tại', key: 'currentPassword', placeholder: '••••••••' },
              { label: 'Mật khẩu mới', key: 'newPassword', placeholder: 'Ít nhất 6 ký tự' },
              { label: 'Xác nhận mật khẩu mới', key: 'confirm', placeholder: '••••••••' },
            ].map((f) => (
              <div key={f.key}>
                <label className="label">{f.label}</label>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                  <input type="password" className="input pl-10" placeholder={f.placeholder}
                    value={passForm[f.key]} onChange={(e) => setPassForm({ ...passForm, [f.key]: e.target.value })} />
                </div>
              </div>
            ))}
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><FiLock size={16} /> Đổi mật khẩu</>}
            </button>
          </form>
        </motion.div>
      )}
    </div>
  );
};

export default Profile;
