import { motion } from 'framer-motion';
import {
  Accessibility,
  ArrowLeft,
  Building2,
  Compass,
  MapPin,
  Navigation,
  ShieldCheck,
  Volume2,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  buildMlPipelinePayload,
  getObservationBadgeStyle,
  getSentimentProfile,
} from '../../services/placeAnalyticsService';
import { PlaceRecord } from '../../types/place';
import {
  formatCoordinates,
  formatCount,
  formatRating,
  getAccessibilityLabel,
} from '../../utils/formatters';

interface LocationDetailViewProps {
  place: PlaceRecord;
  onBack: () => void;
  onOpenOnMap: (placeId: string) => void;
}

export function LocationDetailView({
  place,
  onBack,
  onOpenOnMap,
}: LocationDetailViewProps) {
  const sentiment = getSentimentProfile(place.metrics.peiScore);
  const mlPreview = buildMlPipelinePayload(place);

  const ringRadius = 48;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeOffset =
    ringCircumference - (place.metrics.peiScore / 100) * ringCircumference;

  const emotionDistribution = [
    { name: 'Positive', value: place.emotions.positive, color: '#2DD4BF' },
    { name: 'Neutral', value: place.emotions.neutral, color: '#F59E0B' },
    { name: 'Negative', value: place.emotions.negative, color: '#FB7185' },
  ];

  const dominantChartData = place.emotions.dominantEmotions.map((emo) => ({
    label: emo.label,
    intensity: emo.intensity,
    color:
      emo.sentiment === 'positive'
        ? '#2DD4BF'
        : emo.sentiment === 'neutral'
          ? '#F59E0B'
          : '#FB7185',
  }));

  const radarData = [
    { dimension: 'Accessibility', score: Number((place.metrics.accessibilityRating * 20).toFixed(0)) },
    { dimension: 'Infrastructure', score: Number((place.metrics.infrastructureRating * 20).toFixed(0)) },
    { dimension: 'Navigation', score: Number((place.metrics.navigationRating * 20).toFixed(0)) },
    { dimension: 'Sensory Comfort', score: Number((place.metrics.sensoryComfort * 20).toFixed(0)) },
    { dimension: 'Safety Feel', score: Number((place.metrics.safetyPerception * 20).toFixed(0)) },
  ];

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8"
    >
      {/* Breadcrumb + Back Action */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700/80 bg-[#0D121D] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-sky-400/50 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Explorer</span>
          </button>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>{place.category}</span>
            <span aria-hidden="true">/</span>
            <span>{place.city}</span>
            <span aria-hidden="true">/</span>
            <span className="text-slate-200 font-medium">{place.name}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenOnMap(place.id)}
          className="inline-flex items-center gap-2 rounded-lg border border-sky-400/35 bg-sky-500/15 px-3.5 py-2 text-xs font-medium text-sky-200 hover:bg-sky-500 hover:text-slate-950 transition-colors"
        >
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Locate on Experience Map</span>
        </button>
      </div>

      {/* Place Hero + Overall Place Experience Index (PEI) */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-8 rounded-2xl border border-slate-800/90 bg-[#0D121D] p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>{place.location}</span>
              <span aria-hidden="true">·</span>
              <span>{place.district} District, West Bengal</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{formatCoordinates(place.coordinates)}</span>
            </div>

            <h1 className="mt-2.5 font-display text-2xl font-semibold text-slate-50 sm:text-3xl lg:text-4xl text-balance">
              {place.name}
            </h1>

            <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-300">
              {place.overview}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-800/80 pt-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-slate-400">Physical Identity</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                {place.physicalIdentity}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-sky-400">Emotional Identity</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                {place.emotionalIdentity}
              </p>
            </div>
          </div>
        </div>

        {/* PEI Radial Score Panel */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-800/90 bg-[#0B0F19] p-6 sm:p-7 flex flex-col items-center justify-between text-center">
          <div className="w-full flex items-center justify-between text-xs text-slate-400">
            <span>Place Experience Index (PEI)</span>
            <span className="font-mono-tabular">{formatCount(place.experienceCount)} logs</span>
          </div>

          <div className="relative my-5 flex h-36 w-36 items-center justify-center">
            <svg viewBox="0 0 120 120" className="h-36 w-36 -rotate-90" aria-hidden="true">
              <circle
                cx="60"
                cy="60"
                r={ringRadius}
                fill="none"
                stroke="rgba(148, 163, 184, 0.14)"
                strokeWidth="8"
              />
              <circle
                cx="60"
                cy="60"
                r={ringRadius}
                fill="none"
                stroke={sentiment.accentHex}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={strokeOffset}
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="font-mono-tabular text-4xl font-semibold text-slate-50">
                {place.metrics.peiScore}
              </span>
              <span className="font-mono-tabular text-xs text-slate-400">out of 100</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className={`text-sm font-semibold ${sentiment.textClass}`}>
              {sentiment.symbol} {sentiment.label}
            </p>
            <p className="text-xs leading-relaxed text-slate-400">
              {sentiment.description}
            </p>
            <p className="pt-2 text-[11px] text-amber-300/90">
              Demonstration sample score · Not a live field measurement
            </p>
          </div>
        </div>
      </div>

      {/* Spatial Metrics Row: Accessibility, Infrastructure, Navigation, Sensory, Safety */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-800/90 bg-[#0D121D] p-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Accessibility className="h-4 w-4 text-sky-400" aria-hidden="true" />
            <span>Accessibility Rating</span>
          </div>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-slate-100">
            {formatRating(place.metrics.accessibilityRating)}{' '}
            <span className="text-xs text-slate-500">/ 5.0</span>
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {getAccessibilityLabel(place.metrics.accessibilityRating)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#0D121D] p-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Building2 className="h-4 w-4 text-sky-400" aria-hidden="true" />
            <span>Infrastructure Rating</span>
          </div>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-slate-100">
            {formatRating(place.metrics.infrastructureRating)}{' '}
            <span className="text-xs text-slate-500">/ 5.0</span>
          </p>
          <p className="mt-1 text-xs text-slate-400">Seating, lighting &amp; shelter</p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#0D121D] p-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Navigation className="h-4 w-4 text-sky-400" aria-hidden="true" />
            <span>Navigation Clarity</span>
          </div>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-slate-100">
            {formatRating(place.metrics.navigationRating)}{' '}
            <span className="text-xs text-slate-500">/ 5.0</span>
          </p>
          <p className="mt-1 text-xs text-slate-400">Wayfinding &amp; legibility</p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#0D121D] p-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Volume2 className="h-4 w-4 text-sky-400" aria-hidden="true" />
            <span>Sensory Comfort</span>
          </div>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-slate-100">
            {formatRating(place.metrics.sensoryComfort)}{' '}
            <span className="text-xs text-slate-500">/ 5.0</span>
          </p>
          <p className="mt-1 text-xs text-slate-400">Noise, thermal &amp; crowd load</p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#0D121D] p-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 text-sky-400" aria-hidden="true" />
            <span>Safety Perception</span>
          </div>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-slate-100">
            {formatRating(place.metrics.safetyPerception)}{' '}
            <span className="text-xs text-slate-500">/ 5.0</span>
          </p>
          <p className="mt-1 text-xs text-slate-400">Perceived comfort &amp; visibility</p>
        </div>
      </div>

      {/* Charts Grid: Emotional Distribution + Dominant Patterns + Spatial Radar */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Emotional Experience Distribution & Dominant Emotions */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-800/90 bg-[#0D121D] p-5 sm:p-6 space-y-6">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-100">
              Emotional Experience Breakdown
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Valence distribution and dominant emotional signals reported in sample
              community experiences.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 items-center">
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={emotionDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={44}
                    outerRadius={72}
                    paddingAngle={4}
                    stroke="none"
                  >
                    {emotionDistribution.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => `${value}%`}
                    contentStyle={{
                      backgroundColor: '#07090E',
                      borderColor: 'rgba(148, 163, 184, 0.25)',
                      borderRadius: '10px',
                      fontSize: '12px',
                      color: '#F1F5F9',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-3">
              {emotionDistribution.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-[#07090E] px-4 py-2.5 text-sm"
                >
                  <span className="flex items-center gap-2.5 text-slate-200">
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

          <div className="border-t border-slate-800/80 pt-5">
            <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3">
              Dominant Emotional Signals (Intensity)
            </h3>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={dominantChartData}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 6, bottom: 4 }}
                >
                  <CartesianGrid stroke="rgba(148, 163, 184, 0.08)" horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    unit="%"
                  />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={96}
                    tick={{ fill: '#E2E8F0', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => `${value}% intensity`}
                    contentStyle={{
                      backgroundColor: '#07090E',
                      borderColor: 'rgba(148, 163, 184, 0.25)',
                      borderRadius: '10px',
                      fontSize: '12px',
                      color: '#F1F5F9',
                    }}
                  />
                  <Bar dataKey="intensity" radius={[0, 4, 4, 0]}>
                    {dominantChartData.map((entry) => (
                      <Cell key={entry.label} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Spatial & Experiential Radar Profile */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-800/90 bg-[#0D121D] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-100">
              Spatial Experience Profile
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Normalized 0–100 capability profile across physical comfort and wayfinding.
            </p>
          </div>

          <div className="h-72 w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
                <PolarGrid stroke="rgba(148, 163, 184, 0.18)" />
                <PolarAngleAxis
                  dataKey="dimension"
                  tick={{ fill: '#CBD5E1', fontSize: 11 }}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 100]}
                  tick={{ fill: '#64748B', fontSize: 10 }}
                  axisLine={false}
                />
                <Radar
                  name={place.name}
                  dataKey="score"
                  stroke="#38BDF8"
                  fill="#38BDF8"
                  fillOpacity={0.22}
                  strokeWidth={2}
                />
                <Tooltip
                  formatter={(value) => `${value} / 100`}
                  contentStyle={{
                    backgroundColor: '#07090E',
                    borderColor: 'rgba(148, 163, 184, 0.25)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#F1F5F9',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#07090E] p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-sky-400">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Navigation Experience</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              {place.navigationExperienceSummary}
            </p>
          </div>
        </div>
      </div>

      {/* Diurnal Emotional Rhythm + Community Feedback Summary */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-2xl border border-slate-800/90 bg-[#0D121D] p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold text-slate-100">
            Diurnal Emotional Rhythm
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            How perceived PEI score and emotional tone shift across the day.
          </p>

          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={place.diurnalPattern}
                margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="ethoPeiGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(148, 163, 184, 0.08)" vertical={false} />
                <XAxis
                  dataKey="period"
                  tick={{ fill: '#CBD5E1', fontSize: 12 }}
                  axisLine={{ stroke: 'rgba(148, 163, 184, 0.16)' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#07090E',
                    borderColor: 'rgba(148, 163, 184, 0.25)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#F1F5F9',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="pei"
                  name="PEI Score"
                  stroke="#38BDF8"
                  strokeWidth={2}
                  fill="url(#ethoPeiGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl border border-slate-800/90 bg-[#0D121D] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-100">
              Community Feedback Summary
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {place.communityFeedbackSummary}
            </p>

            <div className="mt-5 space-y-3">
              {place.observations.map((obs) => {
                const badge = getObservationBadgeStyle(obs.sentiment);
                return (
                  <div
                    key={obs.id}
                    className="rounded-xl border border-slate-800/80 bg-[#07090E] p-4 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-200">
                        {obs.visitorProfile}{' '}
                        <span className="text-slate-500 font-normal">
                          · {obs.context}
                        </span>
                      </span>
                      <span className={`font-medium ${badge.textClass}`}>
                        {badge.symbol} {badge.label}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-300">
                      &ldquo;{obs.excerpt}&rdquo;
                    </p>
                    <p className="font-mono-tabular text-[11px] text-slate-500">
                      Sample window: {obs.timeWindow}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Future AI/ML Feature Vector Preview */}
          <div className="mt-5 border-t border-slate-800/80 pt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
            <span>
              ML Feature Schema: <span className="font-mono-tabular text-slate-300">{mlPreview.schemaVersion}</span>
            </span>
            <span className="font-mono-tabular">
              Valence {mlPreview.features.valence} · Arousal {mlPreview.features.arousal} · Friction{' '}
              {mlPreview.features.spatialFriction}
            </span>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
