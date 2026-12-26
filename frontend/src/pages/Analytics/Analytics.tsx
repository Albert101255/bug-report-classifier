import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getAnalyticsSummary } from '../../api';
import { Panel, SectionHeader } from '../../components/ui/primitives';

export const Analytics: React.FC = () => {
  const { data: summary, isLoading } = useQuery({
    queryKey: ['analytics-summary'],
    queryFn: getAnalyticsSummary,
  });

  if (isLoading || !summary) {
    return (
      <div>
        <SectionHeader title="Analytics" />
        <div className="py-12 text-center text-[13px] text-zinc-500">
          Loading metrics…
        </div>
      </div>
    );
  }

  const teamData = Object.entries(summary.team_workload || {}).map(
    ([name, count]) => ({
      name: name.split(' ')[0],
      fullName: name,
      count,
    }),
  );

  const severityRows = Object.entries(summary.severity_breakdown || {});
  const statusRows = Object.entries(summary.status_breakdown || {});

  return (
    <div>
      <SectionHeader
        title="Analytics"
        description="Database-backed issue distribution, routing confidence, and team workload."
      />

      <Panel className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 mb-6">
        <div className="px-4 py-3.5">
          <div className="text-[11px] font-medium text-zinc-500">Total issues</div>
          <div className="text-[20px] font-semibold text-zinc-900 tabular-nums mt-0.5">
            {summary.total_issues}
          </div>
        </div>
        <div className="px-4 py-3.5">
          <div className="text-[11px] font-medium text-zinc-500">Resolved</div>
          <div className="text-[20px] font-semibold text-zinc-900 tabular-nums mt-0.5">
            {summary.resolved_issues}
          </div>
        </div>
        <div className="px-4 py-3.5">
          <div className="text-[11px] font-medium text-zinc-500">Avg confidence</div>
          <div className="text-[20px] font-semibold text-zinc-900 tabular-nums mt-0.5">
            {Math.round(summary.avg_confidence * 100)}%
          </div>
        </div>
        <div className="px-4 py-3.5">
          <div className="text-[11px] font-medium text-zinc-500">Override rate</div>
          <div className="text-[20px] font-semibold text-zinc-900 tabular-nums mt-0.5">
            {Math.round(summary.human_override_rate * 100)}%
          </div>
        </div>
      </Panel>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        <Panel className="p-4">
          <h2 className="text-[13px] font-semibold text-zinc-900 mb-4">
            Daily issue volume
          </h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.daily_volume_trend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#71717a' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#71717a' }} axisLine={false} tickLine={false} width={28} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e4e4e7',
                    borderRadius: 6,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" fill="#18181b" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel className="p-4">
          <h2 className="text-[13px] font-semibold text-zinc-900 mb-4">
            Workload by team
          </h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={teamData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#71717a' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#71717a' }} axisLine={false} tickLine={false} width={28} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e4e4e7',
                    borderRadius: 6,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" fill="#52525b" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Panel className="overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-200">
            <h2 className="text-[13px] font-semibold text-zinc-900">
              By severity
            </h2>
          </div>
          <div className="divide-y divide-zinc-200 text-[13px]">
            {severityRows.length === 0 ? (
              <div className="px-4 py-6 text-[12px] text-zinc-500">No data yet.</div>
            ) : (
              severityRows.map(([k, v]) => (
                <div key={k} className="px-4 py-2 flex justify-between">
                  <span className="text-zinc-700">{k}</span>
                  <span className="font-mono text-[12px] text-zinc-900 tabular-nums">{v}</span>
                </div>
              ))
            )}
          </div>
        </Panel>

        <Panel className="overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-200">
            <h2 className="text-[13px] font-semibold text-zinc-900">
              By status
            </h2>
          </div>
          <div className="divide-y divide-zinc-200 text-[13px]">
            {statusRows.length === 0 ? (
              <div className="px-4 py-6 text-[12px] text-zinc-500">No data yet.</div>
            ) : (
              statusRows.map(([k, v]) => (
                <div key={k} className="px-4 py-2 flex justify-between">
                  <span className="text-zinc-700">{k.replace('_', ' ')}</span>
                  <span className="font-mono text-[12px] text-zinc-900 tabular-nums">{v}</span>
                </div>
              ))
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
};
