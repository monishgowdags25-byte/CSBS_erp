import React, { useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import DashboardIcon from '@mui/icons-material/Dashboard';
import CampaignIcon from '@mui/icons-material/Campaign';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import PeopleIcon from '@mui/icons-material/People';
import PersonIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';
import ApartmentIcon from '@mui/icons-material/Apartment';

const DashboardLayout = () => {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  if (!user) return null;

  const getMenuLinks = () => {
    const role = user.role;
    const links = [
      { name: 'Console Home', path: '/dashboard', icon: <DashboardIcon className="w-5 h-5" /> },
      { name: 'Notice Feed', path: '/dashboard/notices', icon: <CampaignIcon className="w-5 h-5" /> },
      { name: 'Syllabus Archive', path: '/dashboard/syllabus', icon: <LibraryBooksIcon className="w-5 h-5" /> }
    ];

    if (['Super Admin', 'HOD'].includes(role)) {
      links.push(
        { name: 'Faculty Profiles', path: '/dashboard/faculty', icon: <PeopleIcon className="w-5 h-5" /> },
        { name: 'Student Directory', path: '/dashboard/students', icon: <PersonIcon className="w-5 h-5" /> }
      );
    } else {
      links.push(
        { name: 'My Profile', path: '/dashboard/profile', icon: <PersonIcon className="w-5 h-5" /> }
      );
    }

    return links;
  };

  const menuLinks = getMenuLinks();
  const isActive = (path) => location.pathname === path;

  return (
    <div className="flex min-h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar Navigation */}
      <aside
        className={`bg-slate-900 text-slate-300 flex flex-col transition-all duration-300 ease-in-out border-r border-slate-800 ${
          sidebarOpen ? 'w-64' : 'w-20'
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between h-16 px-4 bg-slate-950 border-b border-slate-800">
          <Link to="/" className="flex items-center gap-2 overflow-hidden">
            <ApartmentIcon className="text-primary-400 w-6 h-6 flex-shrink-0" />
            {sidebarOpen && (
              <span className="font-display font-bold text-white text-base tracking-tight whitespace-nowrap">
                CSBS Console
              </span>
            )}
          </Link>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-slate-400 hover:text-white rounded-lg p-1 hover:bg-slate-800 focus:outline-none hidden md:block"
          >
            {sidebarOpen ? <ChevronLeftIcon /> : <MenuIcon />}
          </button>
        </div>

        {/* User Badge Info */}
        {sidebarOpen && (
          <div className="p-4 bg-slate-950/40 border-b border-slate-800/60 overflow-hidden">
            <span className="block text-sm font-semibold text-white truncate">
              {profile ? `${profile.firstName} ${profile.lastName}` : user.username}
            </span>
            <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase rounded bg-primary-950 text-primary-400 border border-primary-800">
              {user.role}
            </span>
          </div>
        )}

        {/* Navigation Items */}
        <nav className="flex-grow p-4 space-y-1 overflow-y-auto">
          {menuLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive(link.path)
                  ? 'bg-primary-600 text-white font-semibold'
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              {link.icon}
              {sidebarOpen && <span>{link.name}</span>}
            </Link>
          ))}
        </nav>

        {/* Sidebar Footer / Logout */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/20">
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-950/40 hover:text-red-300 transition-colors focus:outline-none"
          >
            <LogoutIcon className="w-5 h-5" />
            {sidebarOpen && <span>Exit Console</span>}
          </button>
        </div>
      </aside>

      {/* Main Console Content Window */}
      <div className="flex-grow flex flex-col min-h-screen overflow-hidden">
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-slate-200 shadow-sm flex items-center justify-between px-6 z-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-slate-600 hover:text-primary-600 focus:outline-none md:hidden"
            >
              <MenuIcon />
            </button>
            <span className="font-display font-medium text-slate-700 text-sm hidden sm:block">
              PESCE Mandya CSBS Portal
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-slate-500">
              Session role: <strong className="text-slate-700">{user.role}</strong>
            </span>
            <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-sm">
              {user.username.substring(0, 2).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Nested Route Pages with Slide In Transition wrapper */}
        <main className="flex-grow p-6 overflow-y-auto">
          <div className="max-w-6xl mx-auto animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
