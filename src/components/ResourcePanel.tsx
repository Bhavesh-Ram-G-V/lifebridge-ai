import { Suspense, lazy, useCallback, useId, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, PhoneCall, ShieldCheck } from 'lucide-react';
import {
  VERIFIED_RESOURCES,
  getVerifiedResourceById,
} from '../data/verifiedResources';
import { isSafeTelHref } from '../security/inputValidator';
import type { OutputLanguage, RecommendedResourceRef } from '../types/emergency';

const AllHelplinesDrawer = lazy(() => import('./AllHelplinesDrawer'));

interface ResourcePanelProps {
  recommendedResources: RecommendedResourceRef[];
  language: OutputLanguage;
}

/**
 * Displays verified Indian emergency helpline routing with one-tap tel: calling
 * and a lazy-loaded searchable directory of all national relief numbers.
 */
export function ResourcePanel({
  recommendedResources,
  language,
}: ResourcePanelProps) {
  const isHindi = language === 'hi';
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRegionId = useId();

  const toggleDrawer = useCallback(() => {
    setDrawerOpen((prev) => !prev);
  }, []);

  const matchedEntries = useMemo(() => {
    return recommendedResources
      .map((ref) => {
        const resource = getVerifiedResourceById(ref.id);
        if (!resource) return null;
        return { resource, reason: ref.reason };
      })
      .filter(
        (item): item is NonNullable<typeof item> => item !== null
      );
  }, [recommendedResources]);

  return (
    <section
      aria-labelledby="verified-resources-heading"
      className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <h2
              id="verified-resources-heading"
              className="font-display text-lg font-semibold text-slate-900"
            >
              {isHindi
                ? 'सत्यापित भारतीय आपातकालीन हेल्पलाइन'
                : 'Verified Emergency Resource Routing'}
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {isHindi
              ? 'केवल प्रमाणित राष्ट्रीय नंबर दिखाए गए हैं — कोई मनगढ़ंत संपर्क नहीं।'
              : 'Matched strictly against India’s verified national emergency directory (zero fabricated numbers).'}
          </p>
        </div>
      </div>

      {/* Recommended Verified Helplines */}
      <div className="mt-4 space-y-3">
        {matchedEntries.map(({ resource, reason }) => {
          const safeDial = isSafeTelHref(resource.dialNumber) ? resource.dialNumber : '112';
          const safeAltDial =
            resource.alternateNumber && isSafeTelHref(resource.alternateNumber)
              ? resource.alternateNumber
              : null;

          return (
            <div
              key={resource.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono text-base font-bold text-slate-900 tabular-nums">
                    {resource.displayNumber}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="font-semibold text-slate-900">
                    {isHindi ? resource.nameHi : resource.nameEn}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-700">{reason}</p>
                <p className="mt-1 text-[11px] text-slate-500">
                  {isHindi ? resource.categoryHi : resource.categoryEn} ·{' '}
                  {isHindi ? resource.availabilityHi : resource.availabilityEn}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={`tel:${safeDial}`}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap sm:flex-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                >
                  <PhoneCall className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {isHindi ? `कॉल करें ${safeDial}` : `Call Now (${safeDial})`}
                  </span>
                </a>
                {safeAltDial && (
                  <a
                    href={`tel:${safeAltDial}`}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-mono text-xs font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap tabular-nums"
                  >
                    {safeAltDial}
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Expandable & Searchable All Verified Helplines Drawer */}
      <div className="mt-4 border-t border-slate-100 pt-4">
        <button
          type="button"
          aria-expanded={drawerOpen}
          aria-controls={drawerRegionId}
          onClick={toggleDrawer}
          className="inline-flex min-h-[42px] w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-slate-900"
        >
          <span>
            {isHindi
              ? `सभी सत्यापित हेल्पलाइन देखें (${VERIFIED_RESOURCES.length})`
              : `All Verified Helplines (${VERIFIED_RESOURCES.length})`}
          </span>
          {drawerOpen ? (
            <ChevronUp className="h-4 w-4 text-slate-500" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-500" aria-hidden="true" />
          )}
        </button>

        {drawerOpen && (
          <div id={drawerRegionId}>
            <Suspense
              fallback={
                <p className="mt-3 rounded-xl border border-slate-100 bg-slate-50 p-3 text-center text-xs text-slate-500">
                  {isHindi ? 'निर्देशिका लोड हो रही है...' : 'Loading directory...'}
                </p>
              }
            >
              <AllHelplinesDrawer language={language} />
            </Suspense>
          </div>
        )}
      </div>
    </section>
  );
}
