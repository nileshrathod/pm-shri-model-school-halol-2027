export type PaletteId =
  | 'xavier-navy'
  | 'heritage-maroon'
  | 'emerald-crest'
  | 'saffron-sandstone'
  | 'sapphire-sky'
  | 'teal-botanical'
  | 'plum-academic'
  | 'charcoal-slate'
  | 'olive-courtyard'
  | 'burgundy-rose'
  | 'ocean-indigo'
  | 'warm-espresso';

export interface PaletteOption {
  id: PaletteId;
  name: { en: string; gu: string };
  description: { en: string; gu: string };
  swatches: {
    canvas: string;
    accent: string;
    heritage: string;
    darkCanvas: string;
  };
}

export const PALETTES: PaletteOption[] = [
  {
    id: 'xavier-navy',
    name: { en: 'Royal Navy & Gold', gu: 'રોયલ નેવી અને ગોલ્ડ' },
    description: { en: 'Warm archival ivory with deep academic navy and brass gold', gu: 'આઇવરી કેનવાસ સાથે ઊંડો નેવી અને પિત્તળ ગોલ્ડ' },
    swatches: { canvas: '#faf8f4', accent: '#18345e', heritage: '#9a6b1f', darkCanvas: '#080808' },
  },
  {
    id: 'heritage-maroon',
    name: { en: 'Heritage Maroon & Brass', gu: 'હેરિટેજ મરૂન અને બ્રાસ' },
    description: { en: 'Classic institutional burgundy paired with warm parchment', gu: 'પરંપરાગત મરૂન અને ગરમ પાર્ચમેન્ટ શેડ્સ' },
    swatches: { canvas: '#fbf8f5', accent: '#731d2c', heritage: '#946822', darkCanvas: '#080808' },
  },
  {
    id: 'emerald-crest',
    name: { en: 'Emerald Campus & Ochre', gu: 'એમરાલ્ડ કેમ્પસ અને ઓકર' },
    description: { en: 'Botanical deep forest green with warm ochre accents', gu: 'લીલાછમ કેમ્પસના ગ્રીન અને ઓકર રંગો' },
    swatches: { canvas: '#f8f9f5', accent: '#145338', heritage: '#9e651e', darkCanvas: '#080808' },
  },
  {
    id: 'saffron-sandstone',
    name: { en: 'Sandstone & Indigo', gu: 'સેન્ડસ્ટોન અને ઇન્ડિગો' },
    description: { en: 'Gujarat sandstone warmth paired with classic academic indigo', gu: 'ગુજરાતના સેન્ડસ્ટોન અને ક્લાસિક ઇન્ડિગોનું સંયોજન' },
    swatches: { canvas: '#fbf8f2', accent: '#273770', heritage: '#b5531a', darkCanvas: '#080808' },
  },
  {
    id: 'sapphire-sky',
    name: { en: 'Sapphire Uniform Blue', gu: 'સેફાયર યુનિફોર્મ બ્લુ' },
    description: { en: 'Crisp uniform sapphire blue over cool editorial paper', gu: 'સ્પષ્ટ સેફાયર બ્લુ અને સ્વચ્છ શૈક્ષણિક બેકગ્રાઉન્ડ' },
    swatches: { canvas: '#f7f9fc', accent: '#134a8e', heritage: '#8f6820', darkCanvas: '#080808' },
  },
  {
    id: 'teal-botanical',
    name: { en: 'Botanical Teal & Bronze', gu: 'બોટનિકલ ટીલ અને બ્રોન્ઝ' },
    description: { en: 'Calm mineral teal balanced with antique bronze typography', gu: 'શાંત ટીલ અને એન્ટિક બ્રોન્ઝનો સંતુલિત ઉપયોગ' },
    swatches: { canvas: '#f7f9f8', accent: '#0f5c63', heritage: '#8f5c24', darkCanvas: '#080808' },
  },
  {
    id: 'plum-academic',
    name: { en: 'Academic Plum & Gold', gu: 'એકેડેમિક પ્લમ અને ગોલ્ડ' },
    description: { en: 'Scholarly plum violet accented with muted manuscript gold', gu: 'વિદ્વતાપૂર્ણ પ્લમ અને મધ્યમ ગોલ્ડ રંગ' },
    swatches: { canvas: '#faf8fb', accent: '#55286f', heritage: '#9a6c1e', darkCanvas: '#080808' },
  },
  {
    id: 'charcoal-slate',
    name: { en: 'Modern Charcoal & Cobalt', gu: 'મોર્ડન ચારકોલ અને કોબાલ્ટ' },
    description: { en: 'Clean contemporary charcoal neutral with crisp cobalt blue', gu: 'આધુનિક ચારકોલ અને સ્પષ્ટ કોબાલ્ટ બ્લુ' },
    swatches: { canvas: '#f8f9fa', accent: '#1d4ed8', heritage: '#475569', darkCanvas: '#080808' },
  },
  {
    id: 'olive-courtyard',
    name: { en: 'Courtyard Olive & Rust', gu: 'કોર્ટયાર્ડ ઓલિવ અને રસ્ટ' },
    description: { en: 'Grounded campus olive green paired with terracotta rust', gu: 'ઓલિવ ગ્રીન અને માટીના રસ્ટ રંગનું સંયોજન' },
    swatches: { canvas: '#f9f8f3', accent: '#445724', heritage: '#9d4521', darkCanvas: '#080808' },
  },
  {
    id: 'burgundy-rose',
    name: { en: 'Burgundy Rose & Slate', gu: 'બર્ગન્ડી રોઝ અને સ્લેટ' },
    description: { en: 'Deep rosewood burgundy paired with dignified slate gray', gu: 'ઊંડો બર્ગન્ડી રોઝ અને ગંભીર સ્લેટ ગ્રે' },
    swatches: { canvas: '#fbf8f8', accent: '#822243', heritage: '#475569', darkCanvas: '#080808' },
  },
  {
    id: 'ocean-indigo',
    name: { en: 'Ocean Indigo & Copper', gu: 'ઓશન ઇન્ડિગો અને કોપર' },
    description: { en: 'Maritime indigo depth accented with warm burnished copper', gu: 'ઊંડો ઇન્ડિગો અને તાંબાના કોપર શેડ્સ' },
    swatches: { canvas: '#f7f8fb', accent: '#243c7a', heritage: '#a35225', darkCanvas: '#080808' },
  },
  {
    id: 'warm-espresso',
    name: { en: 'Warm Espresso & Amber', gu: 'વોર્મ એસ્પ્રેસો અને એમ્બર' },
    description: { en: 'Archival sepia espresso ink with golden amber highlights', gu: 'આર્કાઇવલ એસ્પ્રેસો અને ગોલ્ડન એમ્બર હાઇલાઇટ્સ' },
    swatches: { canvas: '#faf7f2', accent: '#5c371e', heritage: '#a86b15', darkCanvas: '#080808' },
  },
];

export const DEFAULT_PALETTE_ID: PaletteId = 'xavier-navy';

export function isValidPaletteId(value: string): value is PaletteId {
  return PALETTES.some((p) => p.id === value);
}
