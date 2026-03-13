import type { ReactNode } from "react";

interface ChartShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function ChartShell({ title, subtitle, children }: ChartShellProps) {
  return (
    <div className="glass-panel rounded-[28px] p-5 animate-fade">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h3 className="section-title text-xl font-semibold text-white">{title}</h3>
          <p className="mt-1 text-sm text-white/60">{subtitle}</p>
        </div>
      </div>
      <div className="h-72">{children}</div>
    </div>
  );
}