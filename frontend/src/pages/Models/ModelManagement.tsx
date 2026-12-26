import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import { getModelInfo, triggerRetrain } from '../../api';
import {
  Badge,
  Button,
  Panel,
  SectionHeader,
} from '../../components/ui/primitives';

export const ModelManagement: React.FC = () => {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState<string | null>(null);

  const { data: info, isLoading } = useQuery({
    queryKey: ['model-info'],
    queryFn: getModelInfo,
  });

  const retrainMutation = useMutation({
    mutationFn: triggerRetrain,
    onSuccess: (res) => {
      setMessage(res.message || 'Model retrained.');
      queryClient.invalidateQueries({ queryKey: ['model-info'] });
    },
    onError: (err: any) => {
      setMessage(err.message || 'Retraining failed.');
    },
  });

  return (
    <div>
      <SectionHeader
        title="Model"
        description="Active classification artifact, evaluation metrics, and retraining control."
        action={
          <Button
            variant="primary"
            size="sm"
            disabled={retrainMutation.isPending}
            onClick={() => {
              setMessage(null);
              retrainMutation.mutate();
            }}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {retrainMutation.isPending ? 'Retraining…' : 'Retrain baseline'}
          </Button>
        }
      />

      {message && (
        <div className="mb-4 px-3 py-2 rounded-md bg-zinc-100 border border-zinc-200 text-zinc-800 text-[12px]">
          {message}
        </div>
      )}

      {isLoading || !info ? (
        <Panel className="p-8 text-center text-[13px] text-zinc-500">
          Loading model metadata…
        </Panel>
      ) : (
        <div className="space-y-5">
          <Panel className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200">
            <div className="px-4 py-3.5">
              <div className="text-[11px] font-medium text-zinc-500">
                Status
              </div>
              <div className="mt-1">
                <Badge tone={info.is_active ? 'green' : 'amber'}>
                  {info.is_active ? 'Active' : 'Fallback'}
                </Badge>
              </div>
            </div>
            <div className="px-4 py-3.5">
              <div className="text-[11px] font-medium text-zinc-500">
                Validation accuracy
              </div>
              <div className="text-[20px] font-semibold text-zinc-900 tabular-nums mt-0.5">
                {info.accuracy != null
                  ? `${(info.accuracy * 100).toFixed(1)}%`
                  : '—'}
              </div>
            </div>
            <div className="px-4 py-3.5">
              <div className="text-[11px] font-medium text-zinc-500">
                Macro F1
              </div>
              <div className="text-[20px] font-semibold text-zinc-900 tabular-nums mt-0.5">
                {info.macro_f1 != null ? info.macro_f1.toFixed(3) : '—'}
              </div>
            </div>
            <div className="px-4 py-3.5">
              <div className="text-[11px] font-medium text-zinc-500">
                Vocabulary
              </div>
              <div className="text-[20px] font-semibold text-zinc-900 tabular-nums mt-0.5">
                {info.tf_idf_vocab_size}
              </div>
            </div>
          </Panel>

          <Panel className="divide-y divide-zinc-200 text-[13px]">
            <div className="px-4 py-2.5 flex justify-between gap-4">
              <span className="text-zinc-500">Version</span>
              <span className="font-mono text-[12px] text-zinc-900">
                {info.model_version}
              </span>
            </div>
            <div className="px-4 py-2.5 flex justify-between gap-4">
              <span className="text-zinc-500">Framework</span>
              <span className="text-zinc-900">{info.framework}</span>
            </div>
            <div className="px-4 py-2.5 flex justify-between gap-4">
              <span className="text-zinc-500">Target teams</span>
              <span className="tabular-nums text-zinc-900">
                {info.num_teams}
              </span>
            </div>
            <div className="px-4 py-2.5 flex justify-between gap-4">
              <span className="text-zinc-500">Uncertainty thresholds</span>
              <span className="font-mono text-[12px] text-zinc-900">
                high ≤ {info.confidence_threshold_high} · low ≥{' '}
                {info.confidence_threshold_low}
              </span>
            </div>
            <div className="px-4 py-2.5 flex justify-between gap-4">
              <span className="text-zinc-500">Dataset</span>
              <span className="font-mono text-[11px] text-zinc-600 truncate">
                {info.training_dataset_provenance}
              </span>
            </div>
            <div className="px-4 py-2.5 flex justify-between gap-4">
              <span className="text-zinc-500">Last trained</span>
              <span className="font-mono text-[12px] text-zinc-900">
                {info.last_trained_at}
              </span>
            </div>
          </Panel>

          <p className="text-[12px] text-zinc-500">
            The baseline model is trained on initial seed demonstration
            examples. When artifacts are unavailable, routing falls back to
            deterministic keyword rules so issue creation remains uninterrupted.
          </p>
        </div>
      )}
    </div>
  );
};
