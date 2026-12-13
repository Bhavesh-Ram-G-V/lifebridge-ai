import { enforceVerifiedResources } from '../data/verifiedResources';
import type {
  EmergencyAnalysisPayload,
  OutputLanguage,
  PresetId,
} from '../types/emergency';

export interface DemoPresetDefinition {
  id: PresetId;
  labelEn: string;
  labelHi: string;
  tagEn: string;
  tagHi: string;
  text: string;
  includesCanvasFloodImage: boolean;
}

export const DEMO_PRESETS: readonly DemoPresetDefinition[] = [
  {
    id: 'flood-school',
    labelEn: 'Flooded School Street',
    labelHi: 'स्कूल के पास बाढ़',
    tagEn: 'Text + Scene Photo',
    tagHi: 'टेक्स्ट + दृश्य फोटो',
    text: 'Children are stuck near the school, roads are blocked and water levels are rising.',
    includesCanvasFloodImage: true,
  },
  {
    id: 'hindi-accident',
    labelEn: 'Highway Collision (Hindi)',
    labelHi: 'राजमार्ग सड़क दुर्घटना',
    tagEn: 'Hindi Report',
    tagHi: 'हिन्दी रिपोर्ट',
    text: 'हाईवे पर दो गाड़ियों की टक्कर हो गई है, दो लोग घायल हैं और ट्रैफिक पूरी तरह रुका हुआ है।',
    includesCanvasFloodImage: false,
  },
  {
    id: 'medical-food',
    labelEn: 'Medical & Food Shortage',
    labelHi: 'चिकित्सा एवं भोजन संकट',
    tagEn: 'Insulin + Water',
    tagHi: 'दवा एवं पेयजल',
    text: 'Elderly diabetic resident trapped on 3rd floor without insulin or clean drinking water after prolonged power outage.',
    includesCanvasFloodImage: false,
  },
] as const;

