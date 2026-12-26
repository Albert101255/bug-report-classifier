import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Button } from '../ui/primitives';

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
  const title = pathname.startsWith('/issues/') && pathname !== '/issues/new'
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
