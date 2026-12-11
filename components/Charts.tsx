"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from "recharts";

const COLORS = ["#305455", "#4b7573", "#749b98", "#9fc4c1", "#c5e1de", "#1a3334"];

interface ChartsProps {
  trend: { d: string; c: number }[];
  pie: { name: string; value: number }[];
}

export default function Charts({ trend, pie }: ChartsProps) {
  return (
    <div className="grid lg:grid-cols-12 gap-6">
      {/* Emotion Trends Line Chart */}
      <div className="lg:col-span-7 bg-white/90 backdrop-blur-md rounded-2xl p-6 border border-[#e5e2d6] shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold text-sm sm:text-base text-[#1a3334]">Emotion Confidence Trend</h3>
            <p className="text-xs text-[#566f70]">Historical analysis confidence over time (%)</p>
          </div>
          <span className="text-[11px] font-semibold text-[#305455] bg-[#d8e7e5]/60 px-2.5 py-1 rounded-full">
            Recent Activity
          </span>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" vertical={false} />
              <XAxis dataKey="d" fontSize={11} stroke="#8a9e9e" tickLine={false} />
              <YAxis domain={[0, 100]} fontSize={11} stroke="#8a9e9e" tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  borderColor: "#e5e2d6",
                  borderRadius: "12px",
                  fontSize: "12px",
                  color: "#1a3334",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                }}
                formatter={(val: number) => [`${val}%`, "Confidence"]}
              />
              <Line
                type="monotone"
                dataKey="c"
                stroke="#305455"
                strokeWidth={2.5}
                dot={{ fill: "#305455", r: 4 }}
                activeDot={{ r: 6, fill: "#234142" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Emotion Breakdown Pie Chart */}
      <div className="lg:col-span-5 bg-white/90 backdrop-blur-md rounded-2xl p-6 border border-[#e5e2d6] shadow-xs flex flex-col justify-between">
        <div className="mb-4">
          <h3 className="font-semibold text-sm sm:text-base text-[#1a3334]">Emotion Distribution</h3>
          <p className="text-xs text-[#566f70]">Share of detected emotions</p>
        </div>

        <div className="h-60 w-full flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pie}
                dataKey="value"
                nameKey="name"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={4}
              >
                {pie.map((entry, i) => (
                  <Cell key={`cell-${i}`} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  borderColor: "#e5e2d6",
                  borderRadius: "12px",
                  fontSize: "12px",
                  color: "#1a3334",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend pills at bottom */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-[#e5e2d6]/50">
          {pie.map((p, i) => (
            <div key={p.name} className="flex items-center gap-1.5 text-[11px] text-[#566f70]">
              <span
                className="w-2.5 h-2.5 rounded-full inline-block"
                style={{ backgroundColor: COLORS[i % COLORS.length] }}
              ></span>
              <span className="capitalize">{p.name}</span>
              <span className="font-medium text-[#1a3334]">({p.value})</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
