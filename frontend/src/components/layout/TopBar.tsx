import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Moon, Plus, Sun } from 'lucide-react';
import { Button } from '../ui/primitives';
import { useTheme } from '../../context/ThemeContext';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Overview',
  '/issues': 'Issues',
  '/issues/new': 'New issue',
  '/triage': 'Review queue',
  '/analytics': 'Analytics',
  '/teams': 'Teams & projects',
  '/models': 'Model',
  '/settings': 'Settings',
};

export const TopBar: React.FC = () => {
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useTheme();
  const title =
    pathname.startsWith('/issues/') && pathname !== '/issues/new'
      ? 'Issue detail'
      : ROUTE_TITLES[pathname] || 'Triage';

  return (
    <header className="h-12 bg-white border-b border-zinc-200 px-6 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-2 text-[13px]">
        <span className="text-zinc-400">Acme Engineering</span>
        <span className="text-zinc-300">/</span>
        <span className="font-medium text-zinc-900">{title}</span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          title={
            theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
          }
          aria-label={
            theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
          }
          className="h-7 w-7 rounded-md border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600 hover:text-zinc-900 flex items-center justify-center transition-colors cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun className="w-3.5 h-3.5" />
          ) : (
            <Moon className="w-3.5 h-3.5" />
          )}
        </button>

        {pathname !== '/issues/new' && (
          <Link to="/issues/new">
            <Button variant="primary" size="sm">
              <Plus className="w-3.5 h-3.5" />
              New issue
            </Button>
          </Link>
        )}
      </div>
    </header>
  );
};
