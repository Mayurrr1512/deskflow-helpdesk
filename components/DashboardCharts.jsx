'use client';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';

const INK = '#f2f2f2';
const SOFT = '#8f8f8f';
const LINE = '#1f1f1f';
const SKY = '#38bdf8';
const PRIORITY = { Critical: '#f87171', High: '#fbbf24', Medium: '#38bdf8', Low: '#8f8f8f' };
const SLA = { 'on-track': ['On track', '#4ade80'], 'at-risk': ['At risk', '#fbbf24'], breached: ['Breached', '#f87171'] };

const axis = { stroke: SOFT, fontSize: 12, tickLine: false, axisLine: false };
const tooltip = {
  contentStyle: { background: '#0c0c0c', border: `1px solid ${LINE}`, borderRadius: 10, fontSize: 13 },
  labelStyle: { color: INK, fontWeight: 600 },
  itemStyle: { color: INK },
  cursor: { fill: 'rgba(255,255,255,.04)', stroke: SOFT, strokeDasharray: '3 3' },
};

function Panel({ title, sub, children, className = '' }) {
  return (
    <section className={`card p-5 ${className}`}>
      <h2 className="font-bold">{title}</h2>
      {sub && <p className="mb-3 text-sm text-soft">{sub}</p>}
      {children}
    </section>
  );
}

function HBars({ data, colors, valueKey = 'value', height }) {
  return (
    <ResponsiveContainer width="100%" height={height ?? Math.max(140, data.length * 40)}>
      <BarChart data={data} layout="vertical" margin={{ left: 4, right: 28 }} barCategoryGap={8}>
        <XAxis type="number" hide allowDecimals={false} />
        <YAxis type="category" dataKey="name" width={96} {...axis} />
        <Tooltip {...tooltip} />
        <Bar dataKey={valueKey} name="Tickets" radius={[0, 4, 4, 0]} label={{ position: 'right', fill: INK, fontSize: 12 }} isAnimationActive={false}>
          {data.map((d) => <Cell key={d.name} fill={colors?.[d.name] ?? INK} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export default function DashboardCharts({ stats }) {
  const slaData = stats.sla.open.map((s) => ({ name: SLA[s.name][0], value: s.value }));
  const slaColors = Object.fromEntries(Object.values(SLA));

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Panel title="Created vs resolved" sub="Tickets per day, last 14 days" className="lg:col-span-2">
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={stats.trend} margin={{ top: 8, right: 8, left: -20 }}>
            <defs>
              <linearGradient id="gc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={INK} stopOpacity={0.25} /><stop offset="1" stopColor={INK} stopOpacity={0} /></linearGradient>
              <linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={SKY} stopOpacity={0.25} /><stop offset="1" stopColor={SKY} stopOpacity={0} /></linearGradient>
            </defs>
            <CartesianGrid stroke={LINE} vertical={false} />
            <XAxis dataKey="day" {...axis} interval="preserveStartEnd" minTickGap={24} />
            <YAxis {...axis} allowDecimals={false} />
            <Tooltip {...tooltip} />
            <Legend iconType="plainline" wrapperStyle={{ fontSize: 13, color: SOFT }} />
            <Area type="monotone" dataKey="created" name="Created" stroke={INK} strokeWidth={2} fill="url(#gc)" dot={false} activeDot={{ r: 4 }} />
            <Area type="monotone" dataKey="resolved" name="Resolved" stroke={SKY} strokeWidth={2} fill="url(#gr)" dot={false} activeDot={{ r: 4 }} />
          </AreaChart>
        </ResponsiveContainer>
      </Panel>

      <Panel title="Open tickets by SLA" sub="Resolution clock on open work">
        <HBars data={slaData} colors={slaColors} height={150} />
        <p className="mt-2 text-xs text-soft">At risk means 75% or more of the resolve time is used.</p>
      </Panel>

      <Panel title="Open by priority">
        <HBars data={stats.byPriority} colors={PRIORITY} />
      </Panel>

      <Panel title="Agent workload" sub="Open tickets assigned">
        {stats.workload.length ? <HBars data={stats.workload} valueKey="open" /> : <p className="text-sm text-soft">No assigned tickets.</p>}
      </Panel>

      <Panel title="Top categories" sub="Tickets created, last 14 days">
        <HBars data={stats.byCategory.slice(0, 5)} />
      </Panel>
    </div>
  );
}
