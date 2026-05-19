const bcrypt = require('bcryptjs');
require('dotenv').config();
const { sequelize, User, Project, Task, Notification } = require('../models');

async function seed() {
  try {
    await sequelize.sync({ force: true });
    console.log('✅ Database synced (force reset)');

    // --- Users ---
    const hash = (pw) => bcrypt.hashSync(pw, 12);

    const admin = await User.create({
      name: 'Admin Quyền', email: 'admin@quyenstudio.vn',
      password: hash('Admin@123'), role: 'admin',
      bio: 'Quản trị viên hệ thống Quyền Studio',
    });

    const editor1 = await User.create({
      name: 'Minh Tuấn', email: 'editor@quyenstudio.vn',
      password: hash('Editor@123'), role: 'editor',
      bio: 'Senior Video Editor — 5 năm kinh nghiệm',
    });

    const editor2 = await User.create({
      name: 'Thu Hà', email: 'editor2@quyenstudio.vn',
      password: hash('Editor@123'), role: 'editor',
      bio: 'Motion Graphics Designer',
    });

    const client1 = await User.create({
      name: 'Công ty ABC Corp', email: 'client@quyenstudio.vn',
      password: hash('Client@123'), role: 'client',
      phone: '0901234567',
    });

    const client2 = await User.create({
      name: 'Startup XYZ', email: 'client2@quyenstudio.vn',
      password: hash('Client@123'), role: 'client',
      phone: '0909876543',
    });

    console.log('✅ Users seeded');

    // --- Projects ---
    const p1 = await Project.create({
      title: 'TVC Quảng cáo sản phẩm mới ABC Corp Q4/2024',
      description: 'Video quảng cáo 30s cho sản phẩm mới ra mắt thị trường. Phong cách hiện đại, trẻ trung.',
      status: 'editing', priority: 'high',
      deadline: '2024-12-31', budget: 15000000,
      client_id: client1.id, created_by: admin.id, progress: 45,
    });

    const p2 = await Project.create({
      title: 'Brand Video XYZ Startup — Giới thiệu công ty',
      description: 'Video giới thiệu doanh nghiệp 2 phút cho website và mạng xã hội.',
      status: 'reviewing', priority: 'urgent',
      deadline: '2024-12-15', budget: 8000000,
      client_id: client2.id, created_by: admin.id, progress: 80,
    });

    const p3 = await Project.create({
      title: 'Social Media Content Pack — Q1/2025',
      description: 'Bộ content 20 video short-form cho TikTok, Instagram Reels.',
      status: 'pending', priority: 'medium',
      deadline: '2025-01-31', budget: 25000000,
      client_id: client1.id, created_by: client1.id, progress: 0,
    });

    const p4 = await Project.create({
      title: 'Event Recap Video — Year End Party 2024',
      description: 'Video recap sự kiện cuối năm cho nội bộ và truyền thông.',
      status: 'completed', priority: 'low',
      deadline: '2024-12-20', budget: 5000000,
      client_id: client2.id, created_by: admin.id, progress: 100,
    });

    console.log('✅ Projects seeded');

    // --- Tasks ---
    await Task.bulkCreate([
      { title: 'Dựng rough cut cảnh mở đầu', description: 'Assembly cut 30 giây đầu', status: 'done', priority: 'high', project_id: p1.id, assigned_to: editor1.id, assigned_by: admin.id, position: 0 },
      { title: 'Color grade toàn bộ footage', description: 'LUT phong cách điện ảnh warm tone', status: 'in_progress', priority: 'high', project_id: p1.id, assigned_to: editor1.id, assigned_by: admin.id, position: 0 },
      { title: 'Mix âm thanh và nhạc nền', description: 'SFX + background music', status: 'todo', priority: 'medium', project_id: p1.id, assigned_to: editor2.id, assigned_by: admin.id, position: 0 },
      { title: 'Motion graphics logo end card', description: 'Animation logo 3 giây cuối', status: 'todo', priority: 'medium', project_id: p1.id, assigned_to: editor2.id, assigned_by: admin.id, position: 1 },
      { title: 'Export final 4K + compressed', description: 'ProRes + H264 cho web', status: 'todo', priority: 'urgent', project_id: p1.id, assigned_to: editor1.id, assigned_by: admin.id, position: 2 },

      { title: 'Interview editing & subtitle', description: 'Cắt phỏng vấn, thêm phụ đề', status: 'review', priority: 'high', project_id: p2.id, assigned_to: editor1.id, assigned_by: admin.id, position: 0 },
      { title: 'B-roll sequence assembly', description: 'Ghép cảnh b-roll theo storyboard', status: 'done', priority: 'medium', project_id: p2.id, assigned_to: editor2.id, assigned_by: admin.id, position: 0 },

      { title: 'Script 20 video concepts', description: 'Viết script và storyboard cho 20 videos', status: 'todo', priority: 'medium', project_id: p3.id, assigned_to: editor1.id, assigned_by: admin.id, position: 0 },
    ]);

    console.log('✅ Tasks seeded');

    // --- Notifications ---
    await Notification.bulkCreate([
      { user_id: editor1.id, title: 'Task mới được giao', message: 'Bạn được giao task "Color grade toàn bộ footage"', type: 'task', ref_id: 2 },
      { user_id: client1.id, title: 'Dự án cập nhật', message: 'Project TVC Q4/2024 đã chuyển sang trạng thái Editing', type: 'project', ref_id: p1.id },
    ]);

    console.log('✅ Notifications seeded');
    console.log('\n🎬 Seed hoàn thành! Tài khoản demo:');
    console.log('  Admin  : admin@quyenstudio.vn / Admin@123');
    console.log('  Editor : editor@quyenstudio.vn / Editor@123');
    console.log('  Client : client@quyenstudio.vn / Client@123');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed thất bại:', err);
    process.exit(1);
  }
}

seed();
