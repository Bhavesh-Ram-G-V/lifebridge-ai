import type { OutputLanguage, RecommendedResourceRef } from '../types/emergency';

export interface VerifiedResource {
  id: '112' | '108' | '101' | '1070' | '1098' | '181' | '1073' | '1967';
  dialNumber: string;
  displayNumber: string;
  alternateNumber?: string;
  nameEn: string;
  nameHi: string;
  categoryEn: string;
  categoryHi: string;
  coverageEn: string;
  coverageHi: string;
  availabilityEn: string;
  availabilityHi: string;
}

export const VERIFIED_RESOURCES: readonly VerifiedResource[] = [
  {
    id: '112',
    dialNumber: '112',
    displayNumber: '112',
    nameEn: 'National Emergency Response Support System (ERSS)',
    nameHi: 'राष्ट्रीय आपातकालीन सहायता प्रणाली (ERSS)',
    categoryEn: 'Police, Fire & Multi-Agency Rescue',
    categoryHi: 'पुलिस, अग्निशमन एवं संयुक्त बचाव',
    coverageEn: 'All-India unified emergency dispatch for life-threatening crises.',
    coverageHi: 'जानलेवा आपात स्थितियों के लिए अखिल भारतीय एकीकृत आपातकालीन सहायता।',
    availabilityEn: '24/7 Toll-Free',
    availabilityHi: '24/7 निःशुल्क',
  },
  {
    id: '108',
    dialNumber: '108',
    displayNumber: '108',
    nameEn: 'Emergency Medical & Ambulance Services',
    nameHi: 'आपातकालीन चिकित्सा एवं एम्बुलेंस सेवा',
    categoryEn: 'Medical & Trauma Ambulance',
    categoryHi: 'चिकित्सा एवं ट्रॉमा एम्बुलेंस',
    coverageEn: 'Free emergency ambulance dispatch and critical pre-hospital stabilization.',
    coverageHi: 'निःशुल्क आपातकालीन एम्बुलेंस और प्राथमिक जीवन रक्षक सहायता।',
    availabilityEn: '24/7 Toll-Free',
    availabilityHi: '24/7 निःशुल्क',
  },
  {
    id: '101',
    dialNumber: '101',
    displayNumber: '101',
    nameEn: 'Fire & Rescue Services',
    nameHi: 'अग्निशमन एवं बचाव सेवा',
    categoryEn: 'Fire, Structural & Water Rescue',
    categoryHi: 'आग, भवन एवं जल बचाव',
    coverageEn: 'Fire suppression, trapped-person extrication, and rescue response.',
    coverageHi: 'आग बुझाने, फंसे हुए लोगों को निकालने और बचाव कार्य के लिए।',
    availabilityEn: '24/7 Toll-Free',
    availabilityHi: '24/7 निःशुल्क',
  },
  {
    id: '1070',
    dialNumber: '1070',
    displayNumber: '1070 / 1078',
    alternateNumber: '1078',
    nameEn: 'NDMA / SDMA Disaster Management & NDRF Flood Relief',
    nameHi: 'एनडीएमए / एसडीएमए आपदा प्रबंधन एवं बाढ़ राहत',
    categoryEn: 'Floods, Cyclones & Mass Evacuations',
    categoryHi: 'बाढ़, चक्रवात एवं आपदा निकासी',
    coverageEn: 'State/National Disaster Control Room and NDRF flood boat rescue coordination.',
    coverageHi: 'राज्य/राष्ट्रीय आपदा नियंत्रण कक्ष एवं एनडीआरएफ बाढ़ राहत समन्वय।',
    availabilityEn: '24/7 Disaster Desk',
    availabilityHi: '24/7 आपदा नियंत्रण कक्ष',
  },
  {
    id: '1098',
    dialNumber: '1098',
    displayNumber: '1098',
    nameEn: 'CHILDLINE India',
    nameHi: 'चाइल्डलाइन इंडिया (1098)',
    categoryEn: 'Children in Distress / Missing Children',
    categoryHi: 'संकट में बच्चे / लापता बच्चे',
    coverageEn: 'Dedicated emergency protection and rescue coordination for minors.',
    coverageHi: 'संकटग्रस्त या लापता बच्चों की सुरक्षा और तत्काल सहायता हेतु समर्पित सेवा।',
    availabilityEn: '24/7 Toll-Free',
    availabilityHi: '24/7 निःशुल्क',
  },
  {
    id: '181',
    dialNumber: '181',
    displayNumber: '181',
    nameEn: 'Women Helpline & Public Safety',
    nameHi: 'महिला हेल्पलाइन एवं जन सुरक्षा',
    categoryEn: 'Women Safety & Crisis Intervention',
    categoryHi: 'महिला सुरक्षा एवं संकट सहायता',
    coverageEn: 'Immediate police-linked safety support and shelter referral.',
    coverageHi: 'तत्काल सुरक्षा सहायता और सुरक्षित आश्रय समन्वय।',
    availabilityEn: '24/7 Toll-Free',
    availabilityHi: '24/7 निःशुल्क',
  },
  {
    id: '1073',
    dialNumber: '1073',
    displayNumber: '1073',
    nameEn: 'Road Accident Emergency Service (National Highways)',
    nameHi: 'राष्ट्रीय राजमार्ग सड़क दुर्घटना आपात सेवा',
    categoryEn: 'Highway Trauma & Traffic Clearance',
    categoryHi: 'राजमार्ग दुर्घटना एवं यातायात बचाव',
    coverageEn: 'NHAI highway patrol, trauma ambulance, and crane/clearance dispatch.',
    coverageHi: 'राजमार्ग गश्ती दल, एम्बुलेंस और दुर्घटना स्थल सहायता।',
    availabilityEn: '24/7 Highway Desk',
    availabilityHi: '24/7 राजमार्ग सेवा',
  },
  {
    id: '1967',
    dialNumber: '1967',
    displayNumber: '1967 / 14443',
    alternateNumber: '14443',
    nameEn: 'Food Supply & Essential Relief Helpline',
    nameHi: 'खाद्य आपूर्ति एवं आवश्यक राहत हेल्पलाइन',
    categoryEn: 'Ration, Drinking Water & Essential Aid',
    categoryHi: 'राशन, पेयजल एवं आवश्यक राहत',
    coverageEn: 'Public distribution and emergency food/water relief escalation.',
    coverageHi: 'आपातकालीन खाद्य सामग्री, राशन और पेयजल राहत सहायता।',
    availabilityEn: 'National Relief Line',
    availabilityHi: 'राष्ट्रीय राहत लाइन',
  },
] as const;