export function runSimulatedTriage(
  presetId: PresetId,
  lang: OutputLanguage,
  hasAttachedImage: boolean
): EmergencyAnalysisPayload {
  if (presetId === 'flood-school') {
    const englishReport = [
      'LIFEBridge AI INCIDENT REPORT [FLOOD / WATERLOGGING]',
      'Urgency: CRITICAL',
      'Situation: Children reported stranded near school gate with rising floodwater and blocked access roads (~2.5 ft standing water visible in scene image).',
      'Immediate Risks: Rising water depth, submerged vehicle/road hazards, nearby electrical pole risk, vulnerable minors.',
      'Verified Helplines to Contact: 112 (ERSS Rescue), 1070 / 1078 (NDMA/NDRF Flood Relief), 1098 (CHILDLINE India).',
      'Info Needed: Exact school name & area/pin code, number of children & staff, and whether safe upper floor access is available.',
    ].join('\n');

    const hindiReport = [
      'LIFEBridge AI आपातकालीन रिपोर्ट [बाढ़ / जलभराव]',
      'गंभीरता: अत्यंत गंभीर (CRITICAL)',
      'स्थिति: स्कूल के पास बच्चे फंसे हुए हैं, सड़कें अवरुद्ध हैं और जल स्तर तेजी से बढ़ रहा है।',
      'मुख्य खतरे: बढ़ता जलभराव, डूबे हुए सड़क अवरोध, बिजली के खंभे से करंट का खतरा और बच्चों की सुरक्षा।',
      'सत्यापित हेल्पलाइन: 112 (आपात सेवा), 1070 / 1078 (आपदा/NDRF राहत), 1098 (चाइल्डलाइन इंडिया)।',
      'आवश्यक विवरण: स्कूल का सटीक नाम व पता, फंसे बच्चों की संख्या, और ऊपरी मंजिल की उपलब्धता।',
    ].join('\n');

    return {
      incidentTitle:
        lang === 'hi'
          ? 'स्कूल के पास बढ़ते जलभराव में फंसे बच्चे'
          : 'Children Stranded Near Flooded School Road',
      category: 'Flood / Waterlogging',
      urgencyLevel: 'CRITICAL',
      confidenceNote:
        lang === 'hi'
          ? `यह आकलन केवल रिपोर्ट के पाठ${hasAttachedImage ? ' और संलग्न दृश्य छवि' : ''} पर आधारित है। स्कूल का सटीक पता, बच्चों की संख्या और बिजली आपूर्ति की स्थिति की पुष्टि अभी शेष है।`
          : `Grounded strictly in the submitted report${hasAttachedImage ? ' and attached street flood visual' : ''}. Exact school address, headcount of children, and live power-line status remain unconfirmed.`,
      situationSummary:
        lang === 'hi'
          ? 'स्कूल के बाहर सड़क पर भारी जलभराव के कारण मार्ग अवरुद्ध हो गया है और पानी का स्तर बढ़ रहा है। आसपास बिजली के खंभे और आंशिक रूप से डूबा स्कूल वाहन जोखिम को और बढ़ा रहे हैं।'
          : 'Rising floodwater has blocked road access around the school perimeter, stranding children on-site. Visible submerged obstacles and nearby utility poles elevate electrocution and entrapment risks.',
      detectedRisks: [
        {
          risk:
            lang === 'hi'
              ? 'तेजी से बढ़ता बाढ़ का पानी और अवरुद्ध निकासी मार्ग'
              : 'Rapidly rising floodwater blocking safe road evacuation',
          severity: 'HIGH',
        },
        {
          risk:
            lang === 'hi'
              ? 'सड़क के पास बिजली के खंभे से करंट लगने का खतरा'
              : 'Potential electrocution hazard near flooded utility poles',
          severity: 'HIGH',
        },
        {
          risk:
            lang === 'hi'
              ? 'पानी में डूबे गड्ढे, खुले नाले या अवरोध दिखाई न देना'
              : 'Submerged open drains, cones, and road debris obscured by murky water',
          severity: 'MEDIUM',
        },
      ],
      actionPlan: [
        {
          stepNumber: 1,
          title:
            lang === 'hi'
              ? 'बच्चों को तुरंत ऊपरी मंजिल पर सुरक्षित करें'
              : 'Move Children to Elevated Indoor Floor',
          instruction:
            lang === 'hi'
              ? 'सभी बच्चों और स्टाफ को भूतल से ऊपर किसी मजबूत कक्ष में ले जाएं और बाढ़ के पानी में पैदल न निकलें।'
              : 'Relocate all children and staff to an upper floor or high dry structure; do not attempt to walk or drive through rising water.',
          timeframe: 'Immediate (0-5 min)',
        },
        {
          stepNumber: 2,
          title:
            lang === 'hi'
              ? '112 और 1070 / 1078 पर बचाव सूचना दें'
              : 'Call 112 and 1070 / 1078 Flood Rescue',
          instruction:
            lang === 'hi'
              ? '112 (राष्ट्रीय आपात) और 1070 (आपदा प्रबंधन) को स्कूल का नाम, बच्चों की संख्या और जल स्तर बताएं।'
              : 'Dial 112 and 1070/1078 to report stranded minors, water depth, and nearest accessible road landmark.',
          timeframe: 'Immediate (0-5 min)',
        },
        {
          stepNumber: 3,
          title:
            lang === 'hi'
              ? 'मुख्य बिजली स्विच और खंभों से दूरी रखें'
              : 'Isolate Power & Keep Clear of Poles',
          instruction:
            lang === 'hi'
              ? 'यदि सुरक्षित हो तो इमारत का मुख्य बिजली ब्रेकर बंद करें और सभी को गीली दीवारों व बाहर के खंभों से दूर रखें।'
              : 'If dry and safe, switch off ground-floor main breakers and keep everyone away from exterior poles or downed wires.',
          timeframe: 'Immediate (0-5 min)',
        },
        {
          stepNumber: 4,
          title:
            lang === 'hi'
              ? '1098 चाइल्डलाइन और अभिभावकों को समन्वित करें'
              : 'Coordinate Child Safety via 1098',
          instruction:
            lang === 'hi'
              ? 'उपस्थित बच्चों की सूची तैयार रखें और 1098 या स्थानीय प्रशासन के माध्यम से सुरक्षित निकासी की सूचना साझा करें।'
              : 'Maintain a verified student roll call and coordinate safe pickup/evacuation through 1098 CHILDLINE and school authorities.',
          timeframe: 'Short-Term (5-30 min)',
        },
        {
          stepNumber: 5,
          title:
            lang === 'hi'
              ? 'पीने के साफ पानी और प्राथमिक चिकित्सा की तैयारी रखें'
              : 'Secure Drinking Water & First-Aid Kit',
          instruction:
            lang === 'hi'
              ? 'बचाव दल के आने तक सूखे कपड़े, टॉर्च, फोन बैटरी बचाएं और केवल सीलबंद/उबला पानी उपयोग करें।'
              : 'Conserve phone battery, gather dry blankets and first-aid supplies, and use only sealed drinking water until rescue arrives.',
          timeframe: 'Follow-Up',
        },
      ],
      recommendedResourceIds: enforceVerifiedResources([
        {
          id: '112',
          reason:
            lang === 'hi'
              ? 'तत्काल पुलिस और बहु-एजेंसी बचाव दल भेजने के लिए।'
              : 'Primary emergency dispatch for police and multi-agency rescue.',
        },
        {
          id: '1070',
          reason:
            lang === 'hi'
              ? 'बाढ़ राहत नाव और एनडीआरएफ आपदा समन्वय के लिए।'
              : 'State/National Disaster Control Room for flood rescue boats.',
        },
        {
          id: '1098',
          reason:
            lang === 'hi'
              ? 'फंसे हुए बच्चों की सुरक्षा और अभिभावक समन्वय के लिए।'
              : 'Dedicated child protection and distress coordination.',
        },
      ]),
      shareableReportEnglish: englishReport,
      shareableReportHindi: hindiReport,
      missingCriticalInfo:
        lang === 'hi'
          ? [
              'स्कूल का सटीक नाम, क्षेत्र और पिन कोड',
              'फंसे हुए बच्चों और वयस्कों की सटीक संख्या',
              'क्या भवन की दूसरी मंजिल या छत पर सुरक्षित स्थान उपलब्ध है',
            ]
          : [
              'Exact school name, locality, and nearest dry cross-road',
              'Confirmed headcount of children and supervising adults',
              'Whether safe upper-floor shelter and drinking water are available',
            ],
    };
  }

  if (presetId === 'hindi-accident') {
    const englishReport = [
      'LIFEBridge AI INCIDENT REPORT [ROAD ACCIDENT]',
      'Urgency: CRITICAL',
      'Situation: Two-vehicle highway collision reported with two injured persons and complete traffic blockage.',
      'Immediate Risks: Life-threatening trauma/bleeding, secondary highway collision risk, blocked ambulance corridor.',
      'Verified Helplines to Contact: 108 (Ambulance), 1073 (National Highway Accident Service), 112 (Police/ERSS).',
      'Info Needed: Exact highway number/km milestone, nature of injuries (conscious/bleeding), and any fuel leak or fire hazard.',
    ].join('\n');

    const hindiReport = [
      'LIFEBridge AI आपातकालीन रिपोर्ट [सड़क दुर्घटना]',
      'गंभीरता: अत्यंत गंभीर (CRITICAL)',
      'स्थिति: हाईवे पर दो वाहनों की टक्कर में दो लोग घायल हैं और यातायात पूरी तरह अवरुद्ध है।',
      'मुख्य खतरे: गंभीर चोट/रक्तस्राव, पीछे से अन्य वाहनों की टक्कर का खतरा और एम्बुलेंस मार्ग अवरुद्ध होना।',
      'सत्यापित हेल्पलाइन: 108 (एम्बुलेंस), 1073 (राजमार्ग दुर्घटना सेवा), 112 (पुलिस/आपात सेवा)।',
      'आवश्यक विवरण: सटीक हाईवे नंबर/किलोमीटर माइलस्टोन, घायलों की स्थिति और ईंधन रिसाव की जानकारी।',
    ].join('\n');

    return {
      incidentTitle:
        lang === 'hi'
          ? 'हाईवे पर दो वाहनों की टक्कर — दो घायल'
          : 'Two-Vehicle Highway Collision With Two Injured',
      category: 'Road Accident',
      urgencyLevel: 'CRITICAL',
      confidenceNote:
        lang === 'hi'
          ? 'विश्लेषण केवल प्राप्त पाठ संदेश पर आधारित है। घायलों की चेतना, रक्तस्राव की स्थिति और सटीक किलोमीटर माइलस्टोन की पुष्टि आवश्यक है।'
          : 'Grounded strictly in the Hindi text report. Exact highway milestone, consciousness/bleeding status of the two injured individuals, and vehicle entrapment remain unconfirmed.',
      situationSummary:
        lang === 'hi'
          ? 'हाईवे पर दो गाड़ियों की आमने-सामने या तेज टक्कर से दो व्यक्ति घायल हुए हैं और पूरा यातायात रुक गया है। तत्काल ट्रॉमा एम्बुलेंस और हाईवे ट्रैफिक नियंत्रण की आवश्यकता है।'
          : 'A two-vehicle collision on a highway has injured two individuals and brought traffic to a complete standstill, requiring immediate trauma ambulance dispatch and roadside hazard containment.',
      detectedRisks: [
        {
          risk:
            lang === 'hi'
              ? 'दोनों घायलों को समय पर चिकित्सा न मिलने से गंभीर ट्रॉमा जोखिम'
              : 'Delayed trauma stabilization for two injured occupants',
          severity: 'HIGH',
        },
        {
          risk:
            lang === 'hi'
              ? 'रुके हुए हाईवे ट्रैफिक में पीछे से दूसरी टक्कर या ईंधन रिसाव का खतरा'
              : 'Secondary highway pile-up risk and potential fuel spill/ignition',
          severity: 'HIGH',
        },
        {
          risk:
            lang === 'hi'
              ? 'जाम के कारण एम्बुलेंस के घटनास्थल तक पहुंचने में देरी'
              : 'Traffic gridlock delaying emergency vehicle access',
          severity: 'MEDIUM',
        },
      ],
      actionPlan: [
        {
          stepNumber: 1,
          title:
            lang === 'hi'
              ? '108 एम्बुलेंस और 1073 हाईवे सेवा पर कॉल करें'
              : 'Call 108 Ambulance & 1073 Highway Patrol',
          instruction:
            lang === 'hi'
              ? 'तुरंत 108 और 1073 (या 112) पर कॉल कर के हाईवे का नाम, नजदीकी टोल/माइलस्टोन और दो घायलों की जानकारी दें।'
              : 'Call 108 and 1073 (or 112) immediately with the highway route, nearest toll plaza/km marker, and injury count.',
          timeframe: 'Immediate (0-5 min)',
        },
        {
          stepNumber: 2,
          title:
            lang === 'hi'
              ? 'दुर्घटना क्षेत्र सुरक्षित करें और हैज़र्ड लाइट जलाएं'
              : 'Secure Crash Zone With Hazard Warnings',
          instruction:
            lang === 'hi'
              ? 'अन्य वाहनों की हैज़र्ड लाइट ऑन करें, रिफ्लेक्टिव ट्रायंगल रखें और धुएं या ईंधन रिसाव से दूर सुरक्षित दूरी बनाएं।'
              : 'Activate hazard lights on nearby stopped vehicles, place warning triangles well upstream, and watch for fuel leaks or smoke.',
          timeframe: 'Immediate (0-5 min)',
        },
        {
          stepNumber: 3,
          title:
            lang === 'hi'
              ? 'गंभीर चोट होने पर घायलों को बिना विशेषज्ञ न हिलाएं'
              : 'Avoid Moving Injured Unless Immediate Fire Risk',
          instruction:
            lang === 'hi'
              ? 'यदि आग या विस्फोट का खतरा न हो तो गर्दन/रीढ़ की चोट से बचाने के लिए घायलों को न हिलाएं; साफ कपड़े से रक्तस्राव पर हल्का दबाव डालें।'
              : 'Unless fire threatens, keep injured persons still to protect spine/neck; apply clean direct pressure to active bleeding.',
          timeframe: 'Immediate (0-5 min)',
        },
        {
          stepNumber: 4,
          title:
            lang === 'hi'
              ? 'एम्बुलेंस के लिए एक लेन खाली रखने में मदद करें'
              : 'Clear Emergency Corridor Lane',
          instruction:
            lang === 'hi'
              ? 'अन्य चालकों से बाईं या दाईं ओर एक आपातकालीन लेन खाली रखने का अनुरोध करें ताकि 108 वाहन सीधे पहुंच सके।'
              : 'Coordinate with bystanders to keep one shoulder/lane clear for incoming ambulance and highway crane arrival.',
          timeframe: 'Short-Term (5-30 min)',
        },
        {
          stepNumber: 5,
          title:
            lang === 'hi'
              ? 'प्रथम उत्तरदाताओं को घटना का समय और विवरण सौंपें'
              : 'Brief Responders & Document Vehicle Details',
          instruction:
            lang === 'hi'
              ? 'पुलिस/एम्बुलेंस पहुंचने पर घायलों की चेतना की स्थिति और दुर्घटना का समय साझा करें।'
              : 'Share collision time, observed symptoms, and any emergency contact details found with arriving paramedics and police.',
          timeframe: 'Follow-Up',
        },
      ],
      recommendedResourceIds: enforceVerifiedResources([
        {
          id: '108',
          reason:
            lang === 'hi'
              ? 'दोनों घायलों के लिए तत्काल ट्रॉमा एम्बुलेंस भेजने हेतु।'
              : 'Immediate trauma ambulance dispatch for the two injured persons.',
        },
        {
          id: '1073',
          reason:
            lang === 'hi'
              ? 'राष्ट्रीय राजमार्ग गश्ती दल, क्रेन और ट्रैफिक खोलने हेतु।'
              : 'National Highway patrol, clearance crane, and roadside rescue.',
        },
        {
          id: '112',
          reason:
            lang === 'hi'
              ? 'पुलिस सहायता और संयुक्त आपात समन्वय हेतु।'
              : 'Police dispatch and unified traffic/rescue coordination.',
        },
      ]),
      shareableReportEnglish: englishReport,
      shareableReportHindi: hindiReport,
      missingCriticalInfo:
        lang === 'hi'
          ? [
              'हाईवे संख्या, दिशा (किस शहर की ओर) और नजदीकी किलोमीटर माइलस्टोन/टोल',
              'क्या कोई व्यक्ति वाहन के अंदर फंसा है या अत्यधिक रक्तस्राव हो रहा है',
              'क्या किसी वाहन से ईंधन रिसाव या धुआं निकल रहा है',
            ]
          : [
              'Highway number, direction of travel, and nearest km milestone or toll plaza',
              'Whether either injured person is trapped, unconscious, or heavily bleeding',
              'Any sign of fuel leakage, smoke, or hazardous cargo',
            ],
    };
  }

  // medical-food preset
  const englishReport = [
    'LIFEBridge AI INCIDENT REPORT [MEDICAL EMERGENCY / ESSENTIAL SHORTAGE]',
    'Urgency: HIGH',
    'Situation: Elderly diabetic resident stranded on 3rd floor without insulin or clean drinking water during prolonged power outage.',
    'Immediate Risks: Hyperglycemia / diabetic ketoacidosis risk, dehydration in elderly resident, stair mobility barrier without elevator power.',
    'Verified Helplines to Contact: 108 (Emergency Medical/Ambulance), 112 (ERSS Assistance), 1967 / 14443 (Food & Water Relief).',
    'Info Needed: Exact building address & flat number, current blood sugar / consciousness state, and insulin type/dosage.',
  ].join('\n');

  const hindiReport = [
    'LIFEBridge AI आपातकालीन रिपोर्ट [चिकित्सा एवं आवश्यक संकट]',
    'गंभीरता: उच्च (HIGH)',
    'स्थिति: लंबे बिजली कट के बाद तीसरी मंजिल पर बुजुर्ग मधुमेह (डायबिटीज) रोगी बिना इंसुलिन और साफ पेयजल के फंसे हैं।',
    'मुख्य खतरे: शुगर स्तर बढ़ने/डीकेए का खतरा, बुजुर्ग में डिहाइड्रेशन और लिफ्ट बंद होने से उतरने में कठिनाई।',
    'सत्यापित हेल्पलाइन: 108 (एम्बुलेंस/चिकित्सा), 112 (आपात सहायता), 1967 / 14443 (राशन एवं पेयजल राहत)।',
    'आवश्यक विवरण: सटीक पता/फ्लैट नंबर, रोगी की वर्तमान चेतना स्थिति और आवश्यक इंसुलिन का नाम।',
  ].join('\n');

  return {
    incidentTitle:
      lang === 'hi'
        ? 'तीसरी मंजिल पर बुजुर्ग डायबिटीज रोगी — इंसुलिन व पेयजल संकट'
        : 'Elderly Diabetic Resident Without Insulin & Water',
    category: 'Medical Emergency',
    urgencyLevel: 'HIGH',
    confidenceNote:
      lang === 'hi'
        ? 'विश्लेषण रिपोर्ट के पाठ पर आधारित है। रोगी की वर्तमान चेतना, अंतिम इंसुलिन खुराक का समय और नजदीकी फार्मेसी/पड़ोसी सहायता की स्थिति अज्ञात है।'
        : 'Grounded strictly in the submitted text. Current blood glucose level, consciousness, time since last insulin dose, and caregiver presence remain unconfirmed.',
    situationSummary:
      lang === 'hi'
        ? 'बिजली न होने के कारण तीसरी मंजिल पर एक बुजुर्ग मधुमेह रोगी बिना इंसुलिन और स्वच्छ पेयजल के फंसे हुए हैं। समय पर दवा व जल न मिलने पर गंभीर मेटाबॉलिक और डिहाइड्रेशन संकट हो सकता है।'
        : 'An elderly diabetic resident on the 3rd floor lacks insulin and clean drinking water following a prolonged power outage. Restricted stair mobility and medication interruption pose escalating medical risks.',
    detectedRisks: [
      {
        risk:
          lang === 'hi'
            ? 'इंसुलिन न मिलने से रक्त शर्करा में खतरनाक वृद्धि'
            : 'Acute hyperglycemia or diabetic emergency from missed insulin',
        severity: 'HIGH',
      },
      {
        risk:
          lang === 'hi'
            ? 'स्वच्छ पेयजल की कमी से बुजुर्ग व्यक्ति में गंभीर निर्जलीकरण'
            : 'Dehydration and heat/electrolyte stress in an elderly individual',
        severity: 'HIGH',
      },
      {
        risk:
          lang === 'hi'
            ? 'बिजली कट के कारण लिफ्ट बंद होना और सीढ़ियों से नीचे आने में असमर्थता'
            : 'Stair-descent barrier due to non-functional elevator during power outage',
          severity: 'MEDIUM',
        },
      ],
      actionPlan: [
        {
          stepNumber: 1,
          title:
            lang === 'hi'
              ? 'रोगी की चेतना जांचें और आवश्यकता होने पर 108 पर कॉल करें'
              : 'Check Consciousness & Dial 108 Medical',
          instruction:
            lang === 'hi'
              ? 'रोगी से बात कर होश, चक्कर या उल्टी की जांच करें। किसी भी गंभीर लक्षण पर तुरंत 108 एम्बुलेंस बुलाएं।'
              : 'Verify responsiveness, breathing, nausea, or confusion; dial 108 immediately if any warning signs appear.',
          timeframe: 'Immediate (0-5 min)',
        },
        {
          stepNumber: 2,
          title:
            lang === 'hi'
              ? 'पड़ोसी या 112 के माध्यम से स्वच्छ पानी और प्राथमिक जांच पहुंचाएं'
              : 'Arrange Safe Water & Neighbor/112 Check',
          instruction:
            lang === 'hi'
              ? 'बिल्डिंग के अन्य निवासियों या 112 सहायता से तुरंत सीलबंद पेयजल तीसरी मंजिल पर पहुंचाएं।'
              : 'Contact building neighbors, security, or 112 local responders to deliver sealed clean drinking water immediately.',
          timeframe: 'Immediate (0-5 min)',
        },
        {
          stepNumber: 3,
          title:
            lang === 'hi'
              ? 'मौजूदा इंसुलिन के तापमान और प्रिस्क्रिप्शन की जांच करें'
              : 'Verify Prescription & Cold-Chain Need',
          instruction:
            lang === 'hi'
              ? 'रोगी का प्रिस्क्रिप्शन, इंसुलिन का सटीक नाम/डोज़ नोट करें ताकि 108 या नजदीकी मेडिकल स्टोर से सही दवा मंगवाई जा सके।'
              : 'Locate the exact insulin prescription, brand/strength, and recent glucose log for paramedics or pharmacy delivery.',
          timeframe: 'Short-Term (5-30 min)',
        },
        {
          stepNumber: 4,
          title:
            lang === 'hi'
              ? '1967 / 14443 राहत लाइन से आवश्यक पेयजल/राशन सहायता मांगें'
              : 'Escalate Water/Essential Relief via 1967',
          instruction:
            lang === 'hi'
              ? 'यदि पूरे क्षेत्र में बिजली व पानी बाधित है तो 1967 / 14443 पर क्षेत्र और बुजुर्ग स्थिति की सूचना दर्ज कराएं।'
              : 'If neighborhood utilities remain down, log an urgent household water and essential supply request via 1967 / 14443.',
          timeframe: 'Follow-Up',
        },
      ],
      recommendedResourceIds: enforceVerifiedResources([
        {
          id: '108',
          reason:
            lang === 'hi'
              ? 'मधुमेह आपात स्थिति और वरिष्ठ नागरिक चिकित्सा सहायता के लिए।'
              : 'Emergency medical evaluation and ambulance transport if unstable.',
        },
        {
          id: '112',
          reason:
            lang === 'hi'
              ? 'तीसरी मंजिल से सुरक्षित पहुंच और स्थानीय राहत समन्वय के लिए।'
              : 'Local police/rescue welfare check and stair evacuation support.',
        },
        {
          id: '1967',
          reason:
            lang === 'hi'
              ? 'आपातकालीन पेयजल और आवश्यक खाद्य सामग्री सहायता के लिए।'
              : 'Essential drinking water and food relief coordination.',
        },
      ]),
      shareableReportEnglish: englishReport,
      shareableReportHindi: hindiReport,
      missingCriticalInfo:
        lang === 'hi'
          ? [
              'सटीक अपार्टमेंट/भवन का पता, मंजिल और फ्लैट नंबर',
              'रोगी की वर्तमान स्थिति (होश में हैं या नहीं, अंतिम शुगर रीडिंग)',
              'आवश्यक इंसुलिन का नाम और अंतिम खुराक का समय',
            ]
          : [
              'Exact building address, apartment/flat number, and access code',
              'Current consciousness, symptoms, and last blood glucose reading',
              'Exact insulin formulation needed and time of last dose',
            ],
    };
}
