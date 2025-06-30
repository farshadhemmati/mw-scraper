import { Outlet } from 'react-router';
import Sidebar from '../components/dashboard/Sidebar';

const DashLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-neutral-950 flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64">
        <Outlet />
      </main>
    </div>
  );
};

export default DashLayout;
