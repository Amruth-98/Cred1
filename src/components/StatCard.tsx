import React from 'react';

interface StatCardProps {
  label: string;
  value: number | string;
  valueColorClass?: string;
  subtitle?: string;
  icon?: React.ReactNode;
}

export function StatCard({
  label,
  value,
  valueColorClass = 'text-white',
  subtitle,
  icon,
}: StatCardProps) {
  return (
    <div className="rounded-[14px] border border-[#26336B] bg-[#111A3D] p-5 flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-medium text-[#A9B4D6] leading-tight">
          {label}
        </span>
        {icon ? <span className="text-[#A9B4D6]">{icon}</span> : null}
      </div>
      <div
        className={`font-sora text-[28px] font-bold leading-none tracking-tight tabular-nums ${valueColorClass}`}
      >
        {value}
      </div>
      {subtitle ? (
        <span className="text-[11px] text-[#A9B4D6]">{subtitle}</span>
      ) : null}
    </div>
  );
}
