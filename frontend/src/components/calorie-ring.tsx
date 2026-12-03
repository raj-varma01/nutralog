"use client";

import { Cell, Pie, PieChart } from "recharts";

export function CalorieRing({ consumed, target }: { consumed: number; target: number }) {
  const over = consumed > target;
  const remaining = Math.round(target - consumed);
  const data = over ? [{ v: 1 }] : [{ v: Math.max(consumed, 0) }, { v: Math.max(target - consumed, 0) }];
  const colors = over ? ["#C8402B"] : ["#1F6F5B", "#E3F0EC"];

  return (
    <div className="relative mx-auto h-[240px] w-[240px]" role="img" aria-label={`${Math.abs(remaining)} calories ${over ? "over" : "left"} of ${target}`}>
      <PieChart width={240} height={240}>
        <Pie
          data={data}
          dataKey="v"
          innerRadius={86}
          outerRadius={112}
          startAngle={90}
          endAngle={-270}
          stroke="none"
          cornerRadius={14}
          paddingAngle={over || consumed === 0 ? 0 : 2}
          isAnimationActive={false}
        >
          {data.map((_, i) => (
            <Cell key={i} fill={colors[i]} />
          ))}
        </Pie>
      </PieChart>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className={`font-display text-5xl font-semibold tracking-tight ${over ? "text-chilli" : ""}`}>
          {Math.abs(remaining).toLocaleString()}
        </span>
        <span className="text-sm text-muted">{over ? "kcal over" : "kcal left"}</span>
        <span className="mt-1 text-xs text-muted">
          {Math.round(consumed).toLocaleString()} of {target.toLocaleString()}
        </span>
      </div>
    </div>
  );
}
