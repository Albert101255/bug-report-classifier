import React from 'react';

type Tone = 'neutral' | 'red' | 'amber' | 'green' | 'blue';

const TONE_CLASSES: Record<Tone, string> = {
  neutral: 'bg-zinc-100 text-zinc-700 border-zinc-200',
  red: 'bg-red-50 text-red-700 border-red-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  green: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  blue: 'bg-sky-50 text-sky-800 border-sky-200',
};

export const Badge: React.FC<{
  children: React.ReactNode;
  tone?: Tone;
  mono?: boolean;
  className?: string;
}> = ({ children, tone = 'neutral', mono = false, className = '' }) => (
  <span
    className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[11px] font-medium leading-tight whitespace-nowrap ${TONE_CLASSES[tone]} ${mono ? 'font-mono' : ''} ${className}`}
  >
    {children}
  </span>
);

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

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    size?: 'sm' | 'md';
  }
> = ({
  variant = 'secondary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap';
  const sizes = {
    sm: 'h-7 px-2.5 text-xs',
    md: 'h-8 px-3 text-[13px]',
  };
  const variants = {
    primary: 'bg-zinc-900 text-white hover:bg-zinc-800 border border-zinc-900',
    secondary:
      'bg-white text-zinc-800 hover:bg-zinc-50 border border-zinc-200 hover:border-zinc-300',
    ghost: 'bg-transparent text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100',
    danger: 'bg-white text-red-700 hover:bg-red-50 border border-red-200',
  };
  return (
    <button
      type={type}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    />
  );
};

export const Panel: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div className={`bg-white border border-zinc-200 rounded-md ${className}`}>
    {children}
  </div>
);

export const SectionHeader: React.FC<{
  title: string;
  description?: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
    <div>
      <h1 className="text-[18px] font-semibold tracking-tight text-zinc-900">
        {title}
      </h1>
      {description && (
        <p className="text-[13px] text-zinc-500 mt-0.5">{description}</p>
      )}
    </div>
    {action && <div className="flex items-center gap-2 shrink-0">{action}</div>}
  </div>
);

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="py-12 px-6 text-center flex flex-col items-center">
    <div className="w-9 h-9 rounded-md border border-zinc-200 bg-zinc-50 flex items-center justify-center text-zinc-500 mb-3">
      {icon}
    </div>
    <p className="text-[13px] font-medium text-zinc-900">{title}</p>
    <p className="text-[12px] text-zinc-500 mt-1 max-w-sm">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const InputClass =
  'w-full h-8 px-2.5 bg-white border border-zinc-200 rounded-md text-[13px] text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-500 transition-colors';

export const TextareaClass =
  'w-full px-2.5 py-2 bg-white border border-zinc-200 rounded-md text-[13px] text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-500 transition-colors';

export const SelectClass =
  'h-8 px-2.5 bg-white border border-zinc-200 rounded-md text-[13px] text-zinc-800 focus:outline-none focus:border-zinc-500 transition-colors';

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