export const VERIFIED_RESOURCE_IDS = VERIFIED_RESOURCES.map((r) => r.id);

const RESOURCE_MAP = new Map<string, VerifiedResource>(
  VERIFIED_RESOURCES.map((resource) => [resource.id, resource])
);

/**
 * Type guard checking whether a helpline ID exists in India's verified directory.
 */
export function isVerifiedResourceId(id: string): id is VerifiedResource['id'] {
  return RESOURCE_MAP.has(id.trim());
}

/**
 * Looks up a verified Indian national emergency resource by ID.
 */
export function getVerifiedResourceById(id: string): VerifiedResource | undefined {
  return RESOURCE_MAP.get(id.trim());
}

/**
 * Filters candidate resource references strictly against the verified directory,
 * dropping any unverified or fabricated IDs and defaulting to 112 if none remain.
 */
export function enforceVerifiedResources(
  candidates: RecommendedResourceRef[],
  fallbackReason?: string
): RecommendedResourceRef[] {
  const seen = new Set<string>();
  const verified: RecommendedResourceRef[] = [];

  for (const item of candidates) {
    if (!item || typeof item.id !== 'string') {
      continue;
    }
    const normalizedId = item.id.trim();
    if (!RESOURCE_MAP.has(normalizedId) || seen.has(normalizedId)) {
      continue;
    }
    seen.add(normalizedId);
    verified.push({
      id: normalizedId,
      reason:
        typeof item.reason === 'string' && item.reason.trim().length > 0
          ? item.reason.trim()
          : fallbackReason ?? 'Matched verified national emergency helpline.',
    });
  }

  if (verified.length === 0) {
    verified.push({
      id: '112',
      reason: fallbackReason ?? 'Unified national emergency dispatch for immediate response.',
    });
  }

  return verified;
}

/**
 * Returns the localized display name for a verified emergency service.
 */
export function getResourceDisplayName(
  resource: VerifiedResource,
  lang: OutputLanguage
): string {
  return lang === 'hi' ? resource.nameHi : resource.nameEn;
}
