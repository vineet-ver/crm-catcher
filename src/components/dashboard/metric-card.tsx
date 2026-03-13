interface MetricCardProps {
  label: string;
  value: string;
  helper: string;
  accent: string;
}

export function MetricCard({ label, value, helper, accent }: MetricCardProps) {
  return (
    <div className="glass-panel rounded-3xl p-5 animate-rise">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm font-medium text-white/68">{label}</span>
        <span className={`h-3 w-3 rounded-full ${accent}`} />
      </div>
      <div className="space-y-2">
        <p className="section-title text-4xl font-semibold text-white">{value}</p>
        <p className="text-sm text-white/60">{helper}</p>
      </div>
    </div>
  );
}