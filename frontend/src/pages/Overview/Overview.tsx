import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Inbox, ArrowRight, Plus } from 'lucide-react';
import { getAnalyticsSummary, getReviewQueue, listIssues } from '../../api';
import {
  Badge,
  Button,
  EmptyState,
  Panel,
  SectionHeader,
} from '../../components/ui/primitives';
import {
  confidenceTone,
  formatRelativeDate,
  severityTone,
  statusTone,
} from '../../components/ui/helpers';

export const Overview: React.FC = () => {
  const { data: summary } = useQuery({
    queryKey: ['analytics-summary'],
    queryFn: getAnalyticsSummary,
  });

  const { data: queue = [] } = useQuery({
    queryKey: ['review-queue'],
    queryFn: getReviewQueue,
  });

  const { data: issuesPage } = useQuery({
    queryKey: ['issues', 'recent'],
    queryFn: () => listIssues({ page: 1, page_size: 8 }),
  });

  const recentIssues = issuesPage?.items ?? [];

  const stats = [
    { label: 'Total issues', value: summary?.total_issues ?? '—' },
    { label: 'Open', value: summary?.open_issues ?? '—' },
    {
      label: 'Awaiting review',
      value: summary?.triage_pending_count ?? queue.length,
    },
    {
      label: 'Avg confidence',
      value: summary ? `${Math.round(summary.avg_confidence * 100)}%` : '—',
    },
    {
      label: 'Override rate',
      value: summary
        ? `${Math.round(summary.human_override_rate * 100)}%`
        : '—',
    },
  ];

  return (
    <div>
      <SectionHeader
        title="Overview"
        description="Operational snapshot of incoming bug reports, routing confidence, and review backlog."
        action={
          <>
            <Link to="/triage">
              <Button variant="secondary" size="sm">
                <Inbox className="w-3.5 h-3.5" />
                Review queue ({queue.length})
              </Button>
            </Link>
            <Link to="/issues/new">
              <Button variant="primary" size="sm">
                <Plus className="w-3.5 h-3.5" />
                New issue
              </Button>
            </Link>
          </>
        }
      />

      {/* Metric strip */}
      <Panel className="grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 mb-6">
        {stats.map((s) => (
          <div key={s.label} className="px-4 py-3.5">
            <div className="text-[11px] font-medium text-zinc-500">
              {s.label}
            </div>
            <div className="text-[20px] font-semibold text-zinc-900 tracking-tight tabular-nums mt-0.5">
              {s.value}
            </div>
          </div>
        ))}
      </Panel>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent issues */}
        <Panel className="lg:col-span-2 overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-200 flex items-center justify-between">
            <h2 className="text-[13px] font-semibold text-zinc-900">
              Recent issues
            </h2>
            <Link
              to="/issues"
              className="text-[12px] text-zinc-500 hover:text-zinc-900 inline-flex items-center gap-1"
            >
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {recentIssues.length === 0 ? (
            <EmptyState
              icon={<Inbox className="w-4 h-4" />}
              title="No issues yet"
              description="Submit a bug report to see automated team routing and deduplication in action."
              action={
                <Link to="/issues/new">
                  <Button variant="primary" size="sm">
                    Create first issue
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="divide-y divide-zinc-200">
              {recentIssues.map((issue) => (
                <Link
                  key={issue.id}
                  to={`/issues/${issue.id}`}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-zinc-50 transition-colors"
                >
                  <span className="font-mono text-[11px] text-zinc-500 w-20 shrink-0">
                    {issue.issue_key}
                  </span>
                  <span className="text-[13px] text-zinc-900 font-medium truncate flex-1">
                    {issue.title}
                  </span>
                  <Badge tone={severityTone(issue.severity)}>
                    {issue.severity.split(' ')[0]}
                  </Badge>
                  <Badge tone={statusTone(issue.status)}>
                    {issue.status.replace('_', ' ')}
                  </Badge>
                  <span className="text-[11px] text-zinc-400 tabular-nums w-14 text-right shrink-0">
                    {formatRelativeDate(issue.created_at)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </Panel>

        {/* Review queue preview */}
        <Panel className="overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-200 flex items-center justify-between">
            <h2 className="text-[13px] font-semibold text-zinc-900">
              Needs human review
            </h2>
            <Link
              to="/triage"
              className="text-[12px] text-zinc-500 hover:text-zinc-900"
            >
              Open queue
            </Link>
          </div>

          {queue.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <p className="text-[13px] font-medium text-zinc-800">
                All caught up
              </p>
              <p className="text-[12px] text-zinc-500 mt-1">
                No low-confidence predictions are waiting for approval.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-200">
              {queue.slice(0, 6).map((item) => (
                <Link
                  key={item.id}
                  to="/triage"
                  className="block px-4 py-2.5 hover:bg-zinc-50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-medium text-zinc-900 truncate">
                      {item.title || item.subject || item.bug_description}
                    </span>
                    <Badge tone={confidenceTone(item.confidence_level)} mono>
                      {Math.round(item.confidence_score * 100)}%
                    </Badge>
                  </div>
                  <div className="text-[11px] text-zinc-500 mt-0.5 truncate">
                    Suggested: {item.predicted_team}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
};
