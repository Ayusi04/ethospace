import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Compass, MapPin } from 'lucide-react';
import { VERIFIED_HIDDEN_CORNERS } from '../../data/hiddenCornersData';
import { ATLAS_LANDMARK_WIKI_TITLES } from '../../data/landmarkWikiTitles';
import { WEST_BENGAL_PLACES } from '../../data/westBengalPlaces';
import { Coordinates } from '../../types/place';
import { PlacePhoto } from '../common/PlacePhoto';

interface HiddenGemsShowcaseProps {
  onOpenHiddenCorner: (cornerId: string) => void;
  onOpenPlaceDossier: (placeId: string) => void;
  onExploreAllHiddenGems: () => void;
}

interface GemFeature {
  id: string;
  targetType: 'corner' | 'place';
  targetId: string;
  lookupName: string;
  city: string;
  address?: string;
  rawCoords?: Coordinates;
  googlePlaceId?: string;
  wikiTitle?: string;
  categoryLabel: string;
  title: string;
  locality: string;
  coordinates: string;
  atmosphereNote: string;
  alt: string;
  floatingTag: string;
}

function cornerCoords(id: string): Coordinates | undefined {
  return VERIFIED_HIDDEN_CORNERS.find((c) => c.id === id)?.coordinates;
}

function cornerPlaceId(id: string): string | undefined {
  return VERIFIED_HIDDEN_CORNERS.find((c) => c.id === id)?.googlePlaceId;
}

function atlasCoords(id: string): Coordinates | undefined {
  return WEST_BENGAL_PLACES.find((p) => p.id === id)?.coordinates;
}

const CURATED_GEMS: GemFeature[] = [
  {
    id: 'gem-garden',
    targetType: 'corner',
    targetId: 'osm-12469343131',
    lookupName: 'Amoli',
    city: 'Santiniketan',
    address: 'Santiniketan, Bolpur, West Bengal',
    rawCoords: cornerCoords('osm-12469343131'),
    googlePlaceId: cornerPlaceId('osm-12469343131'),
    categoryLabel: 'Garden Sanctuary',
    title: 'Amoli Courtyard & Tea',
    locality: 'Santiniketan, Bolpur',
    coordinates: '23.69° N · 87.69° E',
    atmosphereNote:
      'Dappled leaf shade, quiet garden tables, and unhurried afternoon light away from transit roads.',
    alt: 'Amoli garden courtyard café in Santiniketan',
    floatingTag: 'Garden · Botanical Calm',
  },
  {
    id: 'gem-cafe',
    targetType: 'corner',
    targetId: 'osm-7030462685',
    lookupName: 'Potboiler Coffee House',
    city: 'Kolkata',
    address: 'Purna Das Road, Kolkata',
    rawCoords: cornerCoords('osm-7030462685'),
    googlePlaceId: cornerPlaceId('osm-7030462685'),
    categoryLabel: 'Hidden Café',
    title: 'Potboiler Coffee House',
    locality: 'Manoharpukur, South Kolkata',
    coordinates: '22.52° N · 88.36° E',
    atmosphereNote:
      'Independent pour-over counter tucked along Purna Das Road with warm timber reading corners.',
    alt: 'Potboiler Coffee House in South Kolkata',
    floatingTag: 'Hidden Café · Warm Murmur',
  },
  {
    id: 'gem-bookstore',
    targetType: 'corner',
    targetId: 'osm-5398188948',
    lookupName: 'NERDvana Bookstore and Café',
    city: 'Darjeeling',
    address: 'Zakir Hussain Road, Darjeeling',
    rawCoords: cornerCoords('osm-5398188948'),
    googlePlaceId: cornerPlaceId('osm-5398188948'),
    categoryLabel: 'Bookstore',
    title: 'NERDvana Bookstore & Café',
    locality: 'Zakir Hussain Rd, Darjeeling',
    coordinates: '27.04° N · 88.27° E',
    atmosphereNote:
      'Hillside timber bookshelves overlooking mountain mist, built for silent reading and hot chocolate.',
    alt: 'NERDvana Bookstore and Café in Darjeeling',
    floatingTag: 'Bookstore · Quiet Solitude',
  },
  {
    id: 'gem-art',
    targetType: 'place',
    targetId: 'wb-visva-bharati',
    lookupName: 'Visva-Bharati Campus',
    city: 'Santiniketan',
    address: 'Santiniketan, Birbhum',
    rawCoords: atlasCoords('wb-visva-bharati'),
    wikiTitle: ATLAS_LANDMARK_WIKI_TITLES['wb-visva-bharati'],
    categoryLabel: 'Art Space',
    title: 'Kala Bhavana & Studio Grounds',
    locality: 'Santiniketan Campus',
    coordinates: '23.68° N · 87.69° E',
    atmosphereNote:
      'Open-air murals, sculptural courtyards, and studios where creative stillness shapes every pathway.',
    alt: 'Visva-Bharati Campus and Kala Bhavana grounds in Santiniketan',
    floatingTag: 'Art Space · Inspiring',
  },
  {
    id: 'gem-unusual',
    targetType: 'corner',
    targetId: 'osm-10682505618',
    lookupName: 'Cheese Cherry Pineapple',
    city: 'Kolkata',
    address: 'Kalighat, Kolkata',
    rawCoords: cornerCoords('osm-10682505618'),
    googlePlaceId: cornerPlaceId('osm-10682505618'),
    categoryLabel: 'Unusual Local Place',
    title: 'Cheese Cherry Pineapple',
    locality: 'Kalighat Evening Lane',
    coordinates: '22.51° N · 88.35° E',
    atmosphereNote:
      'Playful retro neighbourhood window staying amber-lit into late hours for slow evening conversations.',
    alt: 'Cheese Cherry Pineapple in Kolkata',
    floatingTag: 'Local Secret · After Hours',
  },
];

