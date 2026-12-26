'use strict';

// IEC World Plugs reference data (zero runtime dependencies, offline-safe).
const PLUG_SPECS = {
  A: { code: 'A', pins: 2, grounded: false, amps: '15 A', volts: '100–127 V', standard: 'NEMA 1-15', fits: ['A', 'B'], note: 'plugNoteA' },
  B: { code: 'B', pins: 3, grounded: true,  amps: '15 A', volts: '100–127 V', standard: 'NEMA 5-15', fits: ['B'], note: 'plugNoteB' },
  C: { code: 'C', pins: 2, grounded: false, amps: '2.5 A', volts: '220–240 V', standard: 'CEE 7/16 Europlug', fits: ['C', 'E', 'F', 'H', 'J', 'K', 'L', 'N', 'O'], note: 'plugNoteC' },
  D: { code: 'D', pins: 3, grounded: true,  amps: '5 A', volts: '220–240 V', standard: 'BS 546 (5 A)', fits: ['D'], note: 'plugNoteD' },
  E: { code: 'E', pins: 3, grounded: true,  amps: '16 A', volts: '220–240 V', standard: 'CEE 7/5 (French)', fits: ['E', 'F'], hybridNote: 'E↔F', note: 'plugNoteE' },
  F: { code: 'F', pins: 3, grounded: true,  amps: '16 A', volts: '220–240 V', standard: 'CEE 7/4 (Schuko)', fits: ['F', 'E'], hybridNote: 'E↔F', note: 'plugNoteF' },
  G: { code: 'G', pins: 3, grounded: true,  amps: '13 A', volts: '220–240 V', standard: 'BS 1363 (UK)', fits: ['G'], note: 'plugNoteG' },
  H: { code: 'H', pins: 3, grounded: true,  amps: '16 A', volts: '220–240 V', standard: 'SI 32 (Israel)', fits: ['H'], note: 'plugNoteH' },
  I: { code: 'I', pins: 3, grounded: true,  amps: '10 A', volts: '220–240 V', standard: 'AS/NZS 3112', fits: ['I'], note: 'plugNoteI' },
  J: { code: 'J', pins: 3, grounded: true,  amps: '10 A', volts: '220–240 V', standard: 'SEV 1011 (Swiss)', fits: ['J'], note: 'plugNoteJ' },
  K: { code: 'K', pins: 3, grounded: true,  amps: '16 A', volts: '220–240 V', standard: 'DS 60884-2-D1', fits: ['K'], note: 'plugNoteK' },
  L: { code: 'L', pins: 3, grounded: true,  amps: '10/16 A', volts: '220–240 V', standard: 'CEI 23-50 (Italy)', fits: ['L'], note: 'plugNoteL' },
  M: { code: 'M', pins: 3, grounded: true,  amps: '15 A', volts: '220–240 V', standard: 'BS 546 (15 A)', fits: ['M'], note: 'plugNoteM' },
  N: { code: 'N', pins: 3, grounded: true,  amps: '10/20 A', volts: '100–240 V', standard: 'IEC 60906-1', fits: ['N'], note: 'plugNoteN' },
  O: { code: 'O', pins: 3, grounded: true,  amps: '16 A', volts: '220–240 V', standard: 'TIS 166-2549', fits: ['O'], note: 'plugNoteO' }
};

const TRIP_PRESETS = {
  eastAsia: ['JP', 'KR', 'TW', 'HK', 'CN'],
  europe:   ['GB', 'FR', 'DE', 'IT', 'CH'],
  seAsia:   ['TH', 'VN', 'SG', 'MY', 'ID', 'PH'],
  oceania:  ['AU', 'NZ', 'FJ'],
  americas: ['US', 'CA', 'MX', 'BR', 'AR']
};

const HOME_BY_LOCALE = {
  'zh-TW': 'TW', 'zh-CN': 'CN', ja: 'JP', ko: 'KR',
  de: 'DE', fr: 'FR', es: 'ES', pt: 'BR', it: 'IT',
  ru: 'RU', tr: 'TR', ar: 'SA', hi: 'IN', bn: 'BD',
  id: 'ID', vi: 'VN', th: 'TH', en: 'US'
};

