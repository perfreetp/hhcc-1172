import { Outlet } from 'react-router-dom';
import type { FC } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

const AppLayout: FC = () => {
  return (
    <div className="flex h-screen w-screen overflow-hidden">
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />

        <main
          className="flex-1 overflow-y-auto p-6"
          style={{ backgroundColor: '#F8FAFC' }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
