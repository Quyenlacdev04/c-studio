# 🎬 Quyền Studio — Media Agency Management System

> Hệ thống quản lý Media Agency / Video Studio chuyên nghiệp

![Stack](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react) ![Stack](https://img.shields.io/badge/Node.js-Express-339933?style=flat&logo=node.js) ![Stack](https://img.shields.io/badge/MySQL-Sequelize-4479A1?style=flat&logo=mysql) ![Stack](https://img.shields.io/badge/Socket.io-Realtime-010101?style=flat&logo=socket.io)

## 🚀 Tính năng

- **Auth**: Đăng ký / đăng nhập / JWT + Refresh Token / Phân quyền 3 vai trò
- **Dashboard**: Thống kê dự án, biểu đồ, hoạt động gần đây
- **Project Management**: CRUD dự án, deadline, priority, tiến độ
- **Kanban Board**: Kéo thả task realtime với Socket.io
- **File Management**: Upload video/ảnh/audio lên Cloudinary, preview media
- **Comments**: Bình luận theo dự án, nested replies, realtime
- **Notifications**: Thông báo realtime qua Socket.io
- **Admin Panel**: Quản lý người dùng, phân quyền, khóa tài khoản
- **Profile**: Cập nhật hồ sơ, đổi avatar, đổi mật khẩu

## 📁 Cấu trúc dự án

```
quyen-studio/
├── client/          # React + Vite + TailwindCSS
└── server/          # Node.js + Express + MySQL
```

## ⚙️ Cài đặt

### 1. Yêu cầu hệ thống
- Node.js >= 18
- MySQL >= 8
- Cloudinary account

### 2. Clone và cài đặt

```bash
# Clone repo
git clone <your-repo-url>
cd quyen-studio

# Cài backend
cd server
npm install

# Cài frontend
cd ../client
npm install
```

### 3. Cấu hình môi trường

```bash
# server/.env
cp server/.env.example server/.env
```

Chỉnh sửa `server/.env`:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=quyen_studio
JWT_SECRET=your_jwt_secret_key_here
JWT_REFRESH_SECRET=your_refresh_secret_here
CLOUDINARY_CLOUD_NAME=dho45klve
CLOUDINARY_API_KEY=745923362414381
CLOUDINARY_API_SECRET=YOUR_API_SECRET_HERE    ← điền vào đây
CLIENT_URL=http://localhost:5173
```

### 4. Tạo database MySQL

```sql
CREATE DATABASE quyen_studio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 5. Seed dữ liệu mẫu

```bash
cd server
npm run db:seed
```

Tài khoản demo:
| Vai trò | Email | Mật khẩu |
|---------|-------|----------|
| Admin | admin@quyenstudio.vn | Admin@123 |
| Editor | editor@quyenstudio.vn | Editor@123 |
| Client | client@quyenstudio.vn | Client@123 |

### 6. Chạy development

```bash
# Terminal 1 — Backend
cd server
npm run dev

# Terminal 2 — Frontend
cd client
npm run dev
```

Mở trình duyệt: **http://localhost:5173**

## 🌐 Deploy

### Frontend → Vercel
```bash
cd client
npm run build
# Push lên GitHub → Connect với Vercel
```

### Backend → Render
1. Tạo Web Service trên Render
2. Build Command: `npm install`
3. Start Command: `node server.js`
4. Thêm Environment Variables từ `.env`

### Database → Railway hoặc PlanetScale
- Tạo MySQL instance
- Copy connection string → cập nhật `DB_*` trong Render

## 🔧 API Endpoints

| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/auth/register | Đăng ký |
| POST | /api/auth/login | Đăng nhập |
| GET | /api/projects | Danh sách dự án |
| POST | /api/projects | Tạo dự án |
| GET | /api/tasks | Danh sách task |
| PATCH | /api/tasks/:id/status | Cập nhật trạng thái Kanban |
| POST | /api/projects/:id/files | Upload file |
| GET | /api/notifications | Thông báo |

## 🎨 Thiết kế

- **Dark mode** hoàn toàn với màu nền `#0a0a0f`
- **Glassmorphism** cards với backdrop blur
- **Neon violet + cyan** color scheme
- **Framer Motion** animations
- **Responsive** mobile + desktop

---

Made with ❤️ by Quyền Studio Team
