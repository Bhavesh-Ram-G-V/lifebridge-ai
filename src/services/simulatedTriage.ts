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

function extractLocationHint(text: string): string | null {
  const match = text.match(
    /\b(?:in|at|near|around|from|on)\s+([A-Za-z\u0900-\u097F][A-Za-z0-9\u0900-\u097F\s,-]{1,32})/i
  );
  if (!match?.[1]) return null;
  const cleaned = match[1].trim().replace(/[.,;:!?]+$/, '');
  if (!cleaned) return null;
  return cleaned
    .split(/\s+/)
    .slice(0, 4)
    .map((word) =>
      /^[a-z]/.test(word) ? word.charAt(0).toUpperCase() + word.slice(1) : word
    )
    .join(' ');
}

export function runLocalContextualTriage(params: {
  text: string;
  lang: OutputLanguage;
  presetId?: PresetId;
  hasAttachedImage: boolean;
  hasAttachedAudio: boolean;
}): EmergencyAnalysisPayload {
  const { text, lang, presetId, hasAttachedImage, hasAttachedAudio } = params;

  if (presetId) {
    return runSimulatedTriage(presetId, lang, hasAttachedImage);
  }

  const trimmed = text.trim();
  const lower = trimmed.toLowerCase();
  const locationHint = extractLocationHint(trimmed);
  const locationSuffixEn = locationHint ? ` — ${locationHint}` : '';
  const locationSuffixHi = locationHint ? ` — ${locationHint}` : '';

  const mediaNoteEn =
    hasAttachedImage || hasAttachedAudio
      ? ` Attached ${[hasAttachedImage ? 'image' : '', hasAttachedAudio ? 'audio' : '']
          .filter(Boolean)
          .join(' and ')} noted; visual/audio parsing requires live Gemini connectivity.`
      : '';
  const mediaNoteHi =
    hasAttachedImage || hasAttachedAudio
      ? ' संलग्न फोटो/ऑडियो का विस्तृत एआई विश्लेषण लाइव Gemini कनेक्शन उपलब्ध होने पर होगा।'
      : '';

  // 1. Landslide / Mudslide / Cloudburst
  if (
    /landslide|mudslide|land\s*slide|hill\s*collapse|boulder|भूस्खलन|मलबा|पहाड़/.test(
      lower
    )
  ) {
    const englishReport = [
      `LIFEBridge AI INCIDENT REPORT [LANDSLIDE / DISASTER]`,
      `Urgency: CRITICAL`,
      `Reported Input: ${trimmed || 'Landslide emergency reported.'}`,
      `Immediate Risks: Secondary slope collapse, mud/debris flow, trapped persons, snapped power lines, blocked roads.`,
      `Verified Helplines: 112 (ERSS Rescue), 1070 / 1078 (NDMA/SDMA & NDRF Disaster Control), 108 (Ambulance).`,
      `Info Needed: Exact village/ward & landmark, number of trapped/missing persons, and nearest open access road.`,
    ].join('\n');

    const hindiReport = [
      `LIFEBridge AI आपातकालीन रिपोर्ट [भूस्खलन / आपदा]`,
      `गंभीरता: अत्यंत गंभीर (CRITICAL)`,
      `प्राप्त विवरण: ${trimmed || 'भूस्खलन की आपात स्थिति।'}`,
      `मुख्य खतरे: दोबारा भूस्खलन/मलबा गिरना, फंसे हुए लोग, टूटे बिजली के तार और अवरुद्ध मार्ग।`,
      `सत्यापित हेल्पलाइन: 112 (आपात सेवा), 1070 / 1078 (आपदा प्रबंधन / NDRF), 108 (एम्बुलेंस)।`,
      `आवश्यक जानकारी: सटीक गांव/वार्ड व लैंडमार्क, फंसे/लापता लोगों की संख्या और नजदीकी खुला मार्ग।`,
    ].join('\n');

    return {
      incidentTitle:
        lang === 'hi'
          ? `भूस्खलन आपात स्थिति${locationSuffixHi}`
          : `Landslide Emergency Alert${locationSuffixEn}`,
      category: 'Flood / Waterlogging',
      urgencyLevel: 'CRITICAL',
      confidenceNote:
        lang === 'hi'
          ? `ऑफ़लाइन ट्राइएज मोड: विश्लेषण केवल आपके पाठ विवरण पर आधारित है।${mediaNoteHi} प्रभावित क्षेत्र की सटीक सीमा, फंसे लोगों की संख्या और सड़क की स्थिति की पुष्टि आवश्यक है।`
          : `Offline Triage Engine: Grounded strictly in your text report.${mediaNoteEn} Exact affected radius, casualty/trapped count, and road accessibility remain unconfirmed.`,
      situationSummary:
        lang === 'hi'
          ? `रिपोर्ट के अनुसार${locationHint ? ` (${locationHint})` : ''} भूस्खलन की गंभीर स्थिति बनी हुई है। ढलान अस्थिर होने, मलबे और कटे हुए मार्गों के कारण तत्काल NDRF/आपदा बचाव समन्वय आवश्यक है।`
          : `Reported landslide incident${locationHint ? ` in ${locationHint}` : ''} poses immediate life-safety hazards from unstable terrain, mud/debris flow, and severed road access. Rapid disaster rescue coordination is required.`,
      detectedRisks: [
        {
          risk:
            lang === 'hi'
              ? 'द्वितीयक भूस्खलन, कीचड़ बहाव और अस्थिर ढलान गिरने का खतरा'
              : 'Secondary slope failure, mudflow, and falling debris',
          severity: 'HIGH',
        },
        {
          risk:
            lang === 'hi'
              ? 'मलबे या क्षतिग्रस्त ढांचों में लोगों के फंसे होने की आशंका'
              : 'Potential structural entrapment and delayed rescue access',
          severity: 'HIGH',
        },
        {
          risk:
            lang === 'hi'
              ? 'टूटे बिजली के तार और जलधाराओं का अचानक बढ़ना'
              : 'Downed power lines and sudden flash-runoff along slopes',
          severity: 'MEDIUM',
        },
      ],
      actionPlan: [
        {
          stepNumber: 1,
          title:
            lang === 'hi'
              ? 'अस्थिर ढलान व मलबे से दूर ठोस ऊंचे स्थान पर जाएं'
              : 'Evacuate Slopes to Firm High Ground',
          instruction:
            lang === 'hi'
              ? 'पहाड़ी ढलान, नालों और टूटी दीवारों से तुरंत दूर हटें; पास के सुरक्षित खुले व पक्के ऊंचे स्थान पर जाएं।'
              : 'Move away from steep slopes, drainage gullies, and cracked walls immediately to stable open high ground.',
          timeframe: 'Immediate (0-5 min)',
        },
        {
          stepNumber: 2,
          title:
            lang === 'hi'
              ? '112 और 1070 / 1078 पर आपदा बचाव सूचना दें'
              : 'Call 112 & 1070 / 1078 Disaster Control',
          instruction:
            lang === 'hi'
              ? 'सटीक स्थान, लैंडमार्क और संभावित फंसे व्यक्तियों की जानकारी देकर NDRF/राज्य आपदा दल को सूचित करें।'
              : 'Report exact locality, nearest landmark, and suspected trapped persons to trigger SDMA/NDRF rescue dispatch.',
          timeframe: 'Immediate (0-5 min)',
        },
        {
          stepNumber: 3,
          title:
            lang === 'hi'
              ? 'गिरे बिजली तारों और क्षतिग्रस्त इमारतों से दूरी रखें'
              : 'Avoid Downed Wires & Damaged Structures',
          instruction:
            lang === 'hi'
              ? 'मलबे में बिना सुरक्षा उपकरण प्रवेश न करें और यदि संभव हो तो मुख्य गैस/बिजली सप्लाई बंद करें।'
              : 'Do not re-enter unstable buildings or approach downed power lines; shut off domestic gas/power if safe.',
          timeframe: 'Immediate (0-5 min)',
        },
        {
          stepNumber: 4,
          title:
            lang === 'hi'
              ? 'घायलों के लिए 108 एम्बुलेंस व नजदीकी राहत शिविर समन्वित करें'
              : 'Coordinate 108 Medical & Relief Shelter',
          instruction:
            lang === 'hi'
              ? 'किसी भी घायल व्यक्ति के लिए 108 पर कॉल करें और सुरक्षित व्यक्तियों की गिनती कर के राहत केंद्र से जुड़ें।'
              : 'Request 108 ambulance staging at the nearest clear road point and account for neighbors/family members.',
          timeframe: 'Short-Term (5-30 min)',
        },
        {
          stepNumber: 5,
          title:
            lang === 'hi'
              ? 'फोन बैटरी बचाएं और आधिकारिक अलर्ट पर ध्यान दें'
              : 'Conserve Battery & Monitor Official Alerts',
          instruction:
            lang === 'hi'
              ? 'सटीक लोकेशन व रिपोर्ट साझा करने के बाद बैटरी बचाएं और केवल प्रशासनिक बचाव निर्देशों का पालन करें।'
              : 'Share your coordinates once with responders, switch phones to low-power mode, and follow local authority advisories.',
          timeframe: 'Follow-Up',
        },
      ],
      recommendedResourceIds: enforceVerifiedResources([
        {
          id: '112',
          reason:
            lang === 'hi'
              ? 'तत्काल पुलिस व बहु-एजेंसी बचाव प्रतिक्रिया के लिए।'
              : 'Immediate unified police and emergency rescue dispatch.',
        },
        {
          id: '1070',
          reason:
            lang === 'hi'
              ? 'भूस्खलन और आपदा प्रबंधन / एनडीआरएफ राहत समन्वय के लिए।'
              : 'National/State Disaster Control Room for landslide rescue & NDRF teams.',
        },
        {
          id: '108',
          reason:
            lang === 'hi'
              ? 'घायलों के लिए आपातकालीन एम्बुलेंस व ट्रॉमा सहायता।'
              : 'Emergency ambulance staging for injured survivors.',
        },
      ]),
      shareableReportEnglish: englishReport,
      shareableReportHindi: hindiReport,
      missingCriticalInfo:
        lang === 'hi'
          ? [
              'सटीक गांव, पंचायत/वार्ड, और नजदीकी मुख्य सड़क लैंडमार्क',
              'अनुमानित प्रभावित परिवार या फंसे/लापता लोगों की संख्या',
              'नजदीकी एम्बुलेंस या बचाव वाहन के पहुंचने का खुला मार्ग',
            ]
          : [
              'Exact village, ward, or GPS coordinates and nearest landmark',
              'Estimated number of trapped, missing, or injured individuals',
              'Nearest passable road junction for rescue vehicles and ambulances',
            ],
    };
  }

  // 2. Flood / Waterlogging / Cyclone
  if (
    /flood|waterlog|submerg|rain|drown|dam|river|cyclone|बाढ़|जलभराव|डूब|पानी/.test(
      lower
    )
  ) {
    const hasChild = /child|kid|school|student|बच्च|स्कूल/.test(lower);
    const resources = enforceVerifiedResources([
      {
        id: '112',
        reason:
          lang === 'hi'
            ? 'तत्काल बचाव व स्थानीय पुलिस सहायता के लिए।'
            : 'Immediate emergency rescue and local police coordination.',
      },
      {
        id: '1070',
        reason:
          lang === 'hi'
            ? 'बाढ़ नियंत्रण कक्ष व एनडीआरएफ नाव बचाव के लिए।'
            : 'Disaster management desk for flood evacuation and NDRF boats.',
      },
      ...(hasChild
        ? [
            {
              id: '1098',
              reason:
                lang === 'hi'
                  ? 'संकट में फंसे बच्चों की सुरक्षा समन्वय के लिए।'
                  : 'Dedicated protection and coordination for stranded children.',
            },
          ]
        : [
            {
              id: '108',
              reason:
                lang === 'hi'
                  ? 'हाइपोथर्मिया या चोट की स्थिति में एम्बुलेंस हेतु।'
                  : 'Emergency medical support if anyone is injured or hypothermic.',
            },
          ]),
    ]);

    return {
      incidentTitle:
        lang === 'hi'
          ? `बाढ़ एवं जलभराव संकट${locationSuffixHi}`
          : `Flood & Waterlogging Emergency${locationSuffixEn}`,
      category: 'Flood / Waterlogging',
      urgencyLevel: 'CRITICAL',
      confidenceNote:
        lang === 'hi'
          ? `ऑफ़लाइन ट्राइएज मोड: विश्लेषण आपके पाठ विवरण पर आधारित है।${mediaNoteHi} जल स्तर और सटीक स्थान की पुष्टि करें।`
          : `Offline Triage Engine: Grounded in your submitted report.${mediaNoteEn} Exact water depth and headcount remain unconfirmed.`,
      situationSummary:
        lang === 'hi'
          ? `प्राप्त सूचना के अनुसार${locationHint ? ` (${locationHint})` : ''} जलभराव/बाढ़ से आवागमन और सुरक्षा प्रभावित है। ऊंचे सुरक्षित स्थान पर रुकें और तुरंत बचाव सेवाओं को सटीक स्थान भेजें।`
          : `Reported flooding/waterlogging${locationHint ? ` in ${locationHint}` : ''} threatens safe evacuation and essential access. Stay above rising water and coordinate verified flood rescue.`,
      detectedRisks: [
        {
          risk:
            lang === 'hi'
              ? 'बढ़ता जल स्तर और तेज बहाव में फंसने का खतरा'
              : 'Rising water levels and strong currents obscuring hazards',
          severity: 'HIGH',
        },
        {
          risk:
            lang === 'hi'
              ? 'गीले उपकरणों या बिजली के खंभों से करंट का खतरा'
              : 'Electrocution hazard near submerged cables or poles',
          severity: 'HIGH',
        },
        {
          risk:
            lang === 'hi'
              ? 'दूषित पानी से संक्रमण व पेयजल की कमी'
              : 'Waterborne contamination and lack of safe drinking water',
          severity: 'MEDIUM',
        },
      ],
      actionPlan: [
        {
          stepNumber: 1,
          title:
            lang === 'hi'
              ? 'ऊंची व सूखी मंजिल पर जाएं'
              : 'Move to Elevated Dry Shelter',
          instruction:
            lang === 'hi'
              ? 'गहरे या बहते पानी में पैदल या वाहन से न निकलें; तुरंत पक्की ऊपरी मंजिल पर जाएं।'
              : 'Do not wade or drive through floodwater; move immediately to an upper floor or high dry ground.',
          timeframe: 'Immediate (0-5 min)',
        },
        {
          stepNumber: 2,
          title:
            lang === 'hi'
              ? '112 और 1070 / 1078 पर कॉल करें'
              : 'Call 112 & 1070 / 1078 Flood Control',
          instruction:
            lang === 'hi'
              ? 'सटीक पता, फंसे लोगों की संख्या और पानी की गहराई की जानकारी दें।'
              : 'Provide exact landmark, trapped headcount, and visible water level.',
          timeframe: 'Immediate (0-5 min)',
        },
        {
          stepNumber: 3,
          title:
            lang === 'hi'
              ? 'मुख्य बिजली सप्लाई बंद करें'
              : 'Isolate Ground-Floor Power',
          instruction:
            lang === 'hi'
              ? 'यदि सूखे और सुरक्षित स्थान पर हों तो मुख्य एमसीबी बंद करें और बिजली के खंभों से दूर रहें।'
              : 'If dry and safe, switch off main breakers and avoid contact with metal poles or wet wiring.',
          timeframe: 'Short-Term (5-30 min)',
        },
        {
          stepNumber: 4,
          title:
            lang === 'hi'
              ? 'सीलबंद पानी और टॉर्च पास रखें'
              : 'Secure Sealed Water & Battery Power',
          instruction:
            lang === 'hi'
              ? 'केवल स्वच्छ/उबला पानी पिएं और बचाव दल से संपर्क हेतु फोन बैटरी सुरक्षित रखें।'
              : 'Use only sealed/boiled water and enable low-power mode to stay reachable for responders.',
          timeframe: 'Follow-Up',
        },
      ],
      recommendedResourceIds: resources,
      shareableReportEnglish: `LIFEBridge AI INCIDENT REPORT [FLOOD / WATERLOGGING]\nUrgency: CRITICAL\nReported: ${trimmed}\nHelplines: ${resources.map((r) => r.id).join(', ')}\nInfo Needed: Exact landmark, water depth, and headcount.`,
      shareableReportHindi: `LIFEBridge AI आपातकालीन रिपोर्ट [बाढ़ / जलभराव]\nगंभीरता: अत्यंत गंभीर\nविवरण: ${trimmed}\nसत्यापित हेल्पलाइन: ${resources.map((r) => r.id).join(', ')}\nआवश्यक जानकारी: सटीक पता, जल स्तर और प्रभावित लोगों की संख्या।`,
      missingCriticalInfo:
        lang === 'hi'
          ? [
              'सटीक मोहल्ला/सड़क लैंडमार्क व पिन कोड',
              'फंसे हुए लोगों (बच्चों/बुजुर्गों सहित) की संख्या',
              'क्या ऊपरी मंजिल व पेयजल उपलब्ध है',
            ]
          : [
              'Exact locality, landmark, or GPS coordinates',
              'Number of stranded people including children or elderly',
              'Whether upper-floor shelter and drinking water are accessible',
            ],
    };
  }

  // 3. Fire / Gas Leak / Structural Collapse
  if (
    /fire|smoke|burn|flame|blast|explosion|gas\s*leak|cylinder|collapse|आग|धुआं|गैस|धमाका/.test(
      lower
    )
  ) {
    const resources = enforceVerifiedResources([
      {
        id: '101',
        reason:
          lang === 'hi'
            ? 'तत्काल अग्निशमन वाहन और बचाव दल के लिए।'
            : 'Immediate Fire & Rescue tender dispatch.',
      },
      {
        id: '112',
        reason:
          lang === 'hi'
            ? 'पुलिस घेराबंदी और संयुक्त आपात सहायता के लिए।'
            : 'Unified police perimeter and multi-agency emergency response.',
      },
      {
        id: '108',
        reason:
          lang === 'hi'
            ? 'धुएं या जलने से प्रभावित घायलों के उपचार हेतु।'
            : 'Ambulance support for smoke inhalation or burn injuries.',
      },
    ]);

    return {
      incidentTitle:
        lang === 'hi'
          ? `अग्नि / गैस सुरक्षा आपात स्थिति${locationSuffixHi}`
          : `Fire or Structural Safety Emergency${locationSuffixEn}`,
      category: 'Public Safety Threat',
      urgencyLevel: 'CRITICAL',
      confidenceNote:
        lang === 'hi'
          ? `ऑफ़लाइन ट्राइएज मोड: विश्लेषण आपके पाठ विवरण पर आधारित है।${mediaNoteHi} इमारत में फंसे लोगों और आग के फैलाव की पुष्टि करें।`
          : `Offline Triage Engine: Grounded in your text report.${mediaNoteEn} Occupant count, floor level, and fire spread remain unconfirmed.`,
      situationSummary:
        lang === 'hi'
          ? `रिपोर्ट में आग/धुएं या गैस जोखिम का संकेत है। तुरंत निकासी करें, लिफ्ट का उपयोग न करें और 101 व 112 पर सटीक पता दें।`
          : `Reported fire, smoke, or hazardous leak requires immediate evacuation away from enclosed spaces and rapid dispatch of Fire & Rescue (101).`,
      detectedRisks: [
        {
          risk:
            lang === 'hi'
              ? 'तेजी से धुआं फैलना और दम घुटने का खतरा'
              : 'Rapid smoke inhalation and toxic fume buildup',
          severity: 'HIGH',
        },
        {
          risk:
            lang === 'hi'
              ? 'गैस सिलेंडर या बिजली शॉर्ट-सर्किट से विस्फोट जोखिम'
              : 'Potential secondary ignition or pressurized cylinder hazard',
          severity: 'HIGH',
        },
      ],
      actionPlan: [
        {
          stepNumber: 1,
          title:
            lang === 'hi'
              ? 'तुरंत सीढ़ियों से बाहर खुले स्थान पर निकलें'
              : 'Evacuate Immediately via Stairs',
          instruction:
            lang === 'hi'
              ? 'लिफ्ट का उपयोग बिल्कुल न करें। धुआं होने पर नीचे झुककर बाहर निकलें।'
              : 'Never use elevators; stay low under smoke and exit to a clear assembly point.',
          timeframe: 'Immediate (0-5 min)',
        },
        {
          stepNumber: 2,
          title:
            lang === 'hi'
              ? '101 फायर सर्विस और 112 पर कॉल करें'
              : 'Dial 101 Fire & 112 Emergency',
          instruction:
            lang === 'hi'
              ? 'भवन का नाम, मंजिल और संभावित फंसे व्यक्तियों की संख्या बताएं।'
              : 'Give building name, floor number, access gate, and whether anyone is trapped.',
          timeframe: 'Immediate (0-5 min)',
        },
        {
          stepNumber: 3,
          title:
            lang === 'hi'
              ? 'आसपास के रास्ते और फायर गेट खाली रखें'
              : 'Keep Fire Access Lanes Clear',
          instruction:
            lang === 'hi'
              ? 'भीड़ और वाहनों को मुख्य प्रवेश द्वार से दूर रखें ताकि दमकल वाहन अंदर आ सके।'
              : 'Keep bystanders and parked vehicles clear of building gates for fire tenders.',
          timeframe: 'Short-Term (5-30 min)',
        },
        {
          stepNumber: 4,
          title:
            lang === 'hi'
              ? 'धुएं या जलने के लक्षण पर 108 सहायता लें'
              : 'Seek 108 Medical Check for Smoke Exposure',
          instruction:
            lang === 'hi'
              ? 'सांस लेने में कठिनाई या जलने पर तुरंत 108 पैरामेडिक्स को दिखाएं।'
              : 'Have anyone with coughing, dizziness, or burns assessed by 108 responders.',
          timeframe: 'Follow-Up',
        },
      ],
      recommendedResourceIds: resources,
      shareableReportEnglish: `LIFEBridge AI INCIDENT REPORT [FIRE / SAFETY]\nUrgency: CRITICAL\nReported: ${trimmed}\nHelplines: 101, 112, 108\nInfo Needed: Exact building address, floor, and trapped count.`,
      shareableReportHindi: `LIFEBridge AI आपातकालीन रिपोर्ट [अग्नि / सुरक्षा]\nगंभीरता: अत्यंत गंभीर\nविवरण: ${trimmed}\nसत्यापित हेल्पलाइन: 101, 112, 108\nआवश्यक जानकारी: सटीक पता, मंजिल और फंसे लोगों की जानकारी।`,
      missingCriticalInfo:
        lang === 'hi'
          ? [
              'भवन/स्थल का सटीक पता और मंजिल संख्या',
              'क्या कोई व्यक्ति अंदर फंसा है या गैस/रसायन मौजूद है',
            ]
          : [
              'Exact building address, floor, and nearest hydrant/gate',
              'Whether any occupants remain trapped or hazardous gas is present',
            ],
    };
  }

  // 4. Road Accident
  if (
    /accident|crash|collision|hit\s*and\s*run|highway|vehicle|car|truck|bus|bike|टक्कर|दुर्घटना|हाईवे|गाड़ी/.test(
      lower
    )
  ) {
    const resources = enforceVerifiedResources([
      {
        id: '108',
        reason:
          lang === 'hi'
            ? 'घायलों को तत्काल ट्रॉमा एम्बुलेंस सहायता के लिए।'
            : 'Immediate trauma ambulance dispatch for injured persons.',
      },
      {
        id: '1073',
        reason:
          lang === 'hi'
            ? 'राजमार्ग दुर्घटना बचाव व यातायात क्लियरेंस के लिए।'
            : 'Highway Accident Emergency Service for patrol and clearance.',
      },
      {
        id: '112',
        reason:
          lang === 'hi'
            ? 'पुलिस सहायता और आपात समन्वय के लिए।'
            : 'Police dispatch and emergency traffic coordination.',
      },
    ]);

    return {
      incidentTitle:
        lang === 'hi'
          ? `सड़क दुर्घटना आपात स्थिति${locationSuffixHi}`
          : `Road Accident Emergency${locationSuffixEn}`,
      category: 'Road Accident',
      urgencyLevel: 'CRITICAL',
      confidenceNote:
        lang === 'hi'
          ? `ऑफ़लाइन ट्राइएज मोड: विश्लेषण आपके पाठ विवरण पर आधारित है।${mediaNoteHi} घायलों की संख्या व सटीक माइलस्टोन की पुष्टि करें।`
          : `Offline Triage Engine: Grounded in your text report.${mediaNoteEn} Exact injury severity and highway marker remain unconfirmed.`,
      situationSummary:
        lang === 'hi'
          ? `सड़क दुर्घटना की रिपोर्ट में तत्काल ट्रॉमा एम्बुलेंस (108) और ट्रैफिक सुरक्षा की आवश्यकता है। जब तक आग का खतरा न हो, गंभीर घायल को न हिलाएं।`
          : `Reported road crash requires rapid 108 ambulance dispatch, roadside hazard signaling to prevent secondary collisions, and clear responder access.`,
      detectedRisks: [
        {
          risk:
            lang === 'hi'
              ? 'गंभीर चोट, रक्तस्राव और विलंबित चिकित्सा का खतरा'
              : 'Trauma injuries and delayed pre-hospital stabilization',
          severity: 'HIGH',
        },
        {
          risk:
            lang === 'hi'
              ? 'पीछे से आने वाले वाहनों से दूसरी टक्कर या ईंधन रिसाव'
              : 'Secondary collision hazard and potential fuel leak',
          severity: 'HIGH',
        },
      ],
      actionPlan: [
        {
          stepNumber: 1,
          title:
            lang === 'hi'
              ? '108 एम्बुलेंस और 1073 / 112 पर कॉल करें'
              : 'Dial 108 Ambulance & 1073 / 112',
          instruction:
            lang === 'hi'
              ? 'सड़क/हाईवे का नाम, नजदीकी लैंडमार्क और घायलों की संख्या बताएं।'
              : 'Share exact road/highway location, direction, and number of injured.',
          timeframe: 'Immediate (0-5 min)',
        },
        {
          stepNumber: 2,
          title:
            lang === 'hi'
              ? 'दुर्घटना क्षेत्र सुरक्षित करें'
              : 'Secure Crash Perimeter',
          instruction:
            lang === 'hi'
              ? 'हैज़र्ड लाइट जलाएं, चेतावनी संकेत लगाएं और धुएं/ईंधन रिसाव पर नजर रखें।'
              : 'Turn on hazard lights, place warning triangles upstream, and check for fuel leaks.',
          timeframe: 'Immediate (0-5 min)',
        },
        {
          stepNumber: 3,
          title:
            lang === 'hi'
              ? 'रीढ़ की सुरक्षा करें व रक्तस्राव रोकें'
              : 'Stabilize Bleeding Without Moving Spine',
          instruction:
            lang === 'hi'
              ? 'आग न हो तो घायल को न हिलाएं; साफ कपड़े से बहते खून पर हल्का दबाव डालें।'
              : 'Unless fire threatens, keep victims still and apply clean direct pressure to bleeding.',
          timeframe: 'Short-Term (5-30 min)',
        },
        {
          stepNumber: 4,
          title:
            lang === 'hi'
              ? 'एम्बुलेंस लेन खाली रखें'
              : 'Keep Emergency Corridor Clear',
          instruction:
            lang === 'hi'
              ? 'बचाव वाहन के पहुंचने के लिए सड़क का एक किनारा खुला रखवाएं।'
              : 'Guide traffic to preserve a clear access lane for incoming emergency vehicles.',
          timeframe: 'Follow-Up',
        },
      ],
      recommendedResourceIds: resources,
      shareableReportEnglish: `LIFEBridge AI INCIDENT REPORT [ROAD ACCIDENT]\nUrgency: CRITICAL\nReported: ${trimmed}\nHelplines: 108, 1073, 112\nInfo Needed: Exact milestone/landmark, injured count, and entrapment status.`,
      shareableReportHindi: `LIFEBridge AI आपातकालीन रिपोर्ट [सड़क दुर्घटना]\nगंभीरता: अत्यंत गंभीर\nविवरण: ${trimmed}\nसत्यापित हेल्पलाइन: 108, 1073, 112\nआवश्यक जानकारी: सटीक सड़क/किलोमीटर, घायलों की संख्या और स्थिति।`,
      missingCriticalInfo:
        lang === 'hi'
          ? [
              'सटीक सड़क/हाईवे व नजदीकी टोल या लैंडमार्क',
              'घायलों की संख्या व चेतना की स्थिति',
            ]
          : [
              'Exact highway/street marker and direction of travel',
              'Count of injured persons and whether anyone is unconscious or trapped',
            ],
    };
  }

  // 5. Medical Emergency
  if (
    /medical|heart|chest\s*pain|stroke|unconscious|bleed|breath|insulin|diabetic|fracture|snake|poison|seizure|अस्पताल|चिकित्सा|दवा|सांस|बेहोश|खून|घायल/.test(
      lower
    )
  ) {
    const resources = enforceVerifiedResources([
      {
        id: '108',
        reason:
          lang === 'hi'
            ? 'निःशुल्क आपातकालीन एम्बुलेंस और प्राथमिक चिकित्सा के लिए।'
            : 'Immediate emergency medical ambulance dispatch.',
      },
      {
        id: '112',
        reason:
          lang === 'hi'
            ? 'स्थानीय पुलिस और त्वरित बचाव समन्वय के लिए।'
            : 'Unified emergency assistance and local responder support.',
      },
    ]);

    return {
      incidentTitle:
        lang === 'hi'
          ? `चिकित्सा आपात स्थिति${locationSuffixHi}`
          : `Medical Emergency Triage${locationSuffixEn}`,
      category: 'Medical Emergency',
      urgencyLevel: 'HIGH',
      confidenceNote:
        lang === 'hi'
          ? `ऑफ़लाइन ट्राइएज मोड: विश्लेषण आपके पाठ विवरण पर आधारित है।${mediaNoteHi} रोगी के लक्षण व सटीक पता डॉक्टर/पैरामेडिक्स से साझा करें।`
          : `Offline Triage Engine: Grounded in your text report.${mediaNoteEn} Vital signs, consciousness, and medical history require responder assessment.`,
      situationSummary:
        lang === 'hi'
          ? `रिपोर्ट में तत्काल चिकित्सा सहायता की आवश्यकता बताई गई है। 108 एम्बुलेंस बुलाएं, रोगी की श्वास व चेतना पर नजर रखें और बिना सलाह भोजन/पानी न दें।`
          : `Submitted report indicates an urgent medical need requiring 108 ambulance evaluation, airway/responsiveness monitoring, and exact location relay.`,
      detectedRisks: [
        {
          risk:
            lang === 'hi'
              ? 'लक्षणों के तेजी से बिगड़ने या चेतना खोने का खतरा'
              : 'Rapid clinical deterioration if stabilization is delayed',
          severity: 'HIGH',
        },
        {
          risk:
            lang === 'hi'
              ? 'अधूरे पते के कारण एम्बुलेंस पहुंचने में देरी'
              : 'Delayed ambulance arrival without clear building/landmark details',
          severity: 'MEDIUM',
        },
      ],
      actionPlan: [
        {
          stepNumber: 1,
          title:
            lang === 'hi'
              ? '108 एम्बुलेंस पर तुरंत कॉल करें'
              : 'Dial 108 Ambulance Immediately',
          instruction:
            lang === 'hi'
              ? 'रोगी की उम्र, मुख्य लक्षण, चेतना और सटीक पता बताएं।'
              : 'Provide patient age, primary symptoms, responsiveness, and exact address.',
          timeframe: 'Immediate (0-5 min)',
        },
        {
          stepNumber: 2,
          title:
            lang === 'hi'
              ? 'श्वसन और होश की निगरानी करें'
              : 'Monitor Breathing & Consciousness',
          instruction:
            lang === 'hi'
              ? 'तंग कपड़े ढीले करें; यदि रोगी बेहोश है पर सांस चल रही है तो करवट (recovery position) में लिटाएं।'
              : 'Loosen tight clothing; if unconscious but breathing, place on side and keep airway clear.',
          timeframe: 'Immediate (0-5 min)',
        },
        {
          stepNumber: 3,
          title:
            lang === 'hi'
              ? 'दवाइयां और मेडिकल रिकॉर्ड तैयार रखें'
              : 'Gather Medications & ID',
          instruction:
            lang === 'hi'
              ? 'नियमित दवाओं की सूची, एलर्जी और पहचान पत्र एम्बुलेंस टीम के लिए तैयार रखें।'
              : 'Keep current prescriptions, allergy notes, and ID ready for paramedics.',
          timeframe: 'Short-Term (5-30 min)',
        },
        {
          stepNumber: 4,
          title:
            lang === 'hi'
              ? 'प्रवेश द्वार पर किसी को गाइड करने भेजें'
              : 'Station Guide at Entrance',
          instruction:
            lang === 'hi'
              ? 'मुख्य गेट या सड़क पर किसी व्यक्ति को खड़ा करें ताकि एम्बुलेंस सीधे पहुंच सके।'
              : 'Have someone meet the ambulance at the main gate or street turn.',
          timeframe: 'Follow-Up',
        },
      ],
      recommendedResourceIds: resources,
      shareableReportEnglish: `LIFEBridge AI INCIDENT REPORT [MEDICAL EMERGENCY]\nUrgency: HIGH\nReported: ${trimmed}\nHelplines: 108, 112\nInfo Needed: Exact address, patient age/consciousness, and current medications.`,
      shareableReportHindi: `LIFEBridge AI आपातकालीन रिपोर्ट [चिकित्सा आपात]\nगंभीरता: उच्च\nविवरण: ${trimmed}\nसत्यापित हेल्पलाइन: 108, 112\nआवश्यक जानकारी: सटीक पता, रोगी की उम्र/स्थिति और दवा विवरण।`,
      missingCriticalInfo:
        lang === 'hi'
          ? [
              'सटीक घर/अस्पताल लैंडमार्क और संपर्क नंबर',
              'रोगी होश में है या नहीं व लक्षण कब शुरू हुए',
            ]
          : [
              'Exact house/flat address and callback phone number',
              'Patient consciousness, breathing status, and symptom onset time',
            ],
    };
  }

  // 6. Missing Person / Child / Women Safety
  if (
    /missing|lost\s*child|kidnap|abduct|woman|harass|stalk|लापता|गायब|गुमशुदा|महिला/.test(
      lower
    )
  ) {
    const isChild = /child|kid|boy|girl|minor|school|बच्च/.test(lower);
    const isWoman = /woman|girl|lady|harass|महिला/.test(lower);
    const resources = enforceVerifiedResources([
      {
        id: '112',
        reason:
          lang === 'hi'
            ? 'तत्काल पुलिस खोज और सुरक्षा सहायता के लिए।'
            : 'Immediate police dispatch and rapid search coordination.',
      },
      ...(isChild
        ? [
            {
              id: '1098',
              reason:
                lang === 'hi'
                  ? 'लापता या संकटग्रस्त बच्चों की सहायता के लिए।'
                  : 'CHILDLINE India dedicated missing/distressed child response.',
            },
          ]
        : []),
      ...(isWoman
        ? [
            {
              id: '181',
              reason:
                lang === 'hi'
                  ? 'महिला सुरक्षा एवं तत्काल पुलिस सहायता के लिए।'
                  : 'Women Helpline for immediate safety intervention.',
            },
          ]
        : []),
    ]);

    return {
      incidentTitle:
        lang === 'hi'
          ? `सुरक्षा / लापता व्यक्ति रिपोर्ट${locationSuffixHi}`
          : `Missing Person or Safety Alert${locationSuffixEn}`,
      category: isWoman && !/missing|लापता|गुमशुदा/.test(lower) ? 'Public Safety Threat' : 'Missing Person',
      urgencyLevel: 'HIGH',
      confidenceNote:
        lang === 'hi'
          ? `ऑफ़लाइन ट्राइएज मोड: विश्लेषण आपके पाठ पर आधारित है।${mediaNoteHi} अंतिम बार देखे गए स्थान और हुलिये की पुष्टि पुलिस के साथ करें।`
          : `Offline Triage Engine: Grounded in your text report.${mediaNoteEn} Exact last-seen timestamp and physical description should be verified with police.`,
      situationSummary:
        lang === 'hi'
          ? `व्यक्ति की सुरक्षा या लापता होने की सूचना पर तुरंत 112${isChild ? ' व 1098' : ''}${isWoman ? ' व 181' : ''} पर संपर्क कर अंतिम देखे गए स्थान का विवरण साझा करें।`
          : `Urgent missing-person or personal safety report requiring immediate 112 police logging${isChild ? ' and 1098 CHILDLINE alert' : ''}.`,
      detectedRisks: [
        {
          risk:
            lang === 'hi'
              ? 'व्यक्ति की सुरक्षा व भटकने से समय के साथ बढ़ता जोखिम'
              : 'Time-sensitive personal safety and vulnerability risk',
          severity: 'HIGH',
        },
        {
          risk:
            lang === 'hi'
              ? 'नजदीकी सीसीटीवी फुटेज समय पर न मिलने की आशंका'
              : 'Loss of time-critical CCTV or eyewitness leads if delayed',
          severity: 'MEDIUM',
        },
      ],
      actionPlan: [
        {
          stepNumber: 1,
          title:
            lang === 'hi'
              ? `112${isChild ? ' और 1098' : ''}${isWoman ? ' / 181' : ''} पर तुरंत कॉल करें`
              : `Call 112${isChild ? ' & 1098' : ''}${isWoman ? ' / 181' : ''} Immediately`,
          instruction:
            lang === 'hi'
              ? 'अंतिम देखा गया स्थान, समय, पहने हुए कपड़े और उम्र तुरंत दर्ज कराएं।'
              : 'Report exact last-seen location, timestamp, clothing, and age immediately.',
          timeframe: 'Immediate (0-5 min)',
        },
        {
          stepNumber: 2,
          title:
            lang === 'hi'
              ? 'स्पष्ट फोटो और संपर्क नंबर तैयार रखें'
              : 'Prepare Recent Photo & Witness Details',
          instruction:
            lang === 'hi'
              ? 'हाल की स्पष्ट तस्वीर और आसपास के स्टेशन/सीसीटीवी की जानकारी पुलिस को दें।'
              : 'Share a recent clear photo and identify nearby transit hubs or CCTV cameras.',
          timeframe: 'Short-Term (5-30 min)',
        },
        {
          stepNumber: 3,
          title:
            lang === 'hi'
              ? 'परिवार का एक संपर्क नंबर हमेशा चालू रखें'
              : 'Keep Family Callback Line Active',
          instruction:
            lang === 'hi'
              ? 'एक विश्वसनीय नंबर पुलिस व परिचितों के लिए उपलब्ध रखें और अपुष्ट अफवाहों से बचें।'
              : 'Designate one dedicated phone number for police updates and verify sightings officially.',
          timeframe: 'Follow-Up',
        },
      ],
      recommendedResourceIds: resources,
      shareableReportEnglish: `LIFEBridge AI INCIDENT REPORT [SAFETY / MISSING]\nUrgency: HIGH\nReported: ${trimmed}\nHelplines: ${resources.map((r) => r.id).join(', ')}\nInfo Needed: Last-seen time/location, age, and clothing description.`,
      shareableReportHindi: `LIFEBridge AI आपातकालीन रिपोर्ट [सुरक्षा / लापता]\nगंभीरता: उच्च\nविवरण: ${trimmed}\nसत्यापित हेल्पलाइन: ${resources.map((r) => r.id).join(', ')}\nआवश्यक जानकारी: अंतिम स्थान, समय, उम्र और कपड़ों का विवरण।`,
      missingCriticalInfo:
        lang === 'hi'
          ? [
              'अंतिम बार देखे जाने का सटीक स्थान और समय',
              'उम्र, हुलिया और पहने हुए कपड़ों का रंग',
            ]
          : [
              'Exact last-seen location and time',
              'Age, physical description, and clothing worn',
            ],
    };
  }

  // 7. Food / Water / Essential Shortage
  if (
    /food|water|ration|hungry|starv|milk|power\s*outage|electricity|राशन|भोजन|खाना|पेयजल|बिजली/.test(
      lower
    )
  ) {
    const resources = enforceVerifiedResources([
      {
        id: '1967',
        reason:
          lang === 'hi'
            ? 'खाद्य आपूर्ति, राशन और पेयजल राहत समन्वय के लिए।'
            : 'Food Supply & Essential Relief Helpline for urgent water/ration aid.',
      },
      {
        id: '112',
        reason:
          lang === 'hi'
            ? 'फंसे हुए कमजोर व्यक्तियों के स्थानीय बचाव हेतु।'
            : 'Local emergency welfare check for stranded vulnerable residents.',
      },
      {
        id: '108',
        reason:
          lang === 'hi'
            ? 'डिहाइड्रेशन या चिकित्सीय कमजोरी होने पर एम्बुलेंस हेतु।'
            : 'Medical response if dehydration or chronic illness worsens.',
      },
    ]);

    return {
      incidentTitle:
        lang === 'hi'
          ? `आवश्यक खाद्य व पेयजल संकट${locationSuffixHi}`
          : `Essential Food & Water Shortage${locationSuffixEn}`,
      category: 'Food / Essential Shortage',
      urgencyLevel: 'HIGH',
      confidenceNote:
        lang === 'hi'
          ? `ऑफ़लाइन ट्राइएज मोड: विश्लेषण आपके पाठ पर आधारित है।${mediaNoteHi} प्रभावित परिवारों और चिकित्सीय जरूरतों की पुष्टि करें।`
          : `Offline Triage Engine: Grounded in your text report.${mediaNoteEn} Household headcount and urgent medical needs remain unconfirmed.`,
      situationSummary:
        lang === 'hi'
          ? `भोजन, पेयजल या बिजली जैसी आवश्यक सेवाओं की कमी की सूचना मिली है। बच्चों, बुजुर्गों और रोगियों को प्राथमिकता देते हुए 1967 / 14443 और 112 से राहत मांगें।`
          : `Reported shortage of clean water, food, or power requires urgent household relief escalation (1967 / 14443) and welfare check for vulnerable occupants.`,
      detectedRisks: [
        {
          risk:
            lang === 'hi'
              ? 'बुजुर्गों व बच्चों में निर्जलीकरण व कमजोरी का खतरा'
              : 'Dehydration and nutritional vulnerability among elderly or children',
          severity: 'HIGH',
        },
        {
          risk:
            lang === 'hi'
              ? 'बिजली न होने से आवश्यक दवाओं व संचार में बाधा'
              : 'Communication loss and medication spoilage during extended outage',
          severity: 'MEDIUM',
        },
      ],
      actionPlan: [
        {
          stepNumber: 1,
          title:
            lang === 'hi'
              ? '1967 / 14443 और 112 पर राहत अनुरोध दर्ज करें'
              : 'Call 1967 / 14443 & 112 Relief Desk',
          instruction:
            lang === 'hi'
              ? 'प्रभावित परिवारों की संख्या, बुजुर्ग/शिशु स्थिति और सटीक पता साझा करें।'
              : 'Log household count, elderly/infant needs, and exact delivery address.',
          timeframe: 'Immediate (0-5 min)',
        },
        {
          stepNumber: 2,
          title:
            lang === 'hi'
              ? 'नजदीकी सुरक्षित पेयजल और प्राथमिक दवा सुनिश्चित करें'
              : 'Prioritize Clean Water & Essential Meds',
          instruction:
            lang === 'hi'
              ? 'असुरक्षित पानी उबालकर या छानकर उपयोग करें और किसी चिकित्सा कमजोरी पर 108 बुलाएं।'
              : 'Boil questionable water if heat is available; dial 108 if anyone shows weakness or confusion.',
          timeframe: 'Short-Term (5-30 min)',
        },
        {
          stepNumber: 3,
          title:
            lang === 'hi'
              ? 'स्थानीय समुदाय केंद्र या वार्ड कंट्रोल रूम से जुड़ें'
              : 'Coordinate With Local Ward Relief Center',
          instruction:
            lang === 'hi'
              ? 'आसपास के पते की सूची बनाकर एक समन्वित राहत अनुरोध साझा करें।'
              : 'Share consolidated street/building needs with local municipal or volunteer relief.',
          timeframe: 'Follow-Up',
        },
      ],
      recommendedResourceIds: resources,
      shareableReportEnglish: `LIFEBridge AI INCIDENT REPORT [ESSENTIAL SHORTAGE]\nUrgency: HIGH\nReported: ${trimmed}\nHelplines: 1967 / 14443, 112, 108\nInfo Needed: Exact address, people affected, and urgent medicine/water needs.`,
      shareableReportHindi: `LIFEBridge AI आपातकालीन रिपोर्ट [आवश्यक सामग्री संकट]\nगंभीरता: उच्च\nविवरण: ${trimmed}\nसत्यापित हेल्पलाइन: 1967 / 14443, 112, 108\nआवश्यक जानकारी: सटीक पता, प्रभावित संख्या और आवश्यक दवा/पेयजल।`,
      missingCriticalInfo:
        lang === 'hi'
          ? [
              'सटीक मोहल्ला/भवन पता और संपर्क फोन नंबर',
              'प्रभावित लोगों की संख्या और कोई चिकित्सीय आवश्यकता',
            ]
          : [
              'Exact locality/building address and contact number',
              'Number of affected residents and urgent medical dependencies',
            ],
    };
  }

  // 8. General Contextual Fallback for any other crisis text/media
  const resources = enforceVerifiedResources([
    {
      id: '112',
      reason:
        lang === 'hi'
          ? 'किसी भी आपात स्थिति में तत्काल पुलिस, अग्निशमन या बचाव सहायता के लिए।'
          : 'Unified national emergency dispatch for police, fire, and rescue.',
    },
    {
      id: '108',
      reason:
        lang === 'hi'
          ? 'यदि कोई व्यक्ति घायल या अस्वस्थ है तो एम्बुलेंस सहायता के लिए।'
          : 'Emergency medical ambulance support if anyone is injured or unwell.',
    },
    {
      id: '1070',
      reason:
        lang === 'hi'
          ? 'प्राकृतिक आपदा या बड़े क्षेत्र की आपात स्थिति में समन्वय के लिए।'
          : 'Disaster control room coordination if environmental hazards are present.',
    },
  ]);

  return {
    incidentTitle:
      lang === 'hi'
        ? `आपातकालीन स्थिति आकलन${locationSuffixHi}`
        : `Emergency Situation Assessment${locationSuffixEn}`,
    category: 'Public Safety Threat',
    urgencyLevel: 'HIGH',
    confidenceNote:
      lang === 'hi'
        ? `ऑफ़लाइन ट्राइएज मोड: विश्लेषण आपके दिए गए इनपुट पर आधारित है।${mediaNoteHi} सटीक स्थान, खतरे के प्रकार और प्रभावित संख्या की पुष्टि उत्तरदाताओं से करें।`
        : `Offline Triage Engine: Grounded strictly in your submitted input.${mediaNoteEn} Exact location, hazard nature, and casualty count remain unconfirmed.`,
    situationSummary:
      lang === 'hi'
        ? `प्राप्त रिपोर्ट ("${trimmed.slice(0, 140) || 'संलग्न मीडिया'}") के आधार पर तत्काल सुरक्षा जांच व 112 आपात समन्वय की अनुशंसा की जाती है।`
        : `Based on your submitted report ("${trimmed.slice(0, 140) || 'attached media'}"), immediate personal safety precautions and verified 112 responder coordination are recommended.`,
    detectedRisks: [
      {
        risk:
          lang === 'hi'
            ? 'अस्पष्ट या बदलते घटनास्थल से तत्काल सुरक्षा जोखिम'
            : 'Active safety risk requiring immediate verification at the scene',
        severity: 'HIGH',
      },
      {
        risk:
          lang === 'hi'
            ? 'अधूरे स्थान विवरण से बचाव दल पहुंचने में संभावित देरी'
            : 'Potential dispatch delay if exact landmark and injuries are unspecified',
        severity: 'MEDIUM',
      },
    ],
    actionPlan: [
      {
        stepNumber: 1,
        title:
          lang === 'hi'
            ? 'सुरक्षित दूरी बनाएं और आसपास के लोगों को सचेत करें'
            : 'Move to Safe Distance & Alert Nearby People',
        instruction:
          lang === 'hi'
            ? 'तत्काल खतरे के क्षेत्र से हटकर सुरक्षित खुले या मजबूत स्थान पर जाएं।'
            : 'Step away from immediate hazards to a safe, visible location.',
        timeframe: 'Immediate (0-5 min)',
      },
      {
        stepNumber: 2,
        title:
          lang === 'hi'
            ? '112 पर कॉल कर के सटीक विवरण दें'
            : 'Call 112 With Verified Location Details',
        instruction:
          lang === 'hi'
            ? 'घटना का प्रकार, सटीक लैंडमार्क और क्या कोई घायल है यह स्पष्ट बताएं।'
            : 'Relay exact street landmark, nature of threat, and whether medical aid (108) is needed.',
        timeframe: 'Immediate (0-5 min)',
      },
      {
        stepNumber: 3,
        title:
          lang === 'hi'
            ? 'नीचे दी गई रिपोर्ट कॉपी कर के सहायता समूहों से साझा करें'
            : 'Share Structured Report With Responders',
        instruction:
          lang === 'hi'
            ? 'नीचे दिए गए शेयर बटन से सत्यापित हेल्पलाइन और लापता जानकारी अपडेट भेजें।'
            : 'Use the shareable report below to coordinate with family, neighbors, or local responders.',
        timeframe: 'Short-Term (5-30 min)',
      },
      {
        stepNumber: 4,
        title:
          lang === 'hi'
            ? 'बचाव दल के पहुंचने तक संपर्क में रहें'
            : 'Stay Reachable Until Responders Arrive',
        instruction:
          lang === 'hi'
            ? 'फोन चार्ज बचाएं और केवल आधिकारिक निर्देशों का पालन करें।'
            : 'Preserve phone battery and follow instructions from verified emergency authorities.',
        timeframe: 'Follow-Up',
      },
    ],
    recommendedResourceIds: resources,
    shareableReportEnglish: `LIFEBridge AI INCIDENT REPORT [EMERGENCY TRIAGE]\nUrgency: HIGH\nReported: ${trimmed || 'Media attachment submitted'}\nHelplines: 112, 108, 1070\nInfo Needed: Exact landmark, injured count, and active hazard details.`,
    shareableReportHindi: `LIFEBridge AI आपातकालीन रिपोर्ट [आपातकालीन ट्राइएज]\nगंभीरता: उच्च\nविवरण: ${trimmed || 'संलग्न मीडिया'}\nसत्यापित हेल्पलाइन: 112, 108, 1070\nआवश्यक जानकारी: सटीक लैंडमार्क, घायलों की संख्या और सक्रिय खतरा।`,
    missingCriticalInfo:
      lang === 'hi'
        ? [
            'सटीक स्थान, नजदीकी लैंडमार्क या पिन कोड',
            'प्रभावित या घायल व्यक्तियों की अनुमानित संख्या',
          ]
        : [
            'Exact street landmark, locality, or GPS pin',
            'Number of affected or injured people on site',
          ],
  };
}

