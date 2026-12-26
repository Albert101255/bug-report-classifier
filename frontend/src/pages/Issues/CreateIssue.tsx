import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import {
  createIssue,
  getProjects,
  getTeams,
  predictSingleIssue,
} from '../../api';
import type { SinglePredictResult } from '../../types';
import {
  Badge,
  Button,
  InputClass,
  Panel,
  SectionHeader,
  SelectClass,
  TextareaClass,
} from '../../components/ui/primitives';
import { confidenceTone } from '../../components/ui/helpers';

export const CreateIssue: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: getProjects,
  });
  const { data: teams = [] } = useQuery({
    queryKey: ['teams'],
    queryFn: getTeams,
  });

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [severity, setSeverity] = useState('P2 - Major');
  const [priority, setPriority] = useState('MEDIUM');
  const [steps, setSteps] = useState('');
  const [environment, setEnvironment] = useState('production');
  const [technicalLogs, setTechnicalLogs] = useState('');
  const [teamId, setTeamId] = useState('');
  const [preview, setPreview] = useState<SinglePredictResult | null>(null);
  const [isPredicting, setIsPredicting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!projectId && projects.length > 0) {
      setProjectId(projects[0].id);
    }
  }, [projects, projectId]);

  useEffect(() => {
    const text = `${title} ${description}`.trim();
    if (text.length < 18) {
      setPreview(null);
      return;
    }
    const timer = setTimeout(async () => {
      setIsPredicting(true);
      try {
        const res = await predictSingleIssue({
          subject: title || undefined,
          description: description || title,
          project_id: projectId || undefined,
        });
        setPreview(res);
      } catch {
        // Preview is optional; don't block submission
      } finally {
        setIsPredicting(false);
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [title, description, projectId]);

  const mutation = useMutation({
    mutationFn: () =>
      createIssue({
        title: title.trim(),
        description: description.trim(),
        project_id: projectId,
        severity,
        priority,
        steps_to_reproduce: steps.trim() || undefined,
        environment: environment || undefined,
        technical_logs: technicalLogs.trim() || undefined,
        team_id: teamId || undefined,
      }),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['issues'] });
      queryClient.invalidateQueries({ queryKey: ['review-queue'] });
      queryClient.invalidateQueries({ queryKey: ['analytics-summary'] });
      navigate(`/issues/${created.id}`);
    },
    onError: (err: any) => {
      setError(err.message || 'Could not create issue.');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!projectId) {
      setError('Select a project before submitting.');
      return;
    }
    mutation.mutate();
  };

  return (
    <div>
      <SectionHeader
        title="New issue"
        description="Submit a single bug report. Routing predictions and duplicate checks update live as you type."
        action={
          <Link to="/issues">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to issues
            </Button>
          </Link>
        }
      />

      {error && (
        <div className="mb-4 px-3 py-2 rounded-md bg-red-50 border border-red-200 text-red-700 text-[12px] flex items-center gap-2">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start"
      >
        <Panel className="lg:col-span-2 p-5 space-y-4">
          <div>
            <label className="block text-[12px] font-medium text-zinc-700 mb-1">
              Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. OAuth callback returns 500 when state token is expired"
              className={InputClass}
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-zinc-700 mb-1">
              Description
            </label>
            <textarea
              required
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what failed, who is affected, and any recent changes."
              className={TextareaClass}
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-zinc-700 mb-1">
              Steps to reproduce{' '}
              <span className="text-zinc-400 font-normal">(optional)</span>
            </label>
            <textarea
              rows={3}
              value={steps}
              onChange={(e) => setSteps(e.target.value)}
              placeholder="1. Open login page&#10;2. Expire session cookie&#10;3. Complete SSO redirect"
              className={TextareaClass}
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-zinc-700 mb-1">
              Logs / stack trace{' '}
              <span className="text-zinc-400 font-normal">(optional)</span>
            </label>
            <textarea
              rows={3}
              value={technicalLogs}
              onChange={(e) => setTechnicalLogs(e.target.value)}
              placeholder="Paste relevant error output or traceback…"
              className={`${TextareaClass} font-mono text-[12px]`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1">
            <div>
              <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                Project
              </label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className={`${SelectClass} w-full`}
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.key} — {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                Severity
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className={`${SelectClass} w-full`}
              >
                <option value="P0 - Blocker">P0 - Blocker</option>
                <option value="P1 - Critical">P1 - Critical</option>
                <option value="P2 - Major">P2 - Major</option>
                <option value="P3 - Minor">P3 - Minor</option>
                <option value="P4 - Trivial">P4 - Trivial</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className={`${SelectClass} w-full`}
              >
                <option value="URGENT">Urgent</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                Environment
              </label>
              <select
                value={environment}
                onChange={(e) => setEnvironment(e.target.value)}
                className={`${SelectClass} w-full`}
              >
                <option value="production">Production</option>
                <option value="staging">Staging</option>
                <option value="development">Development</option>
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-zinc-200 flex items-center justify-between gap-3">
            <select
              value={teamId}
              onChange={(e) => setTeamId(e.target.value)}
              className={SelectClass}
            >
              <option value="">Auto-route using classifier</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  Assign: {t.name}
                </option>
              ))}
            </select>

            <Button
              type="submit"
              variant="primary"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? 'Submitting…' : 'Submit issue'}
            </Button>
          </div>
        </Panel>

        {/* Live routing preview */}
        <Panel className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[13px] font-semibold text-zinc-900">
              Routing preview
            </h2>
            {isPredicting && (
              <span className="text-[11px] text-zinc-400">Analyzing…</span>
            )}
          </div>

          {!preview ? (
            <p className="text-[12px] text-zinc-500 leading-relaxed">
              Type a title and description (18+ characters) to preview the
              predicted engineering team, uncertainty score, and potential
              duplicates.
            </p>
          ) : (
            <div className="space-y-4">
              <div>
                <div className="text-[11px] text-zinc-500 mb-1">
                  Suggested team
                </div>
                <div className="text-[13px] font-medium text-zinc-900">
                  {preview.predicted_team}
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <Badge tone={confidenceTone(preview.confidence_level)} mono>
                    {Math.round(preview.confidence_score * 100)}% conf
                  </Badge>
                  <Badge tone="neutral" mono>
                    {Math.round(preview.uncertainty_score * 100)}% entropy
                  </Badge>
                </div>
                <div className="text-[11px] text-zinc-500 mt-2 font-mono">
                  {preview.engine} · {preview.latency_ms.toFixed(1)} ms
                </div>
              </div>

              {preview.top_alternatives?.length > 0 && (
                <div className="pt-3 border-t border-zinc-200">
                  <div className="text-[11px] font-medium text-zinc-500 mb-1.5">
                    Alternatives
                  </div>
                  <div className="space-y-1.5">
                    {preview.top_alternatives.slice(0, 3).map((alt) => (
                      <div
                        key={alt.team}
                        className="flex items-center justify-between gap-2 text-[12px]"
                      >
                        <span className="text-zinc-700 truncate">
                          {alt.team}
                        </span>
                        <span className="font-mono text-[11px] text-zinc-500 tabular-nums shrink-0">
                          {Math.round(alt.confidence * 100)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {preview.top_keywords?.length > 0 && (
                <div className="pt-3 border-t border-zinc-200">
                  <div className="text-[11px] font-medium text-zinc-500 mb-1.5">
                    Signal terms
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {preview.top_keywords.slice(0, 6).map((kw) => (
                      <Badge key={kw.word} mono>
                        {kw.word}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {preview.potential_duplicates?.length > 0 && (
                <div className="pt-3 border-t border-zinc-200">
                  <div className="text-[11px] font-medium text-zinc-500 mb-1.5">
                    Possible duplicates
                  </div>
                  <div className="space-y-1.5">
                    {preview.potential_duplicates.slice(0, 3).map((dup) => (
                      <Link
                        key={dup.issue_id}
                        to={`/issues/${dup.issue_id}`}
                        className="block p-2 rounded border border-zinc-200 hover:bg-zinc-50 text-[12px]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] text-zinc-500">
                            {dup.issue_key}
                          </span>
                          <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
                            {Math.round(dup.similarity_score * 100)}%
                          </span>
                        </div>
                        <div className="text-zinc-800 truncate mt-0.5">
                          {dup.title}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </Panel>
      </form>
    </div>
  );
};
