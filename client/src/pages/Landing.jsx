import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiVideo, FiArrowRight, FiUsers, FiFolder, FiCheckSquare, FiStar, FiPlay } from 'react-icons/fi';

const stats = [
  { label: 'Dự án hoàn thành', value: '200+' },
  { label: 'Khách hàng tin tưởng', value: '50+' },
  { label: 'Editor chuyên nghiệp', value: '15+' },
  { label: 'Năm kinh nghiệm', value: '5+' },
];

const features = [
  {
    icon: FiFolder,
    title: 'Quản lý Dự án',
    desc: 'Theo dõi tiến độ, deadline, priority và trạng thái dự án theo thời gian thực.',
    gradient: 'from-violet-500 to-purple-600',
  },
  {
    icon: FiCheckSquare,
    title: 'Kanban Board',
    desc: 'Kéo thả task linh hoạt, phân công editor, cập nhật trạng thái realtime.',
    gradient: 'from-cyan-500 to-blue-600',
  },
  {
    icon: FiUsers,
    title: 'Cộng tác nhóm',
    desc: 'Upload footage, comment phản hồi, nhận thông báo tức thì qua Socket.io.',
    gradient: 'from-emerald-500 to-teal-600',
  },
];

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-dark-900 overflow-x-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-500/8 rounded-full blur-3xl animate-float" style={{ animationDelay: '3s' }} />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-purple-500/6 rounded-full blur-3xl animate-float" style={{ animationDelay: '1.5s' }} />
        {/* Grid lines */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: 'linear-gradient(rgba(139,92,246,1) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,1) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-5 border-b border-white/[0.05]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center shadow-glow-violet">
            <FiVideo className="text-white text-lg" />
          </div>
          <span className="font-display font-bold text-xl gradient-text">Quyền Studio</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/login')} className="btn-ghost text-sm">Đăng nhập</button>
          <button onClick={() => navigate('/register')} className="btn-primary text-sm">Bắt đầu miễn phí</button>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-6xl mx-auto px-8 pt-24 pb-20 text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-sm font-medium mb-8">
            <FiStar size={14} /> Nền tảng quản lý studio chuyên nghiệp
          </div>

          <h1 className="font-display text-6xl md:text-7xl font-black text-white leading-[1.05] mb-6">
            Quản lý{' '}
            <span className="gradient-text">Video Studio</span>
            <br />chuyên nghiệp
          </h1>

          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Nền tảng all-in-one cho Media Agency — quản lý dự án, giao việc cho editor,
            upload footage và nhận phản hồi khách hàng theo thời gian thực.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => navigate('/register')}
              className="btn-primary text-base px-8 py-3.5 animate-pulse-glow"
            >
              Bắt đầu ngay <FiArrowRight />
            </button>
            <button
              onClick={() => navigate('/login')}
              className="btn-secondary text-base px-8 py-3.5"
            >
              <FiPlay size={16} /> Xem demo
            </button>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20"
        >
          {stats.map((s, i) => (
            <div key={i} className="glass-card p-5 text-center">
              <div className="text-3xl font-display font-black gradient-text mb-1">{s.value}</div>
              <div className="text-sm text-slate-500">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Dashboard Preview */}
      <motion.section
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.7 }}
        className="relative z-10 max-w-5xl mx-auto px-8 mb-24"
      >
        <div className="glass-card p-1 neon-border">
          <div className="bg-dark-800 rounded-xl overflow-hidden">
            {/* Fake browser bar */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.06]">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                <div className="w-3 h-3 rounded-full bg-amber-500/60" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/60" />
              </div>
              <div className="flex-1 bg-dark-600 rounded-md px-3 py-1 text-xs text-slate-500 text-center">
                quyen-studio.vercel.app/dashboard
              </div>
            </div>
            {/* Mock Dashboard UI */}
            <div className="flex h-64">
              {/* Sidebar mock */}
              <div className="w-44 bg-dark-700 p-3 flex flex-col gap-2 border-r border-white/[0.04]">
                {['Dashboard', 'Dự án', 'Kanban', 'Người dùng'].map((item, i) => (
                  <div key={i} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs ${i === 0 ? 'bg-violet-500/15 text-violet-300' : 'text-slate-500'}`}>
                    <div className={`w-3 h-3 rounded ${i === 0 ? 'bg-violet-400' : 'bg-slate-600'}`} />
                    {item}
                  </div>
                ))}
              </div>
              {/* Content mock */}
              <div className="flex-1 p-4 space-y-3">
                <div className="grid grid-cols-4 gap-3">
                  {['24 Dự án', '48 Tasks', '8 Editing', '12 Done'].map((s, i) => (
                    <div key={i} className="bg-dark-600 rounded-lg p-2.5">
                      <div className="text-xs text-slate-500 mb-1">{s.split(' ')[1]}</div>
                      <div className="text-lg font-bold text-white">{s.split(' ')[0]}</div>
                      <div className={`h-0.5 mt-2 rounded ${['bg-violet-500', 'bg-cyan-500', 'bg-amber-500', 'bg-emerald-500'][i]}`} />
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="bg-dark-600 rounded-lg p-3 space-y-2">
                      <div className="h-2 bg-slate-700 rounded w-3/4" />
                      <div className="h-2 bg-slate-700 rounded w-1/2" />
                      <div className="h-1 bg-violet-500/40 rounded w-full mt-2" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Features */}
      <section className="relative z-10 max-w-6xl mx-auto px-8 pb-24">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
          <h2 className="font-display text-4xl font-bold text-center text-white mb-4">
            Tính năng <span className="gradient-text">nổi bật</span>
          </h2>
          <p className="text-center text-slate-400 mb-12">Mọi thứ bạn cần để điều hành một studio chuyên nghiệp</p>

          <div className="grid md:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 + i * 0.1 }}
                className="glass-card p-6 group"
              >
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.gradient} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                  <f.icon className="text-white text-xl" />
                </div>
                <h3 className="font-display font-semibold text-lg text-white mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* CTA */}
      <section className="relative z-10 max-w-3xl mx-auto px-8 pb-24 text-center">
        <div className="glass-card p-12 neon-border">
          <h2 className="font-display text-4xl font-bold text-white mb-4">
            Sẵn sàng bắt đầu?
          </h2>
          <p className="text-slate-400 mb-8">Đăng ký miễn phí, không cần thẻ tín dụng.</p>
          <button onClick={() => navigate('/register')} className="btn-primary text-base px-10 py-3.5">
            Tạo tài khoản ngay <FiArrowRight />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/[0.05] px-8 py-6 text-center text-slate-600 text-sm">
        © 2024 Quyền Studio. Xây dựng với ❤️ để phục vụ đam mê sáng tạo.
      </footer>
    </div>
  );
};

export default Landing;
