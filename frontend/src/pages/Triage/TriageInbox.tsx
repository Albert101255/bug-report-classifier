import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Inbox, Check } from 'lucide-react';
import {
  approvePrediction,
  getReviewQueue,
  getTeams,
  overridePrediction,
} from '../../api';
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
  confidenceTone,
  formatRelativeDate,
  severityTone,
} from '../../components/ui/helpers';

export const TriageInbox: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedTeams, setSelectedTeams] = useState<Record<string, string>>(
    {},
  );
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);

  const { data: queue = [], isLoading } = useQuery({
    queryKey: ['review-queue'],
    queryFn: getReviewQueue,
  });
  const { data: teams = [] } = useQuery({
    queryKey: ['teams'],
    queryFn: getTeams,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['review-queue'] });
    queryClient.invalidateQueries({ queryKey: ['analytics-summary'] });
    queryClient.invalidateQueries({ queryKey: ['issues'] });
  };

  const approveMutation = useMutation({
    mutationFn: (item: { id: string; issue_id?: string }) =>
      approvePrediction(item.id, item.issue_id),
    onSuccess: (res) => {
      setBanner(res.message || 'Prediction approved.');
      invalidate();
    },
  });

  const overrideMutation = useMutation({
    mutationFn: (item: {
      id: string;
      issue_id?: string;
      corrected_team: string;
      reason?: string;
    }) =>
      overridePrediction({
        prediction_id: item.id,
        issue_id: item.issue_id,
        corrected_team: item.corrected_team,
        reason: item.reason,
      }),
    onSuccess: (res) => {
      setBanner(res.message || 'Routing overridden.');
      invalidate();
    },
  });

  return (
    <div>
      <SectionHeader
        title="Review queue"
        description="Low-confidence and high-entropy predictions waiting for human approval or override."
      />

      {banner && (
        <div className="mb-4 px-3 py-2 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-[12px] flex items-center justify-between">
          <span>{banner}</span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="text-emerald-700 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <Panel className="overflow-hidden">
        {isLoading ? (
          <div className="px-4 py-10 text-center text-[13px] text-zinc-500">
            Loading review queue…
          </div>
        ) : queue.length === 0 ? (
          <EmptyState
            icon={<Inbox className="w-4 h-4" />}
            title="Review queue is empty"
            description="Predictions below your confidence threshold will appear here for lead engineer verification."
          />
        ) : (
          <div className="divide-y divide-zinc-200">
            {queue.map((item) => {
              const overrideTeam = selectedTeams[item.id] || '';
              return (
                <div key={item.id} className="p-4 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {item.issue_key && item.issue_id ? (
                          <Link
                            to={`/issues/${item.issue_id}`}
                            className="font-mono text-[11px] text-zinc-500 hover:text-zinc-900"
                          >
                            {item.issue_key}
                          </Link>
                        ) : null}
                        <Badge tone={severityTone(item.severity)}>
                          {item.severity}
                        </Badge>
                        <Badge
                          tone={confidenceTone(item.confidence_level)}
                          mono
                        >
                          {Math.round(item.confidence_score * 100)}% conf
                        </Badge>
                        <span className="text-[11px] font-mono text-zinc-400">
                          {Math.round(item.uncertainty_score * 100)}% entropy
                        </span>
                      </div>
                      <p className="text-[13px] font-medium text-zinc-900">
                        {item.title || item.subject || 'Untitled bug report'}
                      </p>
                      <p className="text-[12px] text-zinc-600 mt-1 line-clamp-2">
                        {item.bug_description}
                      </p>
                    </div>
                    <span className="text-[11px] text-zinc-400 tabular-nums shrink-0">
                      {formatRelativeDate(item.created_at)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zinc-100">
                    <span className="text-[12px] text-zinc-500 mr-1">
                      Suggested:{' '}
                      <span className="font-medium text-zinc-900">
                        {item.predicted_team}
                      </span>
                    </span>

                    <Button
                      variant="primary"
                      size="sm"
                      disabled={approveMutation.isPending}
                      onClick={() => approveMutation.mutate(item)}
                    >
                      <Check className="w-3.5 h-3.5" />
                      Approve
                    </Button>

                    <div className="flex items-center gap-1.5 ml-auto flex-wrap">
                      <select
                        value={overrideTeam}
                        onChange={(e) =>
                          setSelectedTeams((prev) => ({
                            ...prev,
                            [item.id]: e.target.value,
                          }))
                        }
                        className={`${SelectClass} h-7 text-xs`}
                      >
                        <option value="">Override team…</option>
                        {teams.map((t) => (
                          <option key={t.id} value={t.name}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Reason (optional)"
                        value={reasons[item.id] || ''}
                        onChange={(e) =>
                          setReasons((prev) => ({
                            ...prev,
                            [item.id]: e.target.value,
                          }))
                        }
                        className={`${InputClass} h-7 text-xs w-44`}
                      />
                      <Button
                        size="sm"
                        disabled={!overrideTeam || overrideMutation.isPending}
                        onClick={() =>
                          overrideMutation.mutate({
                            id: item.id,
                            issue_id: item.issue_id,
                            corrected_team: overrideTeam,
                            reason: reasons[item.id] || undefined,
                          })
                        }
                      >
                        Override
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Panel>
    </div>
  );
};
