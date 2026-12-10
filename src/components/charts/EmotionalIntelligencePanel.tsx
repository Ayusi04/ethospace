import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ObservatoryAggregateSummary, PlaceRecord } from '../../types/place';

interface EmotionalIntelligencePanelProps {
  places: PlaceRecord[];
  summary: ObservatoryAggregateSummary;
  onSelectPlace: (placeId: string) => void;
}

export function EmotionalIntelligencePanel({
  places,
  summary,
  onSelectPlace,
}: EmotionalIntelligencePanelProps) {
  const distributionData = [
    { name: 'Positive', value: summary.averagePositivePct, color: '#2DD4BF' },
    { name: 'Neutral', value: summary.averageNeutralPct, color: '#F59E0B' },
    { name: 'Negative', value: summary.averageNegativePct, color: '#FB7185' },
  ];

  const locationChartData = places.slice(0, 7).map((place) => ({
    id: place.id,
    shortName:
      place.name.length > 18 ? `${place.name.slice(0, 17).trim()}…` : place.name,
    fullName: place.name,
    Positive: place.emotions.positive,
    Neutral: place.emotions.neutral,
    Negative: place.emotions.negative,
    pei: place.metrics.peiScore,
  }));

  if (places.length === 0) {
    return null;
  }

  return (
    <section
      id="emotional-patterns"
      className="mt-12 rounded-2xl border border-slate-800/90 bg-[#0B0F19] p-5 sm:p-7"
    >
      <div className="flex flex-col gap-2 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wider text-sky-400 uppercase">
            Emotional Intelligence Layer
          </p>
          <h2 className="mt-1 font-display text-xl font-semibold text-slate-50 sm:text-2xl">
            Emotional Experience Distribution &amp; Patterns
          </h2>
        </div>
        <p className="text-xs text-slate-400 max-w-md">
          Aggregated from {summary.totalPlaces} filtered demonstration locations. Click any
          location bar or dominant pattern to inspect deeper telemetry.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Stacked Distribution Across Places */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-slate-200">
              Sentiment Balance by Location (%)
            </h3>
            <div className="flex items-center gap-4 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-teal-400" aria-hidden="true" />
                Positive
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" />
                Neutral
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-rose-400" aria-hidden="true" />
                Negative
              </span>
            </div>
          </div>

          <div className="h-72 w-full rounded-xl border border-slate-800/80 bg-[#07090E] p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={locationChartData}
                layout="vertical"
                margin={{ top: 8, right: 16, left: 8, bottom: 8 }}
              >
                <CartesianGrid
                  stroke="rgba(148, 163, 184, 0.08)"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={{ stroke: 'rgba(148, 163, 184, 0.16)' }}
                  tickLine={false}
                  unit="%"
                />
                <YAxis
                  type="category"
                  dataKey="shortName"
                  width={138}
                  tick={{ fill: '#E2E8F0', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(56, 189, 248, 0.07)' }}
                  contentStyle={{
                    backgroundColor: '#0D121D',
                    borderColor: 'rgba(148, 163, 184, 0.25)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#F1F5F9',
                  }}
                />
                <Bar
                  dataKey="Positive"
                  stackId="emotion"
                  fill="#2DD4BF"
                  radius={[0, 0, 0, 0]}
                  onClick={(entry) => {
                    if (entry?.id) onSelectPlace(String(entry.id));
                  }}
                  className="cursor-pointer"
                />
                <Bar
                  dataKey="Neutral"
                  stackId="emotion"
                  fill="#F59E0B"
                  onClick={(entry) => {
                    if (entry?.id) onSelectPlace(String(entry.id));
                  }}
                  className="cursor-pointer"
                />
                <Bar
                  dataKey="Negative"
                  stackId="emotion"
                  fill="#FB7185"
                  radius={[0, 4, 4, 0]}
                  onClick={(entry) => {
                    if (entry?.id) onSelectPlace(String(entry.id));
                  }}
                  className="cursor-pointer"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Aggregate Sentiment Donut + Dominant Emotional Patterns */}
        <div className="lg:col-span-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-1">
          <div className="rounded-xl border border-slate-800/80 bg-[#07090E] p-4">
            <h3 className="text-sm font-medium text-slate-200">
              Average Emotional Share
            </h3>
            <div className="mt-2 flex items-center gap-4">
              <div className="h-36 w-36 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distributionData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={36}
                      outerRadius={56}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {distributionData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => `${value}%`}
                      contentStyle={{
                        backgroundColor: '#0D121D',
                        borderColor: 'rgba(148, 163, 184, 0.25)',
                        borderRadius: '10px',
                        fontSize: '12px',
                        color: '#F1F5F9',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-2.5 text-xs">
                {distributionData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-slate-300">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                      {item.name}
                    </span>
                    <span className="font-mono-tabular font-semibold text-slate-100">
                      {item.value}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800/80 bg-[#07090E] p-4">
            <h3 className="text-sm font-medium text-slate-200">
              Dominant Emotional Patterns
            </h3>
            <div className="mt-3 space-y-2.5">
              {summary.topDominantEmotions.map((emotion) => (
                <div key={emotion.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-200 font-medium">{emotion.label}</span>
                    <span className="font-mono-tabular text-slate-400">
                      {emotion.avgIntensity}% intensity · {emotion.count} places
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-sky-400"
                      style={{ width: `${emotion.avgIntensity}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
