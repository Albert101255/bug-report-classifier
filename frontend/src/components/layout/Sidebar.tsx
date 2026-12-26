import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutGrid,
  Inbox,
  ListTodo,
  Plus,
  BarChart2,
  Users,
  Settings,
  Cpu,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === 'ORG_ADMIN';

  const workspaceItems = [
    ...(isAdmin ? [{ to: '/', label: 'Overview', icon: LayoutGrid }] : []),
    { to: '/issues', label: 'Issues', icon: ListTodo },
    ...(isAdmin ? [{ to: '/triage', label: 'Review queue', icon: Inbox }] : []),
    { to: '/issues/new', label: 'New issue', icon: Plus },
  ];

  const adminItems = isAdmin
    ? [
        { to: '/analytics', label: 'Analytics', icon: BarChart2 },
        { to: '/teams', label: 'Teams & projects', icon: Users },
        { to: '/models', label: 'Model', icon: Cpu },
        { to: '/settings', label: 'Settings', icon: Settings },
      ]
    : [];

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 h-8 px-2.5 rounded-md text-[13px] transition-colors ${
      isActive
        ? 'bg-zinc-200/75 text-zinc-900 font-medium'
        : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/40'
    }`;

  return (
    <aside className="w-[228px] bg-[#f4f4f5] border-r border-zinc-200 flex flex-col justify-between shrink-0 select-none">
      <div>
        <div className="h-12 px-4 flex items-center gap-2 border-b border-zinc-200">
          <div className="w-5 h-5 rounded bg-zinc-900 text-white flex items-center justify-center text-[11px] font-semibold tracking-tight">
            T
          </div>
          <span className="text-[13px] font-semibold text-zinc-900 tracking-tight">
            Triage
          </span>
          <span className="ml-auto text-[10px] font-mono text-zinc-500">
            v1.0
          </span>
        </div>

        <nav className="p-2.5 space-y-4">
          <div className="space-y-0.5">
            <div className="px-2.5 pb-1 text-[11px] font-medium text-zinc-500">
              Workspace
            </div>
            {workspaceItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/' || item.to === '/issues'}
                  className={linkClass}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0 stroke-[1.75]" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>

          {adminItems.length > 0 && (
            <div className="space-y-0.5">
              <div className="px-2.5 pb-1 text-[11px] font-medium text-zinc-500">
                Administration
              </div>
              {adminItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink key={item.to} to={item.to} className={linkClass}>
                    <Icon className="w-3.5 h-3.5 shrink-0 stroke-[1.75]" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          )}
        </nav>
      </div>

      <div className="p-2.5 border-t border-zinc-200">
        <div className="flex items-center gap-2 px-2 py-1.5 rounded-md">
          <div className="w-6 h-6 rounded-full bg-zinc-200 border border-zinc-300 text-zinc-700 text-[11px] font-medium flex items-center justify-center shrink-0">
            {(user?.full_name || user?.email || 'U')[0].toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-medium text-zinc-900 truncate">
              {user?.full_name || 'User'}
            </div>
            <div className="text-[11px] text-zinc-500 font-mono truncate">
              {user?.role === 'ORG_ADMIN' ? 'Admin' : 'Reporter'}
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Sign out"
            className="p-1 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/70 rounded transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};
