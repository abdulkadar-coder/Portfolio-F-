'use client';

import { CountUp } from '@/components/reactbits/CountUp';

type WorkStat = {
  label: string;
  value: number;
};

export function WorkStats({ stats }: { stats: WorkStat[] }) {
  return (
    <div className="work-stats">
      {stats.map((stat) => (
        <div key={stat.label} className="work-stat">
          <span className="work-stat-value">
            <CountUp value={stat.value} />
          </span>
          <span className="work-stat-label">{stat.label}</span>
        </div>
      ))}
    </div>
  );
}
