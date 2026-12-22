import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const PAGE_META = [
  {
    match: /^\/dashboard$/,
    title: 'Dashboard',
    subtitle: 'Overview of your job search pipeline and progress',
  },
  {
    match: /^\/applications\/new$/,
    title: 'Add Job Application',
    subtitle: 'Log a new role, assessment, or interview opportunity',
  },
  {
    match: /^\/applications\/[^/]+\/edit$/,
    title: 'Edit Application',
    subtitle: 'Update status, notes, or compensation details',
  },
  {
    match: /^\/applications\/[^/]+$/,
    title: 'Application Details',
    subtitle: 'Full summary of your job application record',
  },
  {
    match: /^\/applications$/,
    title: 'Job Applications',
    subtitle: 'Search, filter, and manage all tracked applications',
  },
];

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();

  const meta =
    PAGE_META.find((item) => item.match.test(pathname)) || {
      title: 'TrackFlow',
      subtitle: 'Job Application Tracker',
    };

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-wrapper">
        <Navbar
          title={meta.title}
          subtitle={meta.subtitle}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
