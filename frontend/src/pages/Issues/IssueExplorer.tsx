import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, Plus, ListTodo } from 'lucide-react';
import { getTeams, listIssues } from '../../api';
import {
  Badge,
  Button,
  EmptyState,
  InputClass,
  Panel,
  SectionHeader,
  SelectClass,
} from '../../components/ui/primitives';
import {
  formatRelativeDate,
  severityTone,
  statusTone,
} from '../../components/ui/helpers';

const STATUSES = [
  'NEW',
  'TRIAGE',
  'IN_PROGRESS',
  'FIXED',
  'VERIFICATION',
  'CLOSED',
  'REOPENED',
];

const SEVERITIES = [
  'P0 - Blocker',
  'P1 - Critical',
  'P2 - Major',
  'P3 - Minor',
  'P4 - Trivial',
];

export const IssueExplorer: React.FC = () => {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [severity, setSeverity] = useState('');
  const [teamId, setTeamId] = useState('');
  const [page, setPage] = useState(1);

  const { data: teams = [] } = useQuery({
    queryKey: ['teams'],
    queryFn: getTeams,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['issues', { search, status, severity, teamId, page }],
    queryFn: () =>
      listIssues({
        search: search.trim() || undefined,
        status: status || undefined,
        severity: severity || undefined,
        team_id: teamId || undefined,
        page,
        page_size: 20,
      }),
  });

  const issues = data?.items ?? [];

  return (
    <div>
      <SectionHeader
        title="Issues"
        description={
          data
            ? `${data.total} total issue${data.total === 1 ? '' : 's'}`
            : 'Search and filter tracked defects.'
        }
        action={
          <Link to="/issues/new">
            <Button variant="primary" size="sm">
              <Plus className="w-3.5 h-3.5" />
              New issue
            </Button>
          </Link>
        }
      />

      {/* Filter toolbar */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by key, title, or description…"
            className={`${InputClass} pl-8`}
          />
        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className={SelectClass}
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace('_', ' ')}
            </option>
          ))}
        </select>

        <select
          value={severity}
          onChange={(e) => {
            setSeverity(e.target.value);
            setPage(1);
          }}
          className={SelectClass}
        >
          <option value="">All severities</option>
          {SEVERITIES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={teamId}
          onChange={(e) => {
            setTeamId(e.target.value);
            setPage(1);
          }}
          className={SelectClass}
        >
          <option value="">All teams</option>
          {teams.map((t) => (
            <option key={t.id} value={t.id}>
              {t.code}
            </option>
          ))}
        </select>

        {(search || status || severity || teamId) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch('');
              setStatus('');
              setSeverity('');
              setTeamId('');
              setPage(1);
            }}
          >
            Clear
          </Button>
        )}
      </div>

      {/* Dense table */}
      <Panel className="overflow-hidden">
        {isLoading ? (
          <div className="px-4 py-10 text-center text-[13px] text-zinc-500">
            Loading issues…
          </div>
        ) : issues.length === 0 ? (
          <EmptyState
            icon={<ListTodo className="w-4 h-4" />}
            title="No matching issues"
            description="Adjust your filters or file a new bug report."
            action={
              <Link to="/issues/new">
                <Button variant="primary" size="sm">
                  New issue
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-medium text-zinc-500">
                  <th className="py-2 pl-4 pr-3 w-28">Key</th>
                  <th className="py-2 px-3">Title</th>
                  <th className="py-2 px-3 w-24">Severity</th>
                  <th className="py-2 px-3 w-28">Status</th>
                  <th className="py-2 px-3 w-28">Team</th>
                  <th className="py-2 px-3 w-24">Triage</th>
                  <th className="py-2 pl-3 pr-4 w-24 text-right">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 text-[13px]">
                {issues.map((issue) => (
                  <tr
                    key={issue.id}
                    className="hover:bg-zinc-50 transition-colors"
                  >
                    <td className="py-2.5 pl-4 pr-3 font-mono text-[12px] text-zinc-500 whitespace-nowrap">
                      <Link
                        to={`/issues/${issue.id}`}
                        className="hover:text-zinc-900"
                      >
                        {issue.issue_key}
                      </Link>
                    </td>
                    <td className="py-2.5 px-3 max-w-[420px]">
                      <Link
                        to={`/issues/${issue.id}`}
                        className="text-zinc-900 font-medium hover:underline truncate block"
                      >
                        {issue.title}
                      </Link>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <Badge tone={severityTone(issue.severity)}>
                        {issue.severity.split(' ')[0]}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <Badge tone={statusTone(issue.status)}>
                        {issue.status.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-zinc-600 whitespace-nowrap">
                      {issue.team?.code || issue.recommended_team?.code || '—'}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <Badge tone={statusTone(issue.triage_status)}>
                        {issue.triage_status}
                      </Badge>
                    </td>
                    <td className="py-2.5 pl-3 pr-4 text-right text-[12px] text-zinc-500 tabular-nums whitespace-nowrap">
                      {formatRelativeDate(issue.updated_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data && data.total_pages > 1 && (
          <div className="px-4 py-2.5 border-t border-zinc-200 bg-zinc-50 flex items-center justify-between text-[12px] text-zinc-600">
            <span className="tabular-nums">
              Page {data.page} of {data.total_pages}
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                size="sm"
                disabled={page >= data.total_pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
};
