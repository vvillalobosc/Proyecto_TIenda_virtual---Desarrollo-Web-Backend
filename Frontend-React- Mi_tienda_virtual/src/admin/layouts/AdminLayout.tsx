import { useState } from 'react';
import { Outlet } from 'react-router';

import { AdminSidebar } from '../components/AdminSidebar';
import { AdminHeader } from '../components/AdminHeader';
import { BusinessReportsModal } from '../components/BusinessReportsModal';

const AdminLayout = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [reportsOpen, setReportsOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar
        isCollapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        onOpenReports={() => setReportsOpen(true)}
      />

      <div className="flex-1 flex flex-col">
        <AdminHeader />

        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
      {reportsOpen && (
        <BusinessReportsModal onClose={() => setReportsOpen(false)} />
      )}
    </div>
  );
};

export default AdminLayout;
