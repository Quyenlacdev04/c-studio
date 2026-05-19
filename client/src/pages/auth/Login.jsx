import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMail, FiLock, FiEye, FiEyeOff, FiVideo, FiArrowRight } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return toast.error('Vui lòng điền đầy đủ thông tin');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Đăng nhập thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-900 flex">
      {/* Left decorative panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-dark-800 p-12 border-r border-white/[0.05] relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/3 left-1/3 w-80 h-80 bg-violet-500/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-cyan-500/8 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage: 'linear-gradient(rgba(139,92,246,1) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,1) 1px, transparent 1px)', backgroundSize: '50px 50px' }} />
        </div>
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center shadow-glow-violet">
            <FiVideo className="text-white text-xl" />
          </div>
          <span className="font-display font-bold text-xl gradient-text">Quyền Studio</span>
        </div>
        <div className="relative z-10 space-y-6">
          <h2 className="font-display text-5xl font-black text-white leading-tight">
            Chào mừng<br />trở lại! 🎬
          </h2>
          <p className="text-slate-400 text-lg leading-relaxed">
            Đăng nhập để quản lý dự án, giao task cho editor và cộng tác với đội ngũ chuyên nghiệp.
          </p>
          <div className="flex flex-col gap-3">
            {[
              { icon: '🎯', text: 'Quản lý dự án realtime' },
              { icon: '🎬', text: 'Upload & preview media' },
              { icon: '💬', text: 'Comment & feedback tức thì' },
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-3 text-slate-400">
                <span>{f.icon}</span>
                <span className="text-sm">{f.text}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="relative z-10 text-slate-600 text-sm">© 2024 Quyền Studio</div>
      </div>

      {/* Right login form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
              <FiVideo className="text-white" />
            </div>
            <span className="font-display font-bold text-lg gradient-text">Quyền Studio</span>
          </div>

          <h1 className="font-display text-3xl font-bold text-white mb-1">Đăng nhập</h1>
          <p className="text-slate-400 mb-8 text-sm">
            Chưa có tài khoản?{' '}
            <Link to="/register" className="text-violet-400 hover:text-violet-300 font-medium">Đăng ký ngay</Link>
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">Email</label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input
                  type="email"
                  className="input pl-10"
                  placeholder="email@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="label">Mật khẩu</label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input
                  type={showPass ? 'text' : 'password'}
                  className="input pl-10 pr-11"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center py-3 text-base"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <><span>Đăng nhập</span><FiArrowRight /></>
              )}
            </button>
          </form>

          {/* Demo accounts quick-fill */}
          <div className="mt-8 p-4 bg-white/[0.03] rounded-2xl border border-white/[0.06]">
            <p className="text-xs text-slate-500 mb-3 font-semibold uppercase tracking-widest">Tài khoản demo</p>
            <div className="space-y-2">
              {[
                { role: 'Admin', color: 'text-violet-400', email: 'admin@quyenstudio.vn', pass: 'Admin@123' },
                { role: 'Editor', color: 'text-cyan-400', email: 'editor@quyenstudio.vn', pass: 'Editor@123' },
                { role: 'Client', color: 'text-emerald-400', email: 'client@quyenstudio.vn', pass: 'Client@123' },
              ].map((d) => (
                <button
                  key={d.role}
                  type="button"
                  onClick={() => setForm({ email: d.email, password: d.pass })}
                  className="w-full flex items-center justify-between px-3 py-2.5 bg-white/[0.03] hover:bg-white/[0.07] rounded-xl transition-colors text-sm group"
                >
                  <span className={`font-semibold ${d.color}`}>{d.role}</span>
                  <span className="text-slate-500 group-hover:text-slate-400 text-xs truncate ml-2">{d.email}</span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
