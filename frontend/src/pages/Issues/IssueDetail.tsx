import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import {
  addComment,
  getIssue,
  getIssueAuditTrail,
  getTeams,
  syncToGitHub,
  updateIssue,
} from '../../api';
import {
  Badge,
  Button,
  Panel,
  SelectClass,
  TextareaClass,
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

export const IssueDetail: React.FC = () => {
  const { id = '' } = useParams();
  const queryClient = useQueryClient();
  const [commentText, setCommentText] = useState('');
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const { data: issue, isLoading } = useQuery({
    queryKey: ['issue', id],
    queryFn: () => getIssue(id),
    enabled: Boolean(id),
  });

  const { data: auditEvents = [] } = useQuery({
    queryKey: ['issue-audit', id],
    queryFn: () => getIssueAuditTrail(id),
    enabled: Boolean(id),
  });

  const { data: teams = [] } = useQuery({
    queryKey: ['teams'],
    queryFn: getTeams,
  });

  const updateMutation = useMutation({
    mutationFn: (patch: Record<string, any>) => updateIssue(id, patch),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['issue', id] });
      queryClient.invalidateQueries({ queryKey: ['issue-audit', id] });
      queryClient.invalidateQueries({ queryKey: ['issues'] });
    },
  });

  const commentMutation = useMutation({
    mutationFn: () => addComment(id, commentText.trim()),
    onSuccess: () => {
      setCommentText('');
      queryClient.invalidateQueries({ queryKey: ['issue', id] });
      queryClient.invalidateQueries({ queryKey: ['issue-audit', id] });
    },
  });

  const syncMutation = useMutation({
    mutationFn: () => syncToGitHub(id),
    onSuccess: (res) => {
      setSyncMessage(res.message || 'Synced to GitHub.');
    },
    onError: (err: any) => {
      setSyncMessage(err.message || 'GitHub sync failed.');
    },
  });

  if (isLoading) {
    return (
      <div className="py-12 text-center text-[13px] text-zinc-500">
        Loading issue…
      </div>
    );
  }

  if (!issue) {
    return (
      <div className="py-12 text-center">
        <p className="text-[13px] text-zinc-800 font-medium">Issue not found</p>
        <Link
          to="/issues"
          className="text-[12px] text-zinc-500 underline mt-2 inline-block"
        >
          Return to issues
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4">
        <Link
          to="/issues"
          className="inline-flex items-center gap-1 text-[12px] text-zinc-500 hover:text-zinc-900 mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to issues
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[12px] text-zinc-500">
            {issue.issue_key}
          </span>
          <Badge tone={statusTone(issue.status)}>
            {issue.status.replace('_', ' ')}
          </Badge>
          <Badge tone={severityTone(issue.severity)}>{issue.severity}</Badge>
        </div>
        <h1 className="text-[20px] font-semibold text-zinc-900 tracking-tight mt-1">
          {issue.title}
        </h1>
        <p className="text-[12px] text-zinc-500 mt-0.5">
          Reported by {issue.reporter?.full_name || 'Unknown'} ·{' '}
          {formatRelativeDate(issue.created_at)}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        <div className="lg:col-span-2 space-y-5">
          <Panel className="p-5 space-y-4">
            <div>
              <h2 className="text-[12px] font-semibold text-zinc-900 mb-1.5">
                Description
              </h2>
              <p className="text-[13px] text-zinc-700 whitespace-pre-wrap leading-relaxed">
                {issue.description}
              </p>
            </div>

            {issue.steps_to_reproduce && (
              <div className="pt-4 border-t border-zinc-200">
                <h2 className="text-[12px] font-semibold text-zinc-900 mb-1.5">
                  Steps to reproduce
                </h2>
                <p className="text-[13px] text-zinc-700 whitespace-pre-wrap">
                  {issue.steps_to_reproduce}
                </p>
              </div>
            )}

            {issue.technical_logs && (
              <div className="pt-4 border-t border-zinc-200">
                <h2 className="text-[12px] font-semibold text-zinc-900 mb-1.5">
                  Technical logs
                </h2>
                <pre className="p-3 rounded-md bg-zinc-50 border border-zinc-200 font-mono text-[12px] text-zinc-800 overflow-x-auto">
                  {issue.technical_logs}
                </pre>
              </div>
            )}
          </Panel>

          {/* Comments */}
          <Panel className="overflow-hidden">
            <div className="px-4 py-3 border-b border-zinc-200">
              <h2 className="text-[13px] font-semibold text-zinc-900">
                Activity &amp; comments ({issue.comments?.length || 0})
              </h2>
            </div>

            <div className="divide-y divide-zinc-200">
              {(issue.comments || []).map((c) => (
                <div key={c.id} className="px-4 py-3">
                  <div className="flex items-center justify-between text-[12px] mb-1">
                    <span className="font-medium text-zinc-900">
                      {c.author?.full_name || 'User'}
                    </span>
                    <span className="text-zinc-400 tabular-nums">
                      {formatRelativeDate(c.created_at)}
                    </span>
                  </div>
                  <p className="text-[13px] text-zinc-700 whitespace-pre-wrap">
                    {c.content}
                  </p>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (commentText.trim()) commentMutation.mutate();
              }}
              className="p-4 bg-zinc-50 border-t border-zinc-200 space-y-2"
            >
              <textarea
                rows={3}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment…"
                className={TextareaClass}
              />
              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={!commentText.trim() || commentMutation.isPending}
                >
                  {commentMutation.isPending ? 'Posting…' : 'Add comment'}
                </Button>
              </div>
            </form>
          </Panel>

          {/* Audit timeline */}
          <Panel className="overflow-hidden">
            <div className="px-4 py-3 border-b border-zinc-200">
              <h2 className="text-[13px] font-semibold text-zinc-900">
                Audit trail
              </h2>
            </div>
            {auditEvents.length === 0 ? (
              <div className="px-4 py-6 text-[12px] text-zinc-500">
                No audit events recorded yet.
              </div>
            ) : (
              <div className="divide-y divide-zinc-200">
                {auditEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="px-4 py-2.5 flex items-center justify-between gap-3 text-[12px]"
                  >
                    <div className="min-w-0">
                      <span className="font-mono text-[11px] text-zinc-800">
                        {ev.action}
                      </span>
                      {ev.actor && (
                        <span className="text-zinc-500 ml-2">
                          by {ev.actor.full_name}
                        </span>
                      )}
                    </div>
                    <span className="text-zinc-400 tabular-nums shrink-0">
                      {formatRelativeDate(ev.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>

        {/* Metadata sidebar */}
        <Panel className="p-4 space-y-4">
          <div>
            <label className="block text-[11px] font-medium text-zinc-500 mb-1">
              Status
            </label>
            <select
              value={issue.status}
              onChange={(e) =>
                updateMutation.mutate({ status: e.target.value })
              }
              className={`${SelectClass} w-full`}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.replace('_', ' ')}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-zinc-500 mb-1">
              Assigned team
            </label>
            <select
              value={issue.team?.id || ''}
              onChange={(e) =>
                updateMutation.mutate({ team_id: e.target.value || null })
              }
              className={`${SelectClass} w-full`}
            >
              <option value="">Unassigned</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-3 border-t border-zinc-200 space-y-2 text-[12px]">
            <div className="flex justify-between gap-2">
              <span className="text-zinc-500">Priority</span>
              <span className="text-zinc-900 font-medium">
                {issue.priority}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-zinc-500">Environment</span>
              <span className="text-zinc-900 font-mono text-[11px]">
                {issue.environment || '—'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-zinc-500">Triage state</span>
              <Badge tone={statusTone(issue.triage_status)}>
                {issue.triage_status}
              </Badge>
            </div>
            {issue.recommended_team && (
              <div className="flex justify-between gap-2">
                <span className="text-zinc-500">Model suggestion</span>
                <span className="text-zinc-900 font-mono text-[11px]">
                  {issue.recommended_team.code}
                </span>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-zinc-200 space-y-2">
            <Button
              variant="secondary"
              size="sm"
              className="w-full"
              disabled={syncMutation.isPending}
              onClick={() => syncMutation.mutate()}
            >
              <ExternalLink className="w-3.5 h-3.5" />
              {syncMutation.isPending ? 'Syncing…' : 'Sync to GitHub'}
            </Button>
            {syncMessage && (
              <p className="text-[11px] text-zinc-500">{syncMessage}</p>
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
};
