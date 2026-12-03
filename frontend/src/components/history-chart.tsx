"use client";

import { Bar, CartesianGrid, Cell, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { HistoryDay } from "@/lib/types";
import { formatDay, weekday } from "@/lib/dates";

export function HistoryChart({ history }: { history: HistoryDay[] }) {
  return (
    <div className="h-52 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={history} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#DDE2E9" />
          <XAxis dataKey="date" tickFormatter={weekday} tickLine={false} axisLine={false} tick={{ fill: "#5B6577", fontSize: 12 }} />
          <YAxis tickLine={false} axisLine={false} tick={{ fill: "#5B6577", fontSize: 12 }} width={44} />
          <Tooltip
            cursor={{ fill: "rgba(22,33,58,0.05)" }}
            labelFormatter={(d) => formatDay(String(d))}
            formatter={(v, name) => [`${Number(v).toLocaleString()} kcal`, String(name)]}
            contentStyle={{ borderRadius: 12, border: "1px solid #DDE2E9", fontSize: 13 }}
          />
          <Bar dataKey="calories" name="Eaten" radius={[6, 6, 0, 0]} maxBarSize={36} isAnimationActive={false}>
            {history.map((d) => (
              <Cell key={d.date} fill={d.targetCalories !== null && d.calories > d.targetCalories ? "#C8402B" : "#1F6F5B"} />
            ))}
          </Bar>
          <Line
            dataKey="targetCalories"
            name="Target"
            type="stepAfter"
            stroke="#16213A"
            strokeDasharray="5 4"
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
