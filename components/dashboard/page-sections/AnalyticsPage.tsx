"use client";

import React, { useDeferredValue, useMemo, useState } from "react";
import { Activity, BarChart3, Clock3, MapPinned } from "lucide-react";
import { hotspotData, weeklyTrend } from "@/lib/dashboard/data";
import type { Hotspot } from "@/lib/dashboard/types";
import { cn, getTrendTone, matchesQuery } from "@/lib/dashboard/utils";
import { MetricChip, MiniLineChart, Panel, StatCard } from "@/components/dashboard/shared";

type AnalyticsPageProps = {
  globalQuery: string;
};

export function AnalyticsPage({ globalQuery }: AnalyticsPageProps) {
  const query = useDeferredValue(globalQuery);
  const filteredHotspots = useMemo(
    () => hotspotData.filter((spot) => matchesQuery([spot.name, spot.note, spot.trend], query)),
    [query]
  );
  const [selectedHotspotId, setSelectedHotspotId] = useState(hotspotData[0].id);
  const selected: Hotspot =
    filteredHotspots.find((item) => item.id === selectedHotspotId) ?? filteredHotspots[0] ?? hotspotData[0];
  const maxIncidents = Math.max(...hotspotData.map((item) => item.incidents));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Hotspot Zones" value={`${filteredHotspots.length}`} helper="Visible in current analytics filter" icon={<MapPinned size={20} />} />
        <StatCard title="Peak Window" value="06 PM" helper="Highest incident load period" icon={<Clock3 size={20} />} />
        <StatCard title="Best Response" value="10 min" helper="Current weekly minimum response" icon={<Activity size={20} />} />
        <StatCard title="Focused Trend" value={selected.trend} helper={`Monitoring ${selected.name}`} icon={<BarChart3 size={20} />} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Panel title="Traffic Heatmap" subtitle="Zone intensity and officer risk focus">
          <div className="grid gap-4 xl:grid-cols-[1fr_0.82fr]">
            <div className="rounded-3xl border border-cyan-400/10 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.12),rgba(6,10,15,0.94)_48%,rgba(6,10,15,1)_100%)] p-4">
              <svg viewBox="0 0 100 100" className="aspect-square w-full">
                <rect x="8" y="10" width="84" height="76" rx="14" className="fill-slate-950/60 stroke-cyan-400/10" />
                <path d="M19 22 C29 19, 39 24, 49 20 S69 18, 82 25" className="fill-none stroke-cyan-400/20" strokeWidth="1.2" />
                <path d="M18 47 C28 43, 38 52, 49 46 S70 43, 82 49" className="fill-none stroke-cyan-400/16" strokeWidth="1.2" />
                <path d="M22 69 C35 66, 48 73, 62 67 S79 63, 84 68" className="fill-none stroke-cyan-400/14" strokeWidth="1.2" />
                {filteredHotspots.map((spot) => {
                  const active = spot.id === selected.id;
                  const radius = 8 + (spot.incidents / maxIncidents) * 8;
                  return (
                    <g key={spot.id} onClick={() => setSelectedHotspotId(spot.id)} className="cursor-pointer">
                      <circle cx={spot.x} cy={spot.y} r={radius + 5} fill="rgba(34,211,238,0.08)" />
                      <circle cx={spot.x} cy={spot.y} r={radius} fill="rgba(20,184,166,0.16)" />
                      <circle cx={spot.x} cy={spot.y} r={active ? 4.4 : 3.4} fill={active ? "#67e8f9" : "#2dd4bf"} />
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="space-y-3">
              {filteredHotspots.map((spot) => (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setSelectedHotspotId(spot.id)}
                  className={cn(
                    "w-full rounded-2xl border p-4 text-left transition",
                    spot.id === selected.id
                      ? "border-cyan-400/30 bg-cyan-400/[0.08]"
                      : "border-cyan-400/10 bg-white/[0.03] hover:bg-white/[0.05]"
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-white">{spot.name}</p>
                      <p className="mt-1 text-sm text-white/50">{spot.incidents} incidents last 7 days</p>
                    </div>
                    <span className={cn("text-xs font-bold uppercase tracking-[0.18em]", getTrendTone(spot.trend))}>
                      {spot.trend}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel title="Selected Zone" subtitle="Operational view for patrol planning">
            <div className="grid gap-3 sm:grid-cols-2">
              <MetricChip label="Zone" value={selected.name} />
              <MetricChip label="Incidents" value={`${selected.incidents}`} />
              <MetricChip label="Critical Share" value={`${selected.criticalShare}%`} />
              <MetricChip label="Avg Response" value={`${selected.avgResponse} min`} />
            </div>
            <p className="mt-4 text-sm leading-6 text-white/60">{selected.note}</p>
          </Panel>

          <Panel title="Zone Intensity" subtitle="Relative incident density by district">
            <div className="space-y-4">
              {filteredHotspots.map((spot) => (
                <div key={spot.id}>
                  <div className="mb-2 flex items-center justify-between text-sm text-white/70">
                    <span>{spot.name}</span>
                    <span>{spot.incidents}</span>
                  </div>
                  <div className="h-3 rounded-full bg-white/5">
                    <div
                      className="h-3 rounded-full bg-gradient-to-r from-cyan-300 to-teal-500"
                      style={{ width: `${(spot.incidents / maxIncidents) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Incident Trend" subtitle="Seven-day movement in incident volume">
          <MiniLineChart points={weeklyTrend.map((item) => item.incidents)} color="#67e8f9" />
          <div className="mt-2 grid grid-cols-7 gap-2 text-center text-[11px] uppercase tracking-[0.18em] text-white/35">
            {weeklyTrend.map((item) => (
              <span key={item.day}>{item.day}</span>
            ))}
          </div>
        </Panel>

        <Panel title="Renewal Throughput" subtitle="Officer review workload across the week">
          <MiniLineChart points={weeklyTrend.map((item) => item.renewals)} color="#2dd4bf" />
          <div className="mt-2 grid grid-cols-7 gap-2 text-center text-[11px] uppercase tracking-[0.18em] text-white/35">
            {weeklyTrend.map((item) => (
              <span key={item.day}>{item.day}</span>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
