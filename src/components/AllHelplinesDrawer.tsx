import { useId, useMemo, useState } from 'react';
import { PhoneCall, Search } from 'lucide-react';
import { VERIFIED_RESOURCES } from '../data/verifiedResources';
import { isSafeTelHref } from '../security/inputValidator';
import type { OutputLanguage } from '../types/emergency';

interface AllHelplinesDrawerProps {
  language: OutputLanguage;
}

/**
 * Lazy-loaded searchable directory of all verified Indian national emergency helplines.
 */
export function AllHelplinesDrawer({ language }: AllHelplinesDrawerProps) {
  const isHindi = language === 'hi';
  const searchInputId = useId();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDirectory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return VERIFIED_RESOURCES;
    return VERIFIED_RESOURCES.filter(
      (r) =>
        r.displayNumber.toLowerCase().includes(q) ||
        r.nameEn.toLowerCase().includes(q) ||
        r.nameHi.toLowerCase().includes(q) ||
        r.categoryEn.toLowerCase().includes(q) ||
        r.categoryHi.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <div className="mt-3 space-y-3">
      <div className="relative">
        <label htmlFor={searchInputId} className="sr-only">
          {isHindi ? 'सत्यापित हेल्पलाइन खोजें' : 'Search verified helplines'}
        </label>
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          id={searchInputId}
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={
            isHindi
              ? 'नंबर या सेवा खोजें (उदा. 108, बाढ़, बच्चे)...'
              : 'Search by number, flood, medical, child, highway...'
          }
          className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
        />
      </div>

      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
        {filteredDirectory.length === 0 ? (
          <p className="p-4 text-center text-xs text-slate-500">
            {isHindi
              ? 'कोई मेल खाती हेल्पलाइन नहीं मिली।'
              : 'No matching verified helplines found.'}
          </p>
        ) : (
          filteredDirectory.map((res) => {
            const safeDial = isSafeTelHref(res.dialNumber) ? res.dialNumber : '112';
            return (
              <div
                key={res.id}
                className="flex items-center justify-between gap-3 p-3 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-900">
                    <span className="mr-2 font-mono text-slate-900 tabular-nums">
                      {res.displayNumber}
                    </span>
                    {isHindi ? res.nameHi : res.nameEn}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {isHindi ? res.coverageHi : res.coverageEn}
                  </p>
                </div>
                <a
                  href={`tel:${safeDial}`}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs font-semibold text-slate-900 hover:bg-slate-100 whitespace-nowrap tabular-nums"
                >
                  <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{safeDial}</span>
                </a>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default AllHelplinesDrawer;
