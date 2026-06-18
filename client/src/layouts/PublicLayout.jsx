import React, { useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';

const PublicLayout = () => {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Faculty', path: '/faculty' },
    { name: 'Notices', path: '/notices' },
    { name: 'Syllabus', path: '/syllabus' },
    { name: 'Contact', path: '/contact' }
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top Banner for TCS Partnership */}
      <div className="bg-gradient-to-r from-tcs-blue to-primary-950 text-white text-xs py-2 px-4 text-center font-medium tracking-wide">
        B.E. Computer Science & Business Systems (CSBS) — Designed in Partnership with Tata Consultancy Services (TCS)
      </div>

      {/* Navigation Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo and Brand */}
            <div className="flex-shrink-0 flex items-center gap-3">
              <Link to="/" className="flex items-center gap-2">
                <span className="font-display font-bold text-lg sm:text-xl text-primary-950 tracking-tight">
                  PESCE <span className="text-primary-600">CSBS</span>
                </span>
              </Link>
            </div>

            {/* Desktop Nav links */}
            <nav className="hidden md:flex space-x-6">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`text-sm font-medium transition-colors duration-200 ${
                    isActive(link.path)
                      ? 'text-primary-600 font-semibold'
                      : 'text-slate-600 hover:text-primary-600'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            {/* Auth Actions */}
            <div className="hidden md:flex items-center space-x-4">
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    className="text-sm font-medium text-slate-700 hover:text-primary-600 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-primary-200 transition-colors"
                  >
                    Console Dashboard
                  </Link>
                  <button
                    onClick={logout}
                    className="text-sm font-medium text-white bg-red-600 hover:bg-red-700 px-3.5 py-1.5 rounded-lg transition-colors"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className="text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 px-4.5 py-2 rounded-lg shadow-sm hover:shadow transition-all"
                >
                  Staff/Student Portal
                </Link>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-slate-600 hover:text-primary-600 focus:outline-none"
              >
                {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-100 bg-white/95 px-4 pt-2 pb-4 space-y-1 shadow-inner">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-md text-base font-medium ${
                  isActive(link.path)
                    ? 'bg-primary-50 text-primary-600 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {link.name}
              </Link>
            ))}
            <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-center px-4 py-2 rounded-md text-base font-medium border border-slate-200 text-slate-700"
                  >
                    Console Dashboard
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="text-center px-4 py-2 rounded-md text-base font-medium bg-red-600 text-white"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center px-4 py-2 rounded-md text-base font-medium bg-primary-600 text-white"
                >
                  Staff/Student Portal
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Page Content */}
      <main className="flex-grow">
        <Outlet />
      </main>

      {/* Branded Footer */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2">
              <span className="font-display font-bold text-white text-lg tracking-tight block mb-3">
                PESCE Mandya — Department of CSBS
              </span>
              <p className="text-sm max-w-lg mb-4 text-slate-400">
                Cultivating globally skilled, ethically sound, and industry-ready tech-business professionals in collaboration with Tata Consultancy Services (TCS).
              </p>
              <div className="flex gap-4 items-center">
                <span className="text-xs text-slate-500">Program launched: 2023</span>
                <span className="text-xs text-slate-500">|</span>
                <span className="text-xs text-slate-500">PESCE Established: 1962</span>
              </div>
            </div>
            <div>
              <span className="font-display font-semibold text-white text-sm tracking-wider uppercase block mb-3">
                Quick Navigation
              </span>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="/about" className="hover:text-white transition-colors">Vision & Mission</Link>
                </li>
                <li>
                  <Link to="/faculty" className="hover:text-white transition-colors">Faculty Directory</Link>
                </li>
                <li>
                  <Link to="/notices" className="hover:text-white transition-colors">Notice Announcements</Link>
                </li>
                <li>
                  <Link to="/syllabus" className="hover:text-white transition-colors">Syllabus Repository</Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-slate-800 text-center text-xs text-slate-500">
            &copy; {new Date().getFullYear()} PES College of Engineering, Mandya. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
