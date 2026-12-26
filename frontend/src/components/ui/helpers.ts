export type Tone = 'neutral' | 'red' | 'amber' | 'green' | 'blue';

export function statusTone(status: string): Tone {
  switch (status) {
    case 'FIXED':
    case 'CLOSED':
    case 'APPROVED':
    case 'auto_assigned':
      return 'green';
    case 'IN_PROGRESS':
    case 'VERIFICATION':
    case 'TRIAGE':
      return 'blue';
    case 'REOPENED':
    case 'OVERRIDDEN':
    case 'PENDING':
    case 'needs_review':
      return 'amber';
    default:
      return 'neutral';
  }
}

export function severityTone(severity: string): Tone {
  if (severity.startsWith('P0') || severity.startsWith('P1')) return 'red';
  if (severity.startsWith('P2')) return 'amber';
  return 'neutral';
}

export function confidenceTone(level: string): Tone {
  if (level === 'HIGH') return 'green';
  if (level === 'MEDIUM') return 'amber';
  return 'red';
}

export function formatRelativeDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const diffMs = Date.now() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
