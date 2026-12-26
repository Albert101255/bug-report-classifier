import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  configureGitHub,
  getGitHubConfig,
  getOrgSettings,
  updateOrgSettings,
} from '../../api';
import {
  Button,
  InputClass,
  Panel,
  SectionHeader,
} from '../../components/ui/primitives';

export const Settings: React.FC = () => {
  const queryClient = useQueryClient();
  const { data: settings } = useQuery({
    queryKey: ['org-settings'],
    queryFn: getOrgSettings,
  });
  const { data: gh } = useQuery({
    queryKey: ['github-config'],
    queryFn: getGitHubConfig,
  });

  const [orgName, setOrgName] = useState('');
  const [highThreshold, setHighThreshold] = useState('0.25');
  const [lowThreshold, setLowThreshold] = useState('0.50');
  const [dupThreshold, setDupThreshold] = useState('0.22');
  const [autoAssign, setAutoAssign] = useState(true);
  const [ghEnabled, setGhEnabled] = useState(false);
  const [ghRepo, setGhRepo] = useState('');
  const [ghToken, setGhToken] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (settings) {
      setOrgName(settings.organization_name);
      setHighThreshold(String(settings.confidence_high_threshold));
      setLowThreshold(String(settings.confidence_low_threshold));
      setDupThreshold(String(settings.duplicate_detection_threshold));
      setAutoAssign(settings.auto_assign_enabled);
    }
  }, [settings]);

  useEffect(() => {
    if (gh) {
      setGhEnabled(gh.is_enabled);
      setGhRepo(gh.repo || '');
    }
  }, [gh]);

  const savePolicy = useMutation({
    mutationFn: () =>
      updateOrgSettings({
        organization_name: orgName.trim(),
        confidence_high_threshold: Number(highThreshold),
        confidence_low_threshold: Number(lowThreshold),
        duplicate_detection_threshold: Number(dupThreshold),
        auto_assign_enabled: autoAssign,
      }),
    onSuccess: () => {
      setNotice('Triage policy saved.');
      queryClient.invalidateQueries({ queryKey: ['org-settings'] });
    },
  });

  const saveGh = useMutation({
    mutationFn: () =>
      configureGitHub({
        is_enabled: ghEnabled,
        repo: ghRepo.trim(),
        access_token: ghToken.trim() || undefined,
      }),
    onSuccess: () => {
      setGhToken('');
      setNotice('GitHub integration updated.');
      queryClient.invalidateQueries({ queryKey: ['github-config'] });
    },
  });

  return (
    <div>
      <SectionHeader
        title="Settings"
        description="Configure routing thresholds, duplicate detection, and external GitHub sync."
      />

      {notice && (
        <div className="mb-4 px-3 py-2 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-[12px]">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <Panel className="p-5 space-y-4">
          <h2 className="text-[13px] font-semibold text-zinc-900">
            Workspace &amp; triage policy
          </h2>

          <div>
            <label className="block text-[12px] font-medium text-zinc-700 mb-1">
              Organization name
            </label>
            <input
              type="text"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              className={InputClass}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                High conf cutoff
              </label>
              <input
                type="number"
                step="0.01"
                value={highThreshold}
                onChange={(e) => setHighThreshold(e.target.value)}
                className={`${InputClass} font-mono`}
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                Low conf cutoff
              </label>
              <input
                type="number"
                step="0.01"
                value={lowThreshold}
                onChange={(e) => setLowThreshold(e.target.value)}
                className={`${InputClass} font-mono`}
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                Dedup threshold
              </label>
              <input
                type="number"
                step="0.01"
                value={dupThreshold}
                onChange={(e) => setDupThreshold(e.target.value)}
                className={`${InputClass} font-mono`}
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-[13px] text-zinc-700 cursor-pointer">
            <input
              type="checkbox"
              checked={autoAssign}
              onChange={(e) => setAutoAssign(e.target.checked)}
              className="rounded border-zinc-300"
            />
            Auto-assign high-confidence predictions to recommended team
          </label>

          <Button
            variant="primary"
            size="sm"
            disabled={savePolicy.isPending}
            onClick={() => savePolicy.mutate()}
          >
            {savePolicy.isPending ? 'Saving…' : 'Save policy'}
          </Button>
        </Panel>

        <Panel className="p-5 space-y-4">
          <h2 className="text-[13px] font-semibold text-zinc-900">
            GitHub Issues sync
          </h2>

          <label className="flex items-center gap-2 text-[13px] text-zinc-700 cursor-pointer">
            <input
              type="checkbox"
              checked={ghEnabled}
              onChange={(e) => setGhEnabled(e.target.checked)}
              className="rounded border-zinc-300"
            />
            Enable GitHub issue synchronization
          </label>

          <div>
            <label className="block text-[12px] font-medium text-zinc-700 mb-1">
              Repository (owner/repo)
            </label>
            <input
              type="text"
              value={ghRepo}
              onChange={(e) => setGhRepo(e.target.value)}
              placeholder="acme/platform"
              className={`${InputClass} font-mono`}
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-zinc-700 mb-1">
              Personal access token{' '}
              {gh?.has_token && (
                <span className="text-zinc-400 font-normal">(configured)</span>
              )}
            </label>
            <input
              type="password"
              value={ghToken}
              onChange={(e) => setGhToken(e.target.value)}
              placeholder="ghp_…"
              className={`${InputClass} font-mono`}
            />
          </div>

          <Button
            variant="secondary"
            size="sm"
            disabled={saveGh.isPending}
            onClick={() => saveGh.mutate()}
          >
            {saveGh.isPending ? 'Saving…' : 'Save integration'}
          </Button>
        </Panel>
      </div>
    </div>
  );
};
