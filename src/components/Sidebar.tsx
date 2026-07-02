import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { 
  LayoutDashboard, 
  PlusCircle, 
  List, 
  Pencil, 
  Search, 
  BarChart, 
  Settings,
  LogOut 
} from 'lucide-react';
import { cn } from '../lib/utils';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['admin', 'agent', 'viewer'] },
    { name: 'Add New Case', path: '/add', icon: PlusCircle, roles: ['admin', 'agent'] },
    { name: 'View all cases', path: '/view', icon: List, roles: ['admin', 'agent', 'viewer'] },
    { name: 'Modify record', path: '/modify', icon: Pencil, roles: ['admin', 'agent'] },
    { name: 'Search', path: '/search', icon: Search, roles: ['admin', 'agent', 'viewer'] },
    { name: 'Summary', path: '/summary', icon: BarChart, roles: ['admin'] },
    { name: 'Admin Settings', path: '/admin', icon: Settings, roles: ['admin'] },
  ];

  return (
    <nav className="w-[220px] flex-shrink-0 bg-white/5 border-r border-white/10 backdrop-blur-xl flex flex-col py-5 px-3 fixed top-0 left-0 h-screen z-50 overflow-y-auto">
      <div className="flex items-center gap-2.5 mb-1 px-1">
        <div className="w-9 h-9 bg-gradient-to-br from-cyan-400 to-indigo-500 rounded-lg flex items-center justify-center shrink-0">
          <div className="text-slate-900 font-bold text-xs">E</div>
        </div>
        <span className="text-[15px] font-semibold text-white">Escalation Tracker</span>
      </div>
      <div className="text-[11px] text-slate-400 px-1 mb-4 flex items-center justify-between">
        <span>{user?.name}</span>
        <span className="uppercase text-[9px] bg-indigo-500/20 px-1.5 py-0.5 rounded text-indigo-300 font-semibold tracking-wider">{user?.role}</span>
      </div>
      
      <hr className="border-t border-white/10 my-2.5" />
      <div className="text-[10px] uppercase tracking-widest text-slate-500 px-2 my-3">Navigation</div>
      
      <div className="flex flex-col gap-1">
        {navItems.filter(item => item.roles.includes(user?.role || '')).map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all",
              location.pathname === item.path 
                ? "bg-white/10 text-white font-medium shadow-sm" 
                : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
            )}
          >
            <item.icon className="w-4 h-4 shrink-0" />
            {item.name}
          </Link>
        ))}
      </div>

      <div className="mt-auto pt-4 border-t border-white/10">
        <button 
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Log Out
        </button>
      </div>
    </nav>
  );
}