// [code, en, zhTW, plugs, vMin, vMax, vLabel, hz, region, noteKey?]
// region: as=Asia, eu=Europe, na=N.America, sa=S.America, oc=Oceania, af=Africa, me=Middle East
const RAW_COUNTRIES = [
  ['TW', 'Taiwan', '台灣', 'AB', 110, 110, '110 V', '60', 'as'],
  ['JP', 'Japan', '日本', 'AB', 100, 100, '100 V', '50/60', 'as', 'noteJP'],
  ['KR', 'South Korea', '韓國', 'CF', 220, 220, '220 V', '60', 'as'],
  ['CN', 'China', '中國', 'ACI', 220, 220, '220 V', '50', 'as', 'noteHighVTypeA'],
  ['HK', 'Hong Kong', '香港', 'G', 220, 220, '220 V', '50', 'as'],
  ['MO', 'Macao', '澳門', 'G', 220, 220, '220 V', '50', 'as'],
  ['SG', 'Singapore', '新加坡', 'G', 230, 230, '230 V', '50', 'as'],
  ['MY', 'Malaysia', '馬來西亞', 'G', 240, 240, '240 V', '50', 'as'],
  ['TH', 'Thailand', '泰國', 'ABCO', 230, 230, '230 V', '50', 'as', 'noteHighVTypeA'],
  ['VN', 'Vietnam', '越南', 'ACD', 220, 220, '220 V', '50', 'as', 'noteHighVTypeA'],
  ['PH', 'Philippines', '菲律賓', 'ABC', 220, 220, '220 V', '60', 'as', 'noteHighVTypeA'],
  ['ID', 'Indonesia', '印尼', 'CF', 230, 230, '230 V', '50', 'as'],
  ['IN', 'India', '印度', 'CDM', 230, 230, '230 V', '50', 'as'],
  ['LK', 'Sri Lanka', '斯里蘭卡', 'DGM', 230, 230, '230 V', '50', 'as'],
  ['NP', 'Nepal', '尼泊爾', 'CDM', 230, 230, '230 V', '50', 'as'],
  ['KH', 'Cambodia', '柬埔寨', 'ACG', 230, 230, '230 V', '50', 'as', 'noteHighVTypeA'],
  ['LA', 'Laos', '寮國', 'ABCEF', 230, 230, '230 V', '50', 'as', 'noteHighVTypeA'],
  ['MM', 'Myanmar', '緬甸', 'ACDFG', 230, 230, '230 V', '50', 'as'],
  ['BD', 'Bangladesh', '孟加拉', 'ACDGK', 220, 220, '220 V', '50', 'as'],
  ['PK', 'Pakistan', '巴基斯坦', 'CD', 230, 230, '230 V', '50', 'as'],
  ['MV', 'Maldives', '馬爾地夫', 'DGL', 230, 230, '230 V', '50', 'as'],
  ['BT', 'Bhutan', '不丹', 'DFG', 230, 230, '230 V', '50', 'as'],
  ['MN', 'Mongolia', '蒙古', 'CE', 230, 230, '230 V', '50', 'as'],
  ['BN', 'Brunei', '汶萊', 'G', 240, 240, '240 V', '50', 'as'],
  ['UZ', 'Uzbekistan', '烏茲別克', 'CF', 220, 220, '220 V', '50', 'as'],
  ['KZ', 'Kazakhstan', '哈薩克', 'CF', 220, 220, '220 V', '50', 'as'],
  ['KG', 'Kyrgyzstan', '吉爾吉斯', 'CF', 220, 220, '220 V', '50', 'as'],
  ['GE', 'Georgia', '喬治亞', 'CF', 220, 220, '220 V', '50', 'eu'],
  ['AM', 'Armenia', '亞美尼亞', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['AZ', 'Azerbaijan', '亞塞拜然', 'CF', 220, 220, '220 V', '50', 'eu'],
  ['TR', 'Türkiye', '土耳其', 'CF', 230, 230, '230 V', '50', 'eu'],

  ['GB', 'United Kingdom', '英國', 'G', 230, 230, '230 V', '50', 'eu'],
  ['IE', 'Ireland', '愛爾蘭', 'G', 230, 230, '230 V', '50', 'eu'],
  ['FR', 'France', '法國', 'CE', 230, 230, '230 V', '50', 'eu'],
  ['DE', 'Germany', '德國', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['IT', 'Italy', '義大利', 'CFL', 230, 230, '230 V', '50', 'eu'],
  ['ES', 'Spain', '西班牙', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['PT', 'Portugal', '葡萄牙', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['NL', 'Netherlands', '荷蘭', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['BE', 'Belgium', '比利時', 'CE', 230, 230, '230 V', '50', 'eu'],
  ['LU', 'Luxembourg', '盧森堡', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['CH', 'Switzerland', '瑞士', 'CJ', 230, 230, '230 V', '50', 'eu'],
  ['LI', 'Liechtenstein', '列支敦斯登', 'CJ', 230, 230, '230 V', '50', 'eu'],
  ['AT', 'Austria', '奧地利', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['DK', 'Denmark', '丹麥', 'CEFK', 230, 230, '230 V', '50', 'eu'],
  ['SE', 'Sweden', '瑞典', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['NO', 'Norway', '挪威', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['FI', 'Finland', '芬蘭', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['IS', 'Iceland', '冰島', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['PL', 'Poland', '波蘭', 'CE', 230, 230, '230 V', '50', 'eu'],
  ['CZ', 'Czechia', '捷克', 'CE', 230, 230, '230 V', '50', 'eu'],
  ['SK', 'Slovakia', '斯洛伐克', 'CE', 230, 230, '230 V', '50', 'eu'],
  ['HU', 'Hungary', '匈牙利', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['RO', 'Romania', '羅馬尼亞', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['BG', 'Bulgaria', '保加利亞', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['GR', 'Greece', '希臘', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['HR', 'Croatia', '克羅埃西亞', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['SI', 'Slovenia', '斯洛維尼亞', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['RS', 'Serbia', '塞爾維亞', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['BA', 'Bosnia & Herzegovina', '波士尼亞', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['ME', 'Montenegro', '蒙特內哥羅', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['MK', 'North Macedonia', '北馬其頓', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['AL', 'Albania', '阿爾巴尼亞', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['EE', 'Estonia', '愛沙尼亞', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['LV', 'Latvia', '拉脫維亞', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['LT', 'Lithuania', '立陶宛', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['UA', 'Ukraine', '烏克蘭', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['MD', 'Moldova', '摩爾多瓦', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['BY', 'Belarus', '白俄羅斯', 'CF', 220, 220, '220 V', '50', 'eu'],
  ['RU', 'Russia', '俄羅斯', 'CF', 220, 220, '220 V', '50', 'eu'],
  ['CY', 'Cyprus', '賽普勒斯', 'G', 230, 230, '230 V', '50', 'eu'],
  ['MT', 'Malta', '馬爾他', 'G', 230, 230, '230 V', '50', 'eu'],
  ['MC', 'Monaco', '摩納哥', 'CE', 230, 230, '230 V', '50', 'eu'],
  ['AD', 'Andorra', '安道爾', 'CF', 230, 230, '230 V', '50', 'eu'],
  ['SM', 'San Marino', '聖馬利諾', 'CFL', 230, 230, '230 V', '50', 'eu'],
  ['VA', 'Vatican City', '梵蒂岡', 'CFL', 230, 230, '230 V', '50', 'eu'],
  ['GI', 'Gibraltar', '直布羅陀', 'G', 230, 230, '230 V', '50', 'eu'],

  ['US', 'United States', '美國', 'AB', 120, 120, '120 V', '60', 'na'],
  ['CA', 'Canada', '加拿大', 'AB', 120, 120, '120 V', '60', 'na'],
  ['MX', 'Mexico', '墨西哥', 'AB', 127, 127, '127 V', '60', 'na'],
  ['CR', 'Costa Rica', '哥斯大黎加', 'AB', 120, 120, '120 V', '60', 'na'],
  ['PA', 'Panama', '巴拿馬', 'AB', 110, 110, '110 V', '60', 'na'],
  ['GT', 'Guatemala', '瓜地馬拉', 'AB', 120, 120, '120 V', '60', 'na'],
  ['HN', 'Honduras', '宏都拉斯', 'AB', 120, 120, '120 V', '60', 'na'],
  ['SV', 'El Salvador', '薩爾瓦多', 'AB', 120, 120, '120 V', '60', 'na'],
  ['NI', 'Nicaragua', '尼加拉瓜', 'AB', 120, 120, '120 V', '60', 'na'],
  ['BZ', 'Belize', '貝里斯', 'ABG', 110, 220, '110 / 220 V', '60', 'na', 'noteMixed'],
  ['CU', 'Cuba', '古巴', 'ABC', 110, 220, '110 / 220 V', '60', 'na', 'noteMixed'],
  ['DO', 'Dominican Republic', '多明尼加', 'AB', 110, 110, '110 V', '60', 'na'],
  ['PR', 'Puerto Rico', '波多黎各', 'AB', 120, 120, '120 V', '60', 'na'],
  ['JM', 'Jamaica', '牙買加', 'AB', 110, 110, '110 V', '50', 'na'],
  ['BS', 'Bahamas', '巴哈馬', 'AB', 120, 120, '120 V', '60', 'na'],
  ['BB', 'Barbados', '巴貝多', 'AB', 115, 115, '115 V', '50', 'na'],
  ['TT', 'Trinidad & Tobago', '千里達及托巴哥', 'AB', 115, 115, '115 V', '60', 'na'],
  ['BM', 'Bermuda', '百慕達', 'AB', 120, 120, '120 V', '60', 'na'],
  ['GL', 'Greenland', '格陵蘭', 'CEFK', 230, 230, '230 V', '50', 'na'],

  ['BR', 'Brazil', '巴西', 'CN', 127, 220, '127 / 220 V', '60', 'sa', 'noteBR'],
  ['AR', 'Argentina', '阿根廷', 'CI', 220, 220, '220 V', '50', 'sa', 'noteAR'],
  ['CL', 'Chile', '智利', 'CL', 220, 220, '220 V', '50', 'sa'],
  ['CO', 'Colombia', '哥倫比亞', 'AB', 110, 110, '110 V', '60', 'sa'],
  ['PE', 'Peru', '祕魯', 'AC', 220, 220, '220 V', '60', 'sa', 'noteHighVTypeA'],
  ['EC', 'Ecuador', '厄瓜多', 'AB', 120, 120, '120 V', '60', 'sa'],
  ['BO', 'Bolivia', '玻利維亞', 'AC', 230, 230, '230 V', '50', 'sa', 'noteHighVTypeA'],
  ['UY', 'Uruguay', '烏拉圭', 'CFL', 220, 220, '220 V', '50', 'sa'],
  ['PY', 'Paraguay', '巴拉圭', 'C', 220, 220, '220 V', '50', 'sa'],
  ['VE', 'Venezuela', '委內瑞拉', 'AB', 120, 120, '120 V', '60', 'sa'],
  ['GY', 'Guyana', '蓋亞那', 'ABDG', 240, 240, '240 V', '60', 'sa'],
  ['SR', 'Suriname', '蘇利南', 'CF', 127, 230, '127 / 230 V', '60', 'sa', 'noteMixed'],

  ['AU', 'Australia', '澳洲', 'I', 230, 230, '230 V', '50', 'oc'],
  ['NZ', 'New Zealand', '紐西蘭', 'I', 230, 230, '230 V', '50', 'oc'],
  ['FJ', 'Fiji', '斐濟', 'I', 240, 240, '240 V', '50', 'oc'],
  ['PG', 'Papua New Guinea', '巴布亞紐幾內亞', 'I', 240, 240, '240 V', '50', 'oc'],
  ['WS', 'Samoa', '薩摩亞', 'I', 230, 230, '230 V', '50', 'oc'],
  ['TO', 'Tonga', '東加', 'I', 240, 240, '240 V', '50', 'oc'],
  ['VU', 'Vanuatu', '萬那杜', 'I', 230, 230, '230 V', '50', 'oc'],
  ['PW', 'Palau', '帛琉', 'AB', 120, 120, '120 V', '60', 'oc'],
  ['GU', 'Guam', '關島', 'AB', 110, 110, '110 V', '60', 'oc'],
  ['MP', 'Northern Mariana Islands', '北馬利安納群島', 'AB', 110, 110, '110 V', '60', 'oc'],
  ['PF', 'French Polynesia', '法屬玻里尼西亞', 'CE', 220, 220, '220 V', '60', 'oc'],
  ['NC', 'New Caledonia', '新喀里多尼亞', 'CF', 220, 220, '220 V', '50', 'oc'],

  ['AE', 'United Arab Emirates', '阿聯酋（杜拜）', 'G', 230, 230, '230 V', '50', 'me'],
  ['SA', 'Saudi Arabia', '沙烏地阿拉伯', 'G', 230, 230, '230 V', '60', 'me', 'noteSA'],
  ['QA', 'Qatar', '卡達', 'G', 240, 240, '240 V', '50', 'me'],
  ['OM', 'Oman', '阿曼', 'G', 240, 240, '240 V', '50', 'me'],
  ['KW', 'Kuwait', '科威特', 'G', 240, 240, '240 V', '50', 'me'],
  ['BH', 'Bahrain', '巴林', 'G', 230, 230, '230 V', '50', 'me'],
  ['JO', 'Jordan', '約旦', 'CDFG', 230, 230, '230 V', '50', 'me'],
  ['IL', 'Israel', '以色列', 'CH', 230, 230, '230 V', '50', 'me'],
  ['LB', 'Lebanon', '黎巴嫩', 'ABCG', 230, 230, '230 V', '50', 'me'],
  ['IQ', 'Iraq', '伊拉克', 'CDG', 230, 230, '230 V', '50', 'me'],
  ['IR', 'Iran', '伊朗', 'CF', 230, 230, '230 V', '50', 'me'],

  ['EG', 'Egypt', '埃及', 'CF', 220, 220, '220 V', '50', 'af'],
  ['MA', 'Morocco', '摩洛哥', 'CE', 220, 220, '220 V', '50', 'af'],
  ['TN', 'Tunisia', '突尼西亞', 'CE', 230, 230, '230 V', '50', 'af'],
  ['DZ', 'Algeria', '阿爾及利亞', 'CF', 230, 230, '230 V', '50', 'af'],
  ['ZA', 'South Africa', '南非', 'CMN', 230, 230, '230 V', '50', 'af'],
  ['KE', 'Kenya', '肯亞', 'G', 240, 240, '240 V', '50', 'af'],
  ['TZ', 'Tanzania', '坦尚尼亞', 'DG', 230, 230, '230 V', '50', 'af'],
  ['UG', 'Uganda', '烏干達', 'G', 240, 240, '240 V', '50', 'af'],
  ['RW', 'Rwanda', '盧安達', 'CJ', 230, 230, '230 V', '50', 'af'],
  ['ET', 'Ethiopia', '衣索比亞', 'CF', 220, 220, '220 V', '50', 'af'],
  ['MU', 'Mauritius', '模里西斯', 'CG', 230, 230, '230 V', '50', 'af'],
  ['SC', 'Seychelles', '塞席爾', 'G', 240, 240, '240 V', '50', 'af'],
  ['MG', 'Madagascar', '馬達加斯加', 'CE', 220, 220, '220 V', '50', 'af'],
  ['NA', 'Namibia', '納米比亞', 'DM', 220, 220, '220 V', '50', 'af'],
  ['BW', 'Botswana', '波札那', 'DG', 230, 230, '230 V', '50', 'af'],
  ['ZW', 'Zimbabwe', '辛巴威', 'DG', 220, 220, '220 V', '50', 'af'],
  ['NG', 'Nigeria', '奈及利亞', 'DG', 230, 230, '230 V', '50', 'af'],
  ['GH', 'Ghana', '迦納', 'DG', 230, 230, '230 V', '50', 'af'],
  ['SN', 'Senegal', '塞內加爾', 'CE', 230, 230, '230 V', '50', 'af'],
  ['CI', "Côte d'Ivoire", '象牙海岸', 'CE', 220, 220, '220 V', '50', 'af'],
  ['RE', 'Réunion', '留尼旺', 'CE', 230, 230, '230 V', '50', 'af'],
  ['CV', 'Cabo Verde', '維德角', 'CF', 230, 230, '230 V', '50', 'af']
];

const COUNTRIES = RAW_COUNTRIES.map(([code, en, zhTW, plugsStr, vMin, vMax, vLabel, hz, region, note]) => ({
  code,
  en,
  zhTW,
  plugs: [...plugsStr],
  vMin,
  vMax,
  vLabel,
  hz,
  region,
  note: note || ''
}));

const COUNTRY_BY_CODE = Object.fromEntries(COUNTRIES.map(c => [c.code, c]));

const displayNamesCache = new Map();
function getCountryName(countryOrCode, lang) {
  const c = typeof countryOrCode === 'string' ? COUNTRY_BY_CODE[countryOrCode] : countryOrCode;
  if (!c) return String(countryOrCode || '');
  if (lang === 'zh-TW') return c.zhTW;
  if (lang === 'en') return c.en;
  if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
    try {
      if (!displayNamesCache.has(lang)) {
        displayNamesCache.set(lang, new Intl.DisplayNames([lang], { type: 'region' }));
      }
      const localized = displayNamesCache.get(lang).of(c.code);
      if (localized && localized !== c.code) return localized;
    } catch {}
  }
  return c.en;
}

if (typeof module !== 'undefined') {
  module.exports = { PLUG_SPECS, TRIP_PRESETS, HOME_BY_LOCALE, COUNTRIES, COUNTRY_BY_CODE, getCountryName };
}
