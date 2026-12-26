import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createProject, createTeam, getProjects, getTeams } from '../../api';
import {
  Badge,
  Button,
  InputClass,
  Panel,
  SectionHeader,
} from '../../components/ui/primitives';

export const TeamsAndProjects: React.FC = () => {
  const queryClient = useQueryClient();
  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: getProjects,
  });
  const { data: teams = [] } = useQuery({
    queryKey: ['teams'],
    queryFn: getTeams,
  });

  const [projName, setProjName] = useState('');
  const [projKey, setProjKey] = useState('');
  const [teamCode, setTeamCode] = useState('');
  const [teamName, setTeamName] = useState('');
  const [teamDesc, setTeamDesc] = useState('');

  const addProject = useMutation({
    mutationFn: () =>
      createProject({
        name: projName.trim(),
        key: projKey.trim().toUpperCase(),
      }),
    onSuccess: () => {
      setProjName('');
      setProjKey('');
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });

  const addTeam = useMutation({
    mutationFn: () =>
      createTeam({
        code: teamCode.trim().toUpperCase(),
        name: teamName.trim(),
        description: teamDesc.trim() || `${teamName.trim()} engineering team`,
      }),
    onSuccess: () => {
      setTeamCode('');
      setTeamName('');
      setTeamDesc('');
      queryClient.invalidateQueries({ queryKey: ['teams'] });
    },
  });

  return (
    <div>
      <SectionHeader
        title="Teams & projects"
        description="Manage routing targets and defect tracking projects."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <Panel className="overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-200 flex items-center justify-between">
            <h2 className="text-[13px] font-semibold text-zinc-900">
              Projects ({projects.length})
            </h2>
          </div>
          <div className="divide-y divide-zinc-200">
            {projects.map((p) => (
              <div
                key={p.id}
                className="px-4 py-3 flex items-start justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-medium text-zinc-900">
                      {p.name}
                    </span>
                    <Badge mono>{p.key}</Badge>
                  </div>
                  {p.description && (
                    <p className="text-[12px] text-zinc-500 mt-0.5">
                      {p.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (projName.trim() && projKey.trim()) addProject.mutate();
            }}
            className="p-4 bg-zinc-50 border-t border-zinc-200 flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Project name"
              value={projName}
              onChange={(e) => setProjName(e.target.value)}
              className={InputClass}
            />
            <input
              type="text"
              placeholder="KEY"
              value={projKey}
              onChange={(e) => setProjKey(e.target.value)}
              className={`${InputClass} w-24 font-mono`}
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={addProject.isPending}
            >
              Add
            </Button>
          </form>
        </Panel>

        <Panel className="overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-200">
            <h2 className="text-[13px] font-semibold text-zinc-900">
              Engineering teams ({teams.length})
            </h2>
          </div>
          <div className="divide-y divide-zinc-200 max-h-[420px] overflow-y-auto">
            {teams.map((t) => (
              <div key={t.id} className="px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-zinc-500">
                    {t.code}
                  </span>
                  <span className="text-[13px] font-medium text-zinc-900">
                    {t.name}
                  </span>
                </div>
                <p className="text-[12px] text-zinc-500 mt-0.5">
                  {t.description}
                </p>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (teamCode.trim() && teamName.trim()) addTeam.mutate();
            }}
            className="p-4 bg-zinc-50 border-t border-zinc-200 space-y-2"
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="BL-111"
                value={teamCode}
                onChange={(e) => setTeamCode(e.target.value)}
                className={`${InputClass} w-28 font-mono`}
              />
              <input
                type="text"
                placeholder="Team name"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                className={InputClass}
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Routing description"
                value={teamDesc}
                onChange={(e) => setTeamDesc(e.target.value)}
                className={InputClass}
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={addTeam.isPending}
              >
                Add
              </Button>
            </div>
          </form>
        </Panel>
      </div>
    </div>
  );
};
