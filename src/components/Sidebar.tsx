import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Lightbulb, 
  Briefcase, 
  Ship, 
  Users, 
  User,
  CheckSquare,
  FileText, 
  Mail, 
  Settings,
  LogOut,
  ChevronRight,
  X
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: Lightbulb, label: 'Ideas', path: '/ideas' },
  { icon: CheckSquare, label: 'Tasks', path: '/tasks' },
  { icon: Briefcase, label: 'Projects', path: '/projects' },
  { icon: Ship, label: 'Shipments', path: '/shipments' },
  { icon: Users, label: 'Partners', path: '/partners' },
  { icon: User, label: 'Team', path: '/users' },
  { icon: FileText, label: 'Reports', path: '/reports' },
  { icon: Mail, label: 'Email', path: '/email' },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={cn(
          "fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      <aside className={cn(
        "fixed lg:sticky top-0 left-0 z-50 w-64 h-screen bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-pinnaxa-blue rounded-xl flex items-center justify-center text-white font-bold text-xl">
              M
            </div>
            <div>
              <h1 className="font-bold text-slate-900 leading-tight">myPinnaaxa</h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Unified OS</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden p-2 hover:bg-slate-100 rounded-lg">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => onClose?.()}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                isActive 
                  ? "bg-pinnaxa-blue text-white shadow-md" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-pinnaxa-blue"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium text-sm">{item.label}</span>
              <ChevronRight className={cn(
                "w-4 h-4 ml-auto opacity-0 transition-all",
                "group-hover:opacity-100 group-hover:translate-x-1"
              )} />
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 hover:bg-red-50 hover:text-red-600 cursor-pointer transition-colors">
            <LogOut className="w-5 h-5" />
            <span className="font-medium text-sm">Sign Out</span>
          </div>
        </div>
      </aside>
    </>
  );
}
