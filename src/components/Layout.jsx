import React from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isAdmin = user?.role === 'admin';

  const navLinks = isAdmin
    ? [
        { name: 'Dashboard', path: '/admin/dashboard', icon: '📊' },
        { name: 'Assets', path: '/admin/assets', icon: '📦' },
        { name: 'Issues', path: '/issues', icon: '⚠️' },
      ]
    : [
        { name: 'Dashboard', path: '/technician/dashboard', icon: '🛠️' },
        { name: 'Assets', path: '/assets', icon: '📦' },
        { name: 'Issues', path: '/issues', icon: '📋' },
      ];

  return (
    <div className="flex h-screen bg-slate-900 text-slate-100 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col justify-between">
        <div>
          {/* Brand Logo */}
          <div className="h-16 flex items-center px-6 border-b border-slate-850 space-x-3">
            <div className="h-8 w-8 rounded bg-indigo-600 flex items-center justify-center font-bold text-white shadow-md shadow-indigo-600/20">
              M
            </div>
            <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              MaintainIQ
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 shadow-md shadow-indigo-950/40'
                      : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <span className="text-base">{link.icon}</span>
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer User Info */}
        <div className="p-4 border-t border-slate-850">
          <div className="flex items-center space-x-3 bg-slate-900/60 p-3 rounded-lg border border-slate-800/60">
            <div className="h-8 w-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-slate-300">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-200 truncate">{user?.name}</p>
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">{user?.role}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main App Layout */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between px-8 backdrop-blur-md z-10">
          <div>
            <h2 className="text-sm font-semibold text-slate-400 capitalize">
              Role: <span className="text-indigo-400 font-bold">{user?.role}</span> Portal
            </h2>
          </div>
          <div className="flex items-center space-x-6">
            <div className="text-right">
              <span className="text-xs font-medium text-slate-400 block">{user?.email}</span>
            </div>
            <button
              onClick={handleLogout}
              className="px-3.5 py-1.5 bg-slate-800 hover:bg-red-950/30 hover:text-red-400 text-slate-300 border border-slate-700 hover:border-red-950/40 rounded-lg text-xs font-semibold tracking-wide transition-all shadow-sm cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </header>

        {/* Page View Wrapper */}
        <main className="flex-1 overflow-y-auto bg-slate-900/40 p-8">
          <div className="max-w-7xl mx-auto animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