export function HiddenGemsShowcase({
  onOpenHiddenCorner,
  onOpenPlaceDossier,
  onExploreAllHiddenGems,
}: HiddenGemsShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();

  const handleOpen = (gem: GemFeature) => {
    if (gem.targetType === 'corner') {
      onOpenHiddenCorner(gem.targetId);
    } else {
      onOpenPlaceDossier(gem.targetId);
    }
  };

  const leadGarden = CURATED_GEMS[0];
  const hiddenCafe = CURATED_GEMS[1];
  const bookstore = CURATED_GEMS[2];
  const artSpace = CURATED_GEMS[3];
  const unusualPlace = CURATED_GEMS[4];

  return (
    <section
      id="hidden-gems-editorial"
      aria-labelledby="hidden-gems-heading"
      className="relative border-t border-[#F5EFE2]/10 bg-[#0E231B] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header */}
        <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono-tabular text-[11px] uppercase tracking-[0.22em] text-[#C6B7E2]">
              Curated Editorial Folio · 02
            </p>
            <h2
              id="hidden-gems-heading"
              className="font-display text-3xl font-normal tracking-tight text-[#F5EFE2] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              Hidden cafés, quiet bookstores, sunlit gardens &amp; unusual rooms.
            </h2>
          </div>

          <div className="flex flex-col items-start gap-3 lg:items-end">
            <p className="max-w-md text-sm leading-relaxed text-[#C6B7E2] lg:text-right">
              Selected OpenStreetMap sanctuaries and cultural corners across West Bengal—each
              framed by the quiet temperament inside its walls.
            </p>
            <button
              type="button"
              onClick={onExploreAllHiddenGems}
              className="group inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#D8FF4B]/45 bg-[#143025] px-5 py-2 text-xs font-semibold text-[#F5EFE2] hover:border-[#D8FF4B] hover:bg-[#D8FF4B] hover:text-[#0E231B] transition-colors whitespace-nowrap"
            >
              <Compass className="h-3.5 w-3.5 text-[#D8FF4B] group-hover:text-[#0E231B] transition-colors" aria-hidden="true" />
              <span>Open Full Hidden Corners Archive</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Asymmetric 12-Column Editorial Composition */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-7">
          {/* Tall Warm-Cream Framed Lead Portrait (Garden Sanctuary) */}
          <motion.article
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex flex-col justify-between rounded-xl bg-[#F5EFE2] p-4 sm:p-5 text-[#0E231B]"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between text-[11px] font-mono-tabular uppercase tracking-wider text-[#0E231B]/75">
                <span>{leadGarden.categoryLabel}</span>
                <span>{leadGarden.coordinates}</span>
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() => handleOpen(leadGarden)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpen(leadGarden);
                  }
                }}
                className="group relative block w-full cursor-pointer overflow-hidden rounded-xl bg-[#0A1A14] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E231B]"
              >
                <PlacePhoto
                  placeKey={leadGarden.targetId}
                  name={leadGarden.lookupName}
                  city={leadGarden.city}
                  address={leadGarden.address}
                  coordinates={leadGarden.rawCoords}
                  googlePlaceId={leadGarden.googlePlaceId}
                  categoryHint={leadGarden.categoryLabel}
                  alt={leadGarden.alt}
                  variant="preview"
                  className="aspect-[4/4] sm:aspect-[4/4.3] w-full"
                  imgClassName="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                >
                  <span className="pointer-events-none absolute bottom-3 left-3 z-20 rounded-md bg-[#0E231B]/88 px-2.5 py-1 text-[10px] font-mono-tabular uppercase tracking-wider text-[#D8FF4B]">
                    {leadGarden.floatingTag}
                  </span>
                </PlacePhoto>
              </div>
            </div>

            <div className="mt-5 flex items-end justify-between gap-4 border-t border-[#0E231B]/15 pt-4">
              <div className="space-y-1">
                <h3 className="font-display text-2xl font-medium tracking-tight text-[#0E231B]">
                  {leadGarden.title}
                </h3>
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0E231B]/75">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{leadGarden.locality}</span>
                </p>
                <p className="pt-1 text-xs leading-relaxed text-[#0E231B]/85 max-w-sm">
                  {leadGarden.atmosphereNote}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleOpen(leadGarden)}
                aria-label={`Inspect ${leadGarden.title}`}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0E231B] text-[#D8FF4B] hover:bg-[#1B3D30] transition-colors"
              >
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </motion.article>

          {/* Right Staggered Editorial Column (4 Distinct Space Types) */}
          <div className="lg:col-span-7 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* Wide Top Feature: Hidden Café */}
            <motion.article
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="sm:col-span-2 group relative overflow-hidden rounded-xl border border-[#F5EFE2]/14 bg-[#143025]"
            >
              <div
                role="button"
                tabIndex={0}
                onClick={() => handleOpen(hiddenCafe)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpen(hiddenCafe);
                  }
                }}
                className="grid w-full cursor-pointer grid-cols-1 text-left md:grid-cols-12 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8FF4B]"
              >
                <div className="relative md:col-span-7 bg-[#0A1A14]">
                  <PlacePhoto
                    placeKey={hiddenCafe.targetId}
                    name={hiddenCafe.lookupName}
                    city={hiddenCafe.city}
                    address={hiddenCafe.address}
                    coordinates={hiddenCafe.rawCoords}
                    googlePlaceId={hiddenCafe.googlePlaceId}
                    categoryHint={hiddenCafe.categoryLabel}
                    alt={hiddenCafe.alt}
                    variant="preview"
                    className="aspect-[16/10] w-full"
                    imgClassName="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                  >
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0E231B]/35 via-transparent to-transparent" />
                    <span className="pointer-events-none absolute left-3 bottom-3 z-20 rounded-md bg-[#0E231B]/88 px-2.5 py-1 text-[10px] font-mono-tabular uppercase tracking-wider text-[#F5EFE2]">
                      {hiddenCafe.floatingTag}
                    </span>
                  </PlacePhoto>
                </div>

                <div className="md:col-span-5 flex flex-col justify-between p-5 sm:p-6">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[#C6B7E2]">
                      <span>{hiddenCafe.categoryLabel}</span>
                      <span>{hiddenCafe.coordinates}</span>
                    </div>
                    <h3 className="font-display text-2xl font-medium text-[#F5EFE2] group-hover:text-[#D8FF4B] transition-colors">
                      {hiddenCafe.title}
                    </h3>
                    <p className="text-xs text-[#C6B7E2]">{hiddenCafe.locality}</p>
                    <p className="pt-1 text-xs leading-relaxed text-[#F5EFE2]/85">
                      {hiddenCafe.atmosphereNote}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#F5EFE2]/12 pt-3 text-xs font-semibold text-[#D8FF4B]">
                    <span>Step Inside Café</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </div>
                </div>
              </div>
            </motion.article>

            {/* Staggered Bookstore Card */}
            <motion.article
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="group relative rounded-xl border border-[#F5EFE2]/14 bg-[#143025] overflow-hidden"
            >
              <div
                role="button"
                tabIndex={0}
                onClick={() => handleOpen(bookstore)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpen(bookstore);
                  }
                }}
                className="flex h-full w-full cursor-pointer flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8FF4B]"
              >
                <div className="relative w-full bg-[#0A1A14]">
                  <PlacePhoto
                    placeKey={bookstore.targetId}
                    name={bookstore.lookupName}
                    city={bookstore.city}
                    address={bookstore.address}
                    coordinates={bookstore.rawCoords}
                    googlePlaceId={bookstore.googlePlaceId}
                    categoryHint={bookstore.categoryLabel}
                    alt={bookstore.alt}
                    variant="preview"
                    className="aspect-[4/3] w-full"
                    imgClassName="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                  >
                    <span className="pointer-events-none absolute left-3 bottom-3 z-20 rounded-md bg-[#0E231B]/88 px-2.5 py-1 text-[10px] font-mono-tabular uppercase tracking-wider text-[#C6B7E2]">
                      {bookstore.floatingTag}
                    </span>
                  </PlacePhoto>
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#C6B7E2]">
                      {bookstore.categoryLabel} · {bookstore.locality}
                    </p>
                    <h3 className="font-display text-xl font-medium text-[#F5EFE2] group-hover:text-[#D8FF4B] transition-colors">
                      {bookstore.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#F5EFE2]/80">
                      {bookstore.atmosphereNote}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-xs font-medium text-[#D8FF4B]">
                    <span className="font-mono-tabular text-[11px] text-[#C6B7E2]">
                      {bookstore.coordinates}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold">
                      Inspect <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </div>
            </motion.article>

            {/* Staggered Offset Pair: Art Space + Unusual Place */}
            <div className="flex flex-col gap-6 sm:translate-y-4">
              <motion.article
                initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="group relative rounded-xl border border-[#F5EFE2]/14 bg-[#143025] overflow-hidden"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => handleOpen(artSpace)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOpen(artSpace);
                    }
                  }}
                  className="flex w-full cursor-pointer flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8FF4B]"
                >
                  <div className="w-full bg-[#0A1A14]">
                    <PlacePhoto
                      placeKey={artSpace.targetId}
                      name={artSpace.lookupName}
                      city={artSpace.city}
                      address={artSpace.address}
                      coordinates={artSpace.rawCoords}
                      wikiTitle={artSpace.wikiTitle}
                      categoryHint={artSpace.categoryLabel}
                      showAttribution={false}
                      alt={artSpace.alt}
                      variant="preview"
                      className="h-32 w-full"
                      imgClassName="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <p className="text-[10px] font-mono-tabular uppercase tracking-wider text-[#D8FF4B]">
                        {artSpace.categoryLabel}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-medium text-[#F5EFE2] group-hover:text-[#D8FF4B] transition-colors">
                        {artSpace.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#C6B7E2] line-clamp-2">
                        {artSpace.atmosphereNote}
                      </p>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[#F5EFE2]">
                      Open Space Dossier
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </motion.article>

              <motion.article
                initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.6, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="group relative rounded-xl border border-[#F5EFE2]/14 bg-[#1B3D30] overflow-hidden"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => handleOpen(unusualPlace)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOpen(unusualPlace);
                    }
                  }}
                  className="flex w-full cursor-pointer flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8FF4B]"
                >
                  <div className="w-full bg-[#0A1A14]">
                    <PlacePhoto
                      placeKey={unusualPlace.targetId}
                      name={unusualPlace.lookupName}
                      city={unusualPlace.city}
                      address={unusualPlace.address}
                      coordinates={unusualPlace.rawCoords}
                      googlePlaceId={unusualPlace.googlePlaceId}
                      categoryHint={unusualPlace.categoryLabel}
                      showAttribution={false}
                      alt={unusualPlace.alt}
                      variant="preview"
                      className="h-32 w-full"
                      imgClassName="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <p className="text-[10px] font-mono-tabular uppercase tracking-wider text-[#C6B7E2]">
                        {unusualPlace.categoryLabel}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-medium text-[#F5EFE2] group-hover:text-[#D8FF4B] transition-colors">
                        {unusualPlace.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#F5EFE2]/80 line-clamp-2">
                        {unusualPlace.atmosphereNote}
                      </p>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[#D8FF4B]">
                      Inspect Late-Hour Window
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </motion.article>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
