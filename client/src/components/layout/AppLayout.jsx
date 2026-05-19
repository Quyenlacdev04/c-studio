import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/projects': 'Dự án',
  '/kanban': 'Kanban Board',
  '/admin/users': 'Quản lý người dùng',
  '/profile': 'Hồ sơ cá nhân',
};

const AppLayout = ({ children }) => {
  const location = useLocation();
  const title = pageTitles[location.pathname] ||
    (location.pathname.startsWith('/projects/') ? 'Chi tiết dự án' : 'Quyền Studio');

  return (
    <div className="flex h-screen overflow-hidden bg-dark-900">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar title={title} />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
