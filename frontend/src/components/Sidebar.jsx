import React, { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Bell, 
  History, 
  Users, 
  UserCircle, 
  LogOut, 
  Activity,
  Search
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getMenuItems = () => {
    const commonItems = [
      { path: `/${user?.role === 'company_admin' ? 'admin' : user?.role}`, icon: LayoutDashboard, label: 'Dashboard' },
    ];

    if (user?.role === 'patient') {
      commonItems.push({ path: '/search-doctors', icon: Search, label: 'Find Doctors' });
    }

    commonItems.push(
      { path: '/consultations', icon: MessageSquare, label: 'Consultations / Chat' },
      { path: '/reminders', icon: Bell, label: 'Reminders' },
      { path: '/history', icon: History, label: 'History' }
    );

    if (user?.role === 'company_admin') {
      commonItems.push({ path: '/doctors', icon: Users, label: 'Doctors' });
    }

    commonItems.push({ path: '/profile', icon: UserCircle, label: 'Profile' });

    return commonItems;
  };

  if (!user) return null;

  return (
    <aside className="bg-slate-900 text-slate-300 w-64 min-h-screen flex flex-col fixed left-0 top-0 bottom-0 z-40 transition-all duration-300">
      {/* Logo Area */}
      <div className="h-16 flex items-center px-6 bg-slate-950/50 border-b border-slate-800">
        <Activity size={24} className="text-primary-500 mr-3" strokeWidth={2.5} />
        <span className="text-white font-bold text-xl tracking-tight">HealthConnect</span>
      </div>

      {/* User Info (Optional here, user requested Profile at bottom, but good for context) */}
      <div className="p-6 border-b border-slate-800">
        <p className="text-xs text-slate-500 uppercase font-semibold mb-1">Signed in as</p>
        <p className="font-medium text-white truncate">{user.name}</p>
        <p className="text-xs text-primary-400 capitalize mt-1">{user.role.replace('_', ' ')}</p>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-1 px-3">
          {getMenuItems().map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center px-3 py-2.5 rounded-lg transition-colors group ${
                    isActive
                      ? 'bg-primary-600 text-white shadow-md shadow-primary-600/20'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <item.icon size={20} className="mr-3 shrink-0" />
                <span className="font-bold text-lg">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Bottom Area (Logout) */}
      <div className="p-4 border-t border-slate-800">
        <button
          onClick={handleLogout}
          className="flex items-center w-full px-3 py-2.5 rounded-lg text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors group"
        >
          <LogOut size={20} className="mr-3 shrink-0" />
          <span className="font-medium text-sm">Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
