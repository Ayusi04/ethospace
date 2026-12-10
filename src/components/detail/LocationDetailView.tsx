import { motion } from 'framer-motion';
import {
  Accessibility,
  ArrowLeft,
  Building2,
  Compass,
  Feather,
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
import { EMOTION_CATEGORIES } from '../../data/westBengalPlaces';
import {
  buildMlPipelinePayload,
  getObservationBadgeStyle,
  getPlaceEmotionMeta,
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
  onShareForPlace: (placeId: string) => void;
}

export function LocationDetailView({
  place,
  onBack,
  onOpenOnMap,
  onShareForPlace,
}: LocationDetailViewProps) {
  const sentiment = getSentimentProfile(place.metrics.peiScore);
  const primaryEmotionMeta = getPlaceEmotionMeta(place.primaryEmotion);
  const mlPreview = buildMlPipelinePayload(place);

  const ringRadius = 48;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeOffset =
    ringCircumference - (place.metrics.peiScore / 100) * ringCircumference;

  const emotionDistribution = [
    { name: 'Positive', value: place.emotions.positive, color: '#5CE1E6' },
    { name: 'Neutral', value: place.emotions.neutral, color: '#B8B2D8' },
    { name: 'Sensory Load', value: place.emotions.negative, color: '#FF6B6B' },
  ];

  const emotionSpectrumData = EMOTION_CATEGORIES.map((meta) => ({
    label: meta.label,
    intensity: place.emotionWeights[meta.id] ?? 0,
    color: meta.hex,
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
      className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8"
    >
      {/* Breadcrumb + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5EFE6]/10 pb-5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-md border border-[#F5EFE6]/15 bg-[#10172B] px-3.5 py-2 text-xs font-medium text-[#F5EFE6] hover:border-[#5CE1E6] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Atlas</span>
          </button>
          <div className="flex items-center gap-2 text-xs text-[#B8B2D8]">
            <span>{place.category}</span>
            <span aria-hidden="true">/</span>
            <span>{place.city}</span>
            <span aria-hidden="true">/</span>
            <span className="text-[#F5EFE6] font-medium">{place.name}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onShareForPlace(place.id)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#FF6B6B] px-3.5 py-2 text-xs font-semibold text-[#090D1A] hover:bg-[#ff8585] transition-colors"
          >
            <Feather className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Share Your Experience</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenOnMap(place.id)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#5CE1E6]/45 bg-[#5CE1E6]/10 px-3.5 py-2 text-xs font-medium text-[#5CE1E6] hover:bg-[#5CE1E6] hover:text-[#090D1A] transition-colors"
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Locate on Map</span>
          </button>
        </div>
      </div>

      {/* Place Hero + Overall Place Experience Index (PEI) */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        <div
          className="lg:col-span-8 border border-[#F5EFE6]/15 bg-[#10172B] p-6 sm:p-8 flex flex-col justify-between"
          style={{
            backgroundImage: `radial-gradient(circle at 86% 14%, ${primaryEmotionMeta.atmosphereBg}, transparent 55%)`,
          }}
        >
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#B8B2D8]">
              <span>{place.location}</span>
              <span aria-hidden="true">·</span>
              <span>{place.district} District, West Bengal</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{formatCoordinates(place.coordinates)}</span>
            </div>

            <h1 className="mt-2.5 font-display text-2xl font-semibold text-[#F5EFE6] sm:text-3xl lg:text-4xl text-balance">
              {place.name}
            </h1>

            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#F5EFE6]/85">
              {place.overview}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[#F5EFE6]/10 pt-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-[#B8B2D8]">Physical Identity</p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#F5EFE6]/90">
                {place.physicalIdentity}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#5CE1E6]">Emotional Identity</p>
              <p className="mt-1.5 font-editorial italic text-base leading-relaxed text-[#F5EFE6]">
                &ldquo;{place.emotionalIdentity}&rdquo;
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#F5EFE6]/10 pt-4 text-xs text-[#B8B2D8]">
            <span className="text-[#F5EFE6] font-medium">Related Impressions:</span>
            {place.relatedImpressions.map((imp, idx) => (
              <span key={imp} className="inline-flex items-center gap-2">
                {idx > 0 && <span aria-hidden="true">/</span>}
                <span>{imp}</span>
              </span>
            ))}
          </div>
        </div>

        {/* PEI Radial Score Panel */}
        <div className="lg:col-span-4 border border-[#F5EFE6]/15 bg-[#0D1324] p-6 sm:p-7 flex flex-col items-center justify-between text-center">
          <div className="w-full flex items-center justify-between text-xs text-[#B8B2D8]">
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
                stroke="rgba(245, 239, 230, 0.12)"
                strokeWidth="8"
              />
              <circle
                cx="60"
                cy="60"
                r={ringRadius}
                fill="none"
                stroke={primaryEmotionMeta.hex}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={strokeOffset}
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="font-mono-tabular text-4xl font-semibold text-[#F5EFE6]">
                {place.metrics.peiScore}
              </span>
              <span className="font-mono-tabular text-xs text-[#B8B2D8]">out of 100</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-[#F5EFE6]">
              <span style={{ color: primaryEmotionMeta.hex }} aria-hidden="true">
                {primaryEmotionMeta.glyph}{' '}
              </span>
              {place.primaryEmotion} ·{' '}
              <span className={sentiment.textClass}>{sentiment.label}</span>
            </p>
            <p className="text-xs leading-relaxed text-[#B8B2D8]">
              {sentiment.description}
            </p>
            <p className="pt-2 text-[11px] text-[#F2C57C]">
              Demonstration baseline + browser-saved reflections
            </p>
          </div>
        </div>
      </div>

      {/* Spatial Metrics Row */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="border border-[#F5EFE6]/12 bg-[#10172B] p-4">
          <div className="flex items-center gap-2 text-xs text-[#B8B2D8]">
            <Accessibility className="h-4 w-4 text-[#5CE1E6]" aria-hidden="true" />
            <span>Accessibility Rating</span>
          </div>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-[#F5EFE6]">
            {formatRating(place.metrics.accessibilityRating)}{' '}
            <span className="text-xs text-[#B8B2D8]/60">/ 5.0</span>
          </p>
          <p className="mt-1 text-xs text-[#B8B2D8]">
            {getAccessibilityLabel(place.metrics.accessibilityRating)}
          </p>
        </div>

        <div className="border border-[#F5EFE6]/12 bg-[#10172B] p-4">
          <div className="flex items-center gap-2 text-xs text-[#B8B2D8]">
            <Building2 className="h-4 w-4 text-[#5CE1E6]" aria-hidden="true" />
            <span>Infrastructure Rating</span>
          </div>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-[#F5EFE6]">
            {formatRating(place.metrics.infrastructureRating)}{' '}
            <span className="text-xs text-[#B8B2D8]/60">/ 5.0</span>
          </p>
          <p className="mt-1 text-xs text-[#B8B2D8]">Seating, lighting &amp; shelter</p>
        </div>

        <div className="border border-[#F5EFE6]/12 bg-[#10172B] p-4">
          <div className="flex items-center gap-2 text-xs text-[#B8B2D8]">
            <Navigation className="h-4 w-4 text-[#5CE1E6]" aria-hidden="true" />
            <span>Navigation Clarity</span>
          </div>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-[#F5EFE6]">
            {formatRating(place.metrics.navigationRating)}{' '}
            <span className="text-xs text-[#B8B2D8]/60">/ 5.0</span>
          </p>
          <p className="mt-1 text-xs text-[#B8B2D8]">Wayfinding &amp; legibility</p>
        </div>

        <div className="border border-[#F5EFE6]/12 bg-[#10172B] p-4">
          <div className="flex items-center gap-2 text-xs text-[#B8B2D8]">
            <Volume2 className="h-4 w-4 text-[#FF6B6B]" aria-hidden="true" />
            <span>Sensory Comfort</span>
          </div>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-[#F5EFE6]">
            {formatRating(place.metrics.sensoryComfort)}{' '}
            <span className="text-xs text-[#B8B2D8]/60">/ 5.0</span>
          </p>
          <p className="mt-1 text-xs text-[#B8B2D8]">Noise, thermal &amp; crowd load</p>
        </div>

        <div className="border border-[#F5EFE6]/12 bg-[#10172B] p-4">
          <div className="flex items-center gap-2 text-xs text-[#B8B2D8]">
            <ShieldCheck className="h-4 w-4 text-[#5CE1E6]" aria-hidden="true" />
            <span>Safety Perception</span>
          </div>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-[#F5EFE6]">
            {formatRating(place.metrics.safetyPerception)}{' '}
            <span className="text-xs text-[#B8B2D8]/60">/ 5.0</span>
          </p>
          <p className="mt-1 text-xs text-[#B8B2D8]">Perceived comfort &amp; visibility</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 border border-[#F5EFE6]/12 bg-[#10172B] p-5 sm:p-6 space-y-6">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F5EFE6]">
              7-Emotion Footprint &amp; Valence Distribution
            </h2>
            <p className="mt-1 text-xs text-[#B8B2D8]">
              How this place resonates across all seven emotional dimensions and overall
              sentiment share.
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
                      backgroundColor: '#090D1A',
                      borderColor: 'rgba(245, 239, 230, 0.22)',
                      borderRadius: '6px',
                      fontSize: '12px',
                      color: '#F5EFE6',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2.5">
              {emotionDistribution.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between border border-[#F5EFE6]/10 bg-[#090D1A] px-4 py-2.5 text-sm"
                >
                  <span className="flex items-center gap-2.5 text-[#F5EFE6]">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                      aria-hidden="true"
                    />
                    {item.name}
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#F5EFE6]">
                    {item.value}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-[#F5EFE6]/10 pt-5">
            <h3 className="text-xs font-medium text-[#B8B2D8] uppercase tracking-wider mb-3">
              Emotional Signature Across 7 Categories
            </h3>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={emotionSpectrumData}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 6, bottom: 4 }}
                >
                  <CartesianGrid stroke="rgba(184, 178, 216, 0.08)" horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tick={{ fill: '#B8B2D8', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    unit="%"
                  />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={96}
                    tick={{ fill: '#F5EFE6', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => `${value}% intensity`}
                    contentStyle={{
                      backgroundColor: '#090D1A',
                      borderColor: 'rgba(245, 239, 230, 0.22)',
                      borderRadius: '6px',
                      fontSize: '12px',
                      color: '#F5EFE6',
                    }}
                  />
                  <Bar dataKey="intensity" radius={[0, 3, 3, 0]}>
                    {emotionSpectrumData.map((entry) => (
                      <Cell key={entry.label} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Spatial & Experiential Radar Profile */}
        <div className="lg:col-span-5 border border-[#F5EFE6]/12 bg-[#10172B] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F5EFE6]">
              Spatial Experience Profile
            </h2>
            <p className="mt-1 text-xs text-[#B8B2D8]">
              Normalized 0–100 profile across physical comfort and wayfinding.
            </p>
          </div>

          <div className="h-72 w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
                <PolarGrid stroke="rgba(184, 178, 216, 0.2)" />
                <PolarAngleAxis
                  dataKey="dimension"
                  tick={{ fill: '#F5EFE6', fontSize: 11 }}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 100]}
                  tick={{ fill: '#B8B2D8', fontSize: 10 }}
                  axisLine={false}
                />
                <Radar
                  name={place.name}
                  dataKey="score"
                  stroke="#5CE1E6"
                  fill="#5CE1E6"
                  fillOpacity={0.22}
                  strokeWidth={2}
                />
                <Tooltip
                  formatter={(value) => `${value} / 100`}
                  contentStyle={{
                    backgroundColor: '#090D1A',
                    borderColor: 'rgba(245, 239, 230, 0.22)',
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: '#F5EFE6',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="border border-[#F5EFE6]/10 bg-[#090D1A] p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-[#5CE1E6]">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Navigation Experience</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#B8B2D8]">
              {place.navigationExperienceSummary}
            </p>
          </div>
        </div>
      </div>

      {/* Diurnal Rhythm + Community Feedback */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 border border-[#F5EFE6]/12 bg-[#10172B] p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold text-[#F5EFE6]">
            Diurnal Emotional Rhythm
          </h2>
          <p className="mt-1 text-xs text-[#B8B2D8]">
            How perceived PEI score shifts from morning calm through evening crowds.
          </p>

          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={place.diurnalPattern}
                margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="ethoPeiGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5CE1E6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#5CE1E6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(184, 178, 216, 0.08)" vertical={false} />
                <XAxis
                  dataKey="period"
                  tick={{ fill: '#F5EFE6', fontSize: 12 }}
                  axisLine={{ stroke: 'rgba(184, 178, 216, 0.16)' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#B8B2D8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#090D1A',
                    borderColor: 'rgba(245, 239, 230, 0.22)',
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: '#F5EFE6',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="pei"
                  name="PEI Score"
                  stroke="#5CE1E6"
                  strokeWidth={2}
                  fill="url(#ethoPeiGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 border border-[#F5EFE6]/12 bg-[#10172B] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-[#F5EFE6]">
                Community Feedback Summary
              </h2>
              <button
                type="button"
                onClick={() => onShareForPlace(place.id)}
                className="text-xs font-medium text-[#FF6B6B] hover:underline underline-offset-4"
              >
                + Add yours
              </button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#B8B2D8]">
              {place.communityFeedbackSummary}
            </p>

            <div className="mt-5 space-y-3 max-h-80 overflow-y-auto pr-1">
              {place.observations.map((obs) => {
                const badge = getObservationBadgeStyle(obs.sentiment);
                return (
                  <div
                    key={obs.id}
                    className="border border-[#F5EFE6]/10 bg-[#090D1A] p-4 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-[#F5EFE6]">
                        {obs.visitorProfile}{' '}
                        <span className="text-[#B8B2D8] font-normal">
                          · {obs.context}
                        </span>
                      </span>
                      <span className={`font-medium ${badge.textClass}`}>
                        {badge.symbol} {obs.emotion ?? badge.label}
                      </span>
                    </div>
                    <p className="font-editorial italic text-sm leading-relaxed text-[#F5EFE6]/90">
                      &ldquo;{obs.excerpt}&rdquo;
                    </p>
                    <p className="font-mono-tabular text-[11px] text-[#B8B2D8]/70">
                      {obs.isUserSubmitted ? 'Submitted by you' : 'Sample observation'} ·{' '}
                      {obs.timeWindow}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 border-t border-[#F5EFE6]/10 pt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#B8B2D8]">
            <span>
              Feature Schema:{' '}
              <span className="font-mono-tabular text-[#F5EFE6]">
                {mlPreview.schemaVersion}
              </span>
            </span>
            <span className="font-mono-tabular">
              Valence {mlPreview.features.valence} · Arousal {mlPreview.features.arousal}{' '}
              · Friction {mlPreview.features.spatialFriction}
            </span>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
