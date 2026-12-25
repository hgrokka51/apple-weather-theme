// Apple Weather-inspired Paired Dark & Light Palettes (30 Total, WCAG AA Verified)
// - All 5 core seeds are strictly opaque 6-digit #rrggbb per Antigravity theme schema.
// - High-visibility UI surfaces: opaque sidebar, card >= 95% (dark) / 98% (light),
//   crisp border & cardBorder hairlines so buttons/modals (e.g. "新建项目") stay sharp.

const SYNTAX_DARK_DAY_COOL = {
  comment: '#C7DDF5',
  punctuation: '#D8E9FA',
  property: '#B8E8FF',
  deleted: '#FFC2C2',
  inserted: '#A3F7CE',
  tag: '#B8E8FF',
  constant: '#FFEFA6',
  number: '#FFD19E',
  string: '#A8F5CD',
  attrName: '#C9E2FF',
  builtin: '#A8F0FF',
  operator: '#E4F0FC',
  variable: '#F5FAFF',
  attrValue: '#C4F5FF',
  keyword: '#E2D4FF',
  function: '#B8DDFF',
  className: '#FFE580',
  regex: '#FFC9E3',
};

const SYNTAX_DARK_DAY_SLATE = {
  comment: '#C9D8E8',
  punctuation: '#DCE6F0',
  property: '#B8E3FF',
  deleted: '#FFC4C4',
  inserted: '#A6F5CE',
  tag: '#B8E3FF',
  constant: '#FFECA3',
  number: '#FFD3A3',
  string: '#A8F5CD',
  attrName: '#CBE0F7',
  builtin: '#ADEBFF',
  operator: '#E3ECF5',
  variable: '#F4F8FC',
  attrValue: '#C7F2FF',
  keyword: '#DFD2FF',
  function: '#B8D9FA',
  className: '#FFE68A',
  regex: '#FFC9E3',
};

const SYNTAX_DARK_NIGHT_COOL = {
  comment: '#92ABC9',
  punctuation: '#AFC4DB',
  property: '#82D6FC',
  deleted: '#FCA8A8',
  inserted: '#8BF2B0',
  tag: '#82D6FC',
  constant: '#FDE896',
  number: '#FDC07E',
  string: '#8BF2B0',
  attrName: '#9AC9FD',
  builtin: '#70EBFA',
  operator: '#CBE0F2',
  variable: '#EEF5FC',
  attrValue: '#ADF4FC',
  keyword: '#CCBDFE',
  function: '#74B4FD',
  className: '#FDD863',
  regex: '#F9B0D8',
};

const SYNTAX_DARK_TWILIGHT = {
  comment: '#C5ADC7',
  punctuation: '#D9C6DC',
  property: '#A8D4FF',
  deleted: '#FFB5C2',
  inserted: '#9CF5C4',
  tag: '#FFB8B8',
  constant: '#FFE89E',
  number: '#FFCCA3',
  string: '#A8F5D4',
  attrName: '#FFD4EC',
  builtin: '#9AE3FF',
  operator: '#EBDAED',
  variable: '#FAF2F8',
  attrValue: '#FFEBA8',
  keyword: '#FFC0E3',
  function: '#A8D1FF',
  className: '#FFDF7D',
  regex: '#FFC499',
};

const SYNTAX_LIGHT_COOL = {
  comment: '#4B627D',
  punctuation: '#4A5F78',
  property: '#0369A1',
  deleted: '#B91C1C',
  inserted: '#047857',
  tag: '#0369A1',
  constant: '#9A3412',
  number: '#B45309',
  string: '#047857',
  attrName: '#1D4ED8',
  builtin: '#0E7490',
  operator: '#334155',
  variable: '#0F172A',
  attrValue: '#0F766E',
  keyword: '#6D28D9',
  function: '#1D4ED8',
  className: '#A16207',
  regex: '#BE185D',
};

const SYNTAX_LIGHT_TWILIGHT = {
  comment: '#6B526E',
  punctuation: '#5C4B61',
  property: '#1D4ED8',
  deleted: '#BE123C',
  inserted: '#047857',
  tag: '#B91C1C',
  constant: '#9A3412',
  number: '#B45309',
  string: '#047857',
  attrName: '#9D174D',
  builtin: '#0E7490',
  operator: '#3F2D46',
  variable: '#1E152A',
  attrValue: '#92400E',
  keyword: '#7E22CE',
  function: '#1D4ED8',
  className: '#A16207',
  regex: '#C2410C',
};

export const CONDITION_META = {
  'clear-day': { labelZh: '晴朗白天', labelEn: 'Clear Day', icon: '☀️', isDay: true },
  'golden-hour': { labelZh: '日出日落', labelEn: 'Golden Hour', icon: '🌅', isDay: true },
  'partly-cloudy-day': { labelZh: '多云白天', labelEn: 'Partly Cloudy Day', icon: '⛅', isDay: true },
  'overcast-day': { labelZh: '阴天白天', labelEn: 'Overcast Day', icon: '☁️', isDay: true },
  'fog-day': { labelZh: '白昼雾霭', labelEn: 'Foggy Day', icon: '🌫️', isDay: true },
  'rain-day': { labelZh: '白昼降雨', labelEn: 'Rainy Day', icon: '🌧️', isDay: true },
  'thunderstorm-day': { labelZh: '白昼雷暴', labelEn: 'Thunderstorm Day', icon: '⛈️', isDay: true },
  'snow-day': { labelZh: '白昼降雪', labelEn: 'Snowy Day', icon: '🌨️', isDay: true },
  'clear-night': { labelZh: '晴朗星空', labelEn: 'Clear Night', icon: '🌌', isDay: false },
  'partly-cloudy-night': { labelZh: '多云夜晚', labelEn: 'Partly Cloudy Night', icon: '☁️🌙', isDay: false },
  'overcast-night': { labelZh: '阴天夜晚', labelEn: 'Overcast Night', icon: '☁️', isDay: false },
  'fog-night': { labelZh: '夜间薄雾', labelEn: 'Foggy Night', icon: '🌫️', isDay: false },
  'rain-night': { labelZh: '雨夜', labelEn: 'Rainy Night', icon: '🌧️', isDay: false },
  'thunderstorm-night': { labelZh: '夜间雷暴', labelEn: 'Thunderstorm Night', icon: '⛈️', isDay: false },
  'snow-night': { labelZh: '雪夜', labelEn: 'Snowy Night', icon: '❄️', isDay: false },
};

export const PREVIEW_ALIASES = {
  rain: 'rain-day',
  overcast: 'overcast-day',
  fog: 'fog-day',
  snow: 'snow-day',
  thunderstorm: 'thunderstorm-night',
  storm: 'thunderstorm-night',
  'heavy-rain': 'thunderstorm-night',
  sunset: 'golden-hour',
  sunrise: 'golden-hour',
  clear: 'clear-day',
  cloudy: 'partly-cloudy-day',
  night: 'clear-night',
};

// === 15 Dark Mode Palettes (High-opacity cards & opaque sidebar) ===
export const PALETTES_DARK = {
  'clear-day': {
    chatOpacity: 0.44,
    seeds: {
      background: '#1A4E8A',
      foreground: '#FFFFFF',
      primary: '#7CC6FF',
      primaryForeground: '#061B36',
      codeForeground: '#D2EFFF',
      sidebar: '#123A6B',
      card: '#154075F2',
      homeGlow: '#78C8FF4A',
      border: '#CBE8FF66',
      cardBorder: '#DDF2FF7A',
      link: '#B8E3FF',
      success: '#9EF7CC',
      warning: '#FFE580',
      error: '#FFC2C2',
      sidebarStrong: '#0F325C',
      cardStrong: '#133B6B',
      borderStrong: '#CBE8FF94',
      cardBorderStrong: '#DDF2FFA8',
    },
    syntax: { ...SYNTAX_DARK_DAY_COOL },
    sky: {
      home: ['#145CB6', '#2880DB', '#52A5F0', '#2E72BF', '#1A4E8A'],
      chat: ['#17539E', '#246FC4', '#1E5BA3', '#1A4E8A'],
      sunCore: '#FFFDF2',
      sunMid: '#FFE694',
      sunOuter: '#84CBFF',
    },
  },

  'golden-hour': {
    chatOpacity: 0.42,
    seeds: {
      background: '#1D1930',
      foreground: '#FCF5F9',
      primary: '#FFA97E',
      primaryForeground: '#211118',
      codeForeground: '#FFD8B8',
      sidebar: '#151224',
      card: '#2A2140F2',
      homeGlow: '#FF986E4A',
      border: '#FFC9AD66',
      cardBorder: '#FFD6EA7A',
      link: '#A8D4FF',
      success: '#9CF5C4',
      warning: '#FFE27D',
      error: '#FFB3C2',
      sidebarStrong: '#120F20',
      cardStrong: '#271E3C',
      borderStrong: '#FFC9AD94',
      cardBorderStrong: '#FFD6EAA8',
    },
    syntax: { ...SYNTAX_DARK_TWILIGHT },
    sky: {
      home: ['#1B2452', '#3D3E78', '#875175', '#CE746A', '#EBA26E', '#1D1930'],
      chat: ['#1A1B38', '#332A52', '#472E47', '#1D1930'],
      sunCore: '#FFF8DF',
      sunMid: '#FFC07A',
      sunOuter: '#E8767E',
    },
  },

  'partly-cloudy-day': {
    chatOpacity: 0.44,
    seeds: {
      background: '#1E4A7A',
      foreground: '#FFFFFF',
      primary: '#80C4FF',
      primaryForeground: '#071B33',
      codeForeground: '#D2EFFF',
      sidebar: '#15365C',
      card: '#183F6BF2',
      homeGlow: '#82C7FF42',
      border: '#CCE6FF66',
      cardBorder: '#E0F1FF7A',
      link: '#B8E3FF',
      success: '#9EF7CC',
      warning: '#FFE580',
      error: '#FFC2C2',
      sidebarStrong: '#122E50',
      cardStrong: '#163B63',
      borderStrong: '#CCE6FF94',
      cardBorderStrong: '#E0F1FFA8',
    },
    syntax: { ...SYNTAX_DARK_DAY_COOL },
    sky: {
      home: ['#1D5CA8', '#357BC7', '#61A2E0', '#31659E', '#1E4A7A'],
      chat: ['#1B4A82', '#28609E', '#225285', '#1E4A7A'],
      sunCore: '#FFFBF0',
      sunMid: '#FFE38C',
      sunOuter: '#93CDFF',
    },
  },

  'overcast-day': {
    chatOpacity: 0.42,
    seeds: {
      background: '#2C3D4F',
      foreground: '#F7FAFD',
      primary: '#98C4ED',
      primaryForeground: '#0C1A29',
      codeForeground: '#D2E8FF',
      sidebar: '#202D3C',
      card: '#243547F2',
      homeGlow: '#A5C0D938',
      border: '#DCE7F266',
      cardBorder: '#EBF2F878',
      link: '#B8E0FF',
      success: '#9EF5C8',
      warning: '#FFE580',
      error: '#FFC2C2',
      sidebarStrong: '#1B2734',
      cardStrong: '#223142',
      borderStrong: '#DCE7F294',
      cardBorderStrong: '#EBF2F8A8',
    },
    syntax: { ...SYNTAX_DARK_DAY_SLATE },
    sky: {
      home: ['#4C6278', '#647B92', '#7E94AA', '#465B70', '#2C3D4F'],
      chat: ['#334659', '#41566B', '#35485C', '#2C3D4F'],
    },
  },

  'fog-day': {
    chatOpacity: 0.40,
    seeds: {
      background: '#2E404F',
      foreground: '#F7FBFD',
      primary: '#9EC8E5',
      primaryForeground: '#0C1B26',
      codeForeground: '#D2ECFC',
      sidebar: '#212F3B',
      card: '#253747F2',
      homeGlow: '#B8D0DF38',
      border: '#DCE8F066',
      cardBorder: '#ECF3F778',
      link: '#B8E3FF',
      success: '#9EF5C8',
      warning: '#FFE68A',
      error: '#FFC4C4',
      sidebarStrong: '#1C2833',
      cardStrong: '#223342',
      borderStrong: '#DCE8F094',
      cardBorderStrong: '#ECF3F7A8',
    },
    syntax: { ...SYNTAX_DARK_DAY_SLATE },
    sky: {
      home: ['#546B7D', '#6D8596', '#8BA1B0', '#4A5F70', '#2E404F'],
      chat: ['#354959', '#455B6B', '#384C5C', '#2E404F'],
    },
  },

  'rain-day': {
    chatOpacity: 0.42,
    seeds: {
      background: '#223548',
      foreground: '#F5FAFE',
      primary: '#80BFF2',
      primaryForeground: '#081826',
      codeForeground: '#C9E8FF',
      sidebar: '#192838',
      card: '#1C2F42F2',
      homeGlow: '#78AFDE3B',
      border: '#CBE0F566',
      cardBorder: '#DCECFB78',
      link: '#B0DFFF',
      success: '#97F5C6',
      warning: '#FFE27A',
      error: '#FFBCBC',
      sidebarStrong: '#152230',
      cardStrong: '#1A2B3D',
      borderStrong: '#CBE0F594',
      cardBorderStrong: '#DCECFBA8',
    },
    syntax: { ...SYNTAX_DARK_DAY_SLATE },
    sky: {
      home: ['#354B63', '#49627B', '#5D7791', '#34495E', '#223548'],
      chat: ['#263B50', '#334B63', '#2A3F54', '#223548'],
    },
  },

  'thunderstorm-day': {
    chatOpacity: 0.44,
    seeds: {
      background: '#1B2534',
      foreground: '#F2F6FC',
      primary: '#9EA8FF',
      primaryForeground: '#0C1024',
      codeForeground: '#D2DAFF',
      sidebar: '#141B27',
      card: '#1E2A3DF2',
      homeGlow: '#8D9DF53B',
      border: '#C4D2F066',
      cardBorder: '#D8E2F878',
      link: '#A8D4FF',
      success: '#8EF2C0',
      warning: '#FFE37A',
      error: '#FFB3C0',
      sidebarStrong: '#101620',
      cardStrong: '#1B2638',
      borderStrong: '#C4D2F094',
      cardBorderStrong: '#D8E2F8A8',
    },
    syntax: {
      ...SYNTAX_DARK_NIGHT_COOL,
      comment: '#A3B5CE',
      keyword: '#D0C4FF',
      function: '#9AB2FF',
    },
    sky: {
      home: ['#243042', '#334257', '#425268', '#273447', '#1B2534'],
      chat: ['#1E293A', '#28364A', '#202C3D', '#1B2534'],
    },
  },

  'snow-day': {
    chatOpacity: 0.42,
    seeds: {
      background: '#264363',
      foreground: '#FFFFFF',
      primary: '#A8D9FF',
      primaryForeground: '#081B2E',
      codeForeground: '#D9F1FF',
      sidebar: '#1C334C',
      card: '#203B59F2',
      homeGlow: '#AEDDFF42',
      border: '#D6EDFF66',
      cardBorder: '#E8F5FF7A',
      link: '#C2E8FF',
      success: '#A1F7CE',
      warning: '#FFE68A',
      error: '#FFC4C4',
      sidebarStrong: '#182C42',
      cardStrong: '#1D3652',
      borderStrong: '#D6EDFF94',
      cardBorderStrong: '#E8F5FFA8',
    },
    syntax: { ...SYNTAX_DARK_DAY_COOL },
    sky: {
      home: ['#466D96', '#648DB8', '#86ADD4', '#40648A', '#264363'],
      chat: ['#2D4D70', '#3C6087', '#315275', '#264363'],
    },
  },

  'clear-night': {
    chatOpacity: 0.46,
    seeds: {
      background: '#060B18',
      foreground: '#EFF5FD',
      primary: '#7EB8FC',
      primaryForeground: '#050D1C',
      codeForeground: '#ADDFFF',
      sidebar: '#080F20',
      card: '#111C34F2',
      homeGlow: '#5C9BFF38',
      border: '#99C7FD66',
      cardBorder: '#C4DFFE7A',
      link: '#82D6FC',
      success: '#74EDBC',
      warning: '#FDD863',
      error: '#FCA8A8',
      sidebarStrong: '#060C1A',
      cardStrong: '#0F1A30',
      borderStrong: '#99C7FD94',
      cardBorderStrong: '#C4DFFEA8',
    },
    syntax: { ...SYNTAX_DARK_NIGHT_COOL },
    sky: {
      home: ['#030712', '#08132B', '#11234A', '#0B1733', '#060B18'],
      chat: ['#040914', '#0A1630', '#081126', '#060B18'],
    },
  },

  'partly-cloudy-night': {
    chatOpacity: 0.44,
    seeds: {
      background: '#0A1224',
      foreground: '#EEF4FC',
      primary: '#82BBF9',
      primaryForeground: '#06101F',
      codeForeground: '#B0DCFF',
      sidebar: '#091022',
      card: '#15223DF2',
      homeGlow: '#6FA9E836',
      border: '#9AC7FD66',
      cardBorder: '#C4DFFE78',
      link: '#82D6FC',
      success: '#74EDBC',
      warning: '#FDD863',
      error: '#FCA8A8',
      sidebarStrong: '#070D1B',
      cardStrong: '#131F38',
      borderStrong: '#9AC7FD94',
      cardBorderStrong: '#C4DFFEA8',
    },
    syntax: { ...SYNTAX_DARK_NIGHT_COOL },
    sky: {
      home: ['#070F22', '#101F40', '#1B3159', '#101C36', '#0A1224'],
      chat: ['#081020', '#101E3B', '#0D172E', '#0A1224'],
    },
  },

  'overcast-night': {
    chatOpacity: 0.40,
    seeds: {
      background: '#0E1521',
      foreground: '#ECF2F8',
      primary: '#8EB7E0',
      primaryForeground: '#08111B',
      codeForeground: '#B8DAFA',
      sidebar: '#0B111C',
      card: '#1A2638F2',
      homeGlow: '#82A0C22E',
      border: '#C4D2E361',
      cardBorder: '#DAE5F073',
      link: '#96C9FD',
      success: '#86F0B4',
      warning: '#FDE068',
      error: '#FCA8A8',
      sidebarStrong: '#090E17',
      cardStrong: '#172233',
      borderStrong: '#C4D2E394',
      cardBorderStrong: '#DAE5F0A8',
    },
    syntax: { ...SYNTAX_DARK_NIGHT_COOL, comment: '#99AABF' },
    sky: {
      home: ['#121B2B', '#1C283C', '#24334A', '#151E2E', '#0E1521'],
      chat: ['#101826', '#182436', '#141D2B', '#0E1521'],
    },
  },

  'fog-night': {
    chatOpacity: 0.40,
    seeds: {
      background: '#101822',
      foreground: '#EDF3F8',
      primary: '#93BDD9',
      primaryForeground: '#09121A',
      codeForeground: '#BBDFF5',
      sidebar: '#0C131C',
      card: '#1D2A3AF2',
      homeGlow: '#9AB8CF30',
      border: '#C9D8E561',
      cardBorder: '#DFEAF275',
      link: '#96C9FD',
      success: '#86F0B4',
      warning: '#FDE68A',
      error: '#FCA8A8',
      sidebarStrong: '#0A1017',
      cardStrong: '#1A2635',
      borderStrong: '#C9D8E594',
      cardBorderStrong: '#DFEAF2A8',
    },
    syntax: { ...SYNTAX_DARK_NIGHT_COOL, comment: '#9CAEC0' },
    sky: {
      home: ['#17222F', '#223142', '#2D3F52', '#192533', '#101822'],
      chat: ['#131D29', '#1D2B3B', '#17222E', '#101822'],
    },
  },

  'rain-night': {
    chatOpacity: 0.44,
    seeds: {
      background: '#0A1320',
      foreground: '#ECF3FA',
      primary: '#72B8F0',
      primaryForeground: '#06111D',
      codeForeground: '#A3DBFF',
      sidebar: '#08101C',
      card: '#142338F2',
      homeGlow: '#5C9ED938',
      border: '#93C5FD66',
      cardBorder: '#BAE6FD78',
      link: '#82D6FC',
      success: '#74EDBC',
      warning: '#FDD863',
      error: '#FCA8A8',
      sidebarStrong: '#060C15',
      cardStrong: '#122033',
      borderStrong: '#93C5FD94',
      cardBorderStrong: '#BAE6FDA8',
    },
    syntax: { ...SYNTAX_DARK_NIGHT_COOL },
    sky: {
      home: ['#0E1A2C', '#172942', '#213854', '#111E30', '#0A1320'],
      chat: ['#0C1626', '#132338', '#0F1C2E', '#0A1320'],
    },
  },

  'thunderstorm-night': {
    chatOpacity: 0.46,
    seeds: {
      background: '#090D18',
      foreground: '#EEF2FC',
      primary: '#9F9EFA',
      primaryForeground: '#090B1A',
      codeForeground: '#C4C2FF',
      sidebar: '#070B14',
      card: '#141B30F2',
      homeGlow: '#8B8CF83B',
      border: '#A5B4FC66',
      cardBorder: '#C7D2FE7A',
      link: '#9AC9FD',
      success: '#74EDBC',
      warning: '#FDE047',
      error: '#FDA8B4',
      sidebarStrong: '#05080F',
      cardStrong: '#12182B',
      borderStrong: '#A5B4FC94',
      cardBorderStrong: '#C7D2FEA8',
    },
    syntax: {
      ...SYNTAX_DARK_NIGHT_COOL,
      comment: '#97A1C0',
      keyword: '#C9BCFF',
      function: '#8B96FA',
    },
    sky: {
      home: ['#0C1020', '#151B32', '#1F2642', '#101526', '#090D18'],
      chat: ['#0A0E1B', '#12182C', '#0E1222', '#090D18'],
    },
  },

  'snow-night': {
    chatOpacity: 0.42,
    seeds: {
      background: '#0D182A',
      foreground: '#F1F7FD',
      primary: '#9BD4FF',
      primaryForeground: '#081524',
      codeForeground: '#C7EAFF',
      sidebar: '#091220',
      card: '#192944F2',
      homeGlow: '#A5DCFF3B',
      border: '#BAE6FD66',
      cardBorder: '#E0F2FE7A',
      link: '#96C9FD',
      success: '#8BF2B0',
      warning: '#FDE68A',
      error: '#FCA8A8',
      sidebarStrong: '#080F1C',
      cardStrong: '#17263F',
      borderStrong: '#BAE6FD94',
      cardBorderStrong: '#E0F2FEA8',
    },
    syntax: { ...SYNTAX_DARK_NIGHT_COOL, comment: '#9BB4D0' },
    sky: {
      home: ['#142540', '#1F375C', '#2D4B76', '#162844', '#0D182A'],
      chat: ['#101E35', '#192D4D', '#14233C', '#0D182A'],
    },
  },
};

// === 15 Light Mode Palettes (Paired for top-left Light/Dark switcher; crisp high-opacity cards) ===
export const PALETTES_LIGHT = {
  'clear-day': {
    chatOpacity: 0.34,
    seeds: {
      background: '#EBF3FC',
      foreground: '#0B1B33',
      primary: '#0066CC',
      primaryForeground: '#FFFFFF',
      codeForeground: '#0A4B8F',
      sidebar: '#F7FAFE',
      card: '#FFFFFFFA',
      homeGlow: '#52A8FF33',
      border: '#1E3A5F42',
      cardBorder: '#1E3A5F52',
      link: '#0369A1',
      success: '#047857',
      warning: '#A16207',
      error: '#B91C1C',
      sidebarStrong: '#F0F6FD',
      cardStrong: '#FFFFFF',
      borderStrong: '#1E3A5F66',
      cardBorderStrong: '#1E3A5F7A',
    },
    syntax: { ...SYNTAX_LIGHT_COOL },
    sky: {
      home: ['#3E92EB', '#6CB4FA', '#A8D6FF', '#D5EBFF', '#EBF3FC'],
      chat: ['#B8DCFA', '#D3EAFF', '#E3F0FC', '#EBF3FC'],
      sunCore: '#FFFFFF',
      sunMid: '#FFE89E',
      sunOuter: '#9AD4FF',
    },
  },

  'golden-hour': {
    chatOpacity: 0.32,
    seeds: {
      background: '#F6EFF2',
      foreground: '#1E152A',
      primary: '#C04A38',
      primaryForeground: '#FFFFFF',
      codeForeground: '#8A2E4B',
      sidebar: '#FBF7F9',
      card: '#FFFFFFFA',
      homeGlow: '#FF9A6C30',
      border: '#4A2C4042',
      cardBorder: '#4A2C4052',
      link: '#1D4ED8',
      success: '#047857',
      warning: '#A16207',
      error: '#B91C1C',
      sidebarStrong: '#F7EEF2',
      cardStrong: '#FFFFFF',
      borderStrong: '#4A2C4066',
      cardBorderStrong: '#4A2C407A',
    },
    syntax: { ...SYNTAX_LIGHT_TWILIGHT },
    sky: {
      home: ['#6D65A8', '#B87A96', '#EB9E82', '#F8C9A6', '#F6EFF2'],
      chat: ['#E8CDD5', '#F3DED9', '#F6E8EC', '#F6EFF2'],
      sunCore: '#FFFDF5',
      sunMid: '#FFCA8A',
      sunOuter: '#F29A94',
    },
  },

  'partly-cloudy-day': {
    chatOpacity: 0.32,
    seeds: {
      background: '#EDF3FA',
      foreground: '#0D1E36',
      primary: '#0B63C7',
      primaryForeground: '#FFFFFF',
      codeForeground: '#0A4B8F',
      sidebar: '#F7FAFE',
      card: '#FFFFFFFA',
      homeGlow: '#7EC0FF2E',
      border: '#1E3A5F42',
      cardBorder: '#1E3A5F52',
      link: '#0369A1',
      success: '#047857',
      warning: '#A16207',
      error: '#B91C1C',
      sidebarStrong: '#F0F6FC',
      cardStrong: '#FFFFFF',
      borderStrong: '#1E3A5F66',
      cardBorderStrong: '#1E3A5F7A',
    },
    syntax: { ...SYNTAX_LIGHT_COOL },
    sky: {
      home: ['#5B9FE3', '#8ABEEB', '#BCD9F5', '#DCEBFA', '#EDF3FA'],
      chat: ['#C9E1F5', '#DCECF8', '#E5F0F9', '#EDF3FA'],
      sunCore: '#FFFFFF',
      sunMid: '#FFEBA8',
      sunOuter: '#AAD8FF',
    },
  },

  'overcast-day': {
    chatOpacity: 0.30,
    seeds: {
      background: '#EDF2F7',
      foreground: '#131B29',
      primary: '#2B5B94',
      primaryForeground: '#FFFFFF',
      codeForeground: '#1B497A',
      sidebar: '#F8FAFC',
      card: '#FFFFFFFA',
      homeGlow: '#94AEC729',
      border: '#243B5342',
      cardBorder: '#243B5352',
      link: '#0369A1',
      success: '#047857',
      warning: '#A16207',
      error: '#B91C1C',
      sidebarStrong: '#F1F5F9',
      cardStrong: '#FFFFFF',
      borderStrong: '#243B5366',
      cardBorderStrong: '#243B537A',
    },
    syntax: { ...SYNTAX_LIGHT_COOL },
    sky: {
      home: ['#8CA1B5', '#ABBCC9', '#C8D6E0', '#DEE7EE', '#EDF2F7'],
      chat: ['#CFDADF', '#DDE5EC', '#E6ECF2', '#EDF2F7'],
    },
  },

  'fog-day': {
    chatOpacity: 0.28,
    seeds: {
      background: '#EEF3F6',
      foreground: '#131E26',
      primary: '#2F6080',
      primaryForeground: '#FFFFFF',
      codeForeground: '#1B4D6B',
      sidebar: '#F8FAFC',
      card: '#FFFFFFFA',
      homeGlow: '#A5BFCB26',
      border: '#29405242',
      cardBorder: '#29405252',
      link: '#0369A1',
      success: '#047857',
      warning: '#A16207',
      error: '#B91C1C',
      sidebarStrong: '#F0F5F8',
      cardStrong: '#FFFFFF',
      borderStrong: '#29405266',
      cardBorderStrong: '#2940527A',
    },
    syntax: { ...SYNTAX_LIGHT_COOL },
    sky: {
      home: ['#9BB0BF', '#B9CBD6', '#D4E0E8', '#E3EBEF', '#EEF3F6'],
      chat: ['#D5E0E6', '#E1EAEF', '#E8EFF3', '#EEF3F6'],
    },
  },

  'rain-day': {
    chatOpacity: 0.34,
    seeds: {
      background: '#E9F0F7',
      foreground: '#0F1C2E',
      primary: '#195CA8',
      primaryForeground: '#FFFFFF',
      codeForeground: '#0D4785',
      sidebar: '#F6F9FC',
      card: '#FFFFFFFA',
      homeGlow: '#6E9AC42E',
      border: '#1E3A5F42',
      cardBorder: '#1E3A5F52',
      link: '#0369A1',
      success: '#047857',
      warning: '#A16207',
      error: '#B91C1C',
      sidebarStrong: '#EEF4FA',
      cardStrong: '#FFFFFF',
      borderStrong: '#1E3A5F66',
      cardBorderStrong: '#1E3A5F7A',
    },
    syntax: { ...SYNTAX_LIGHT_COOL },
    sky: {
      home: ['#68829C', '#89A1B8', '#B1C4D6', '#D2DFEB', '#E9F0F7'],
      chat: ['#BFD0E0', '#D1DEEB', '#DFEAf3', '#E9F0F7'],
    },
  },

  'thunderstorm-day': {
    chatOpacity: 0.36,
    seeds: {
      background: '#EAEDF5',
      foreground: '#121829',
      primary: '#3B5CCC',
      primaryForeground: '#FFFFFF',
      codeForeground: '#2E3FA8',
      sidebar: '#F5F7FB',
      card: '#FFFFFFFA',
      homeGlow: '#7A8CE030',
      border: '#25315242',
      cardBorder: '#25315254',
      link: '#1D4ED8',
      success: '#047857',
      warning: '#A16207',
      error: '#B91C1C',
      sidebarStrong: '#ECEFF7',
      cardStrong: '#FFFFFF',
      borderStrong: '#25315266',
      cardBorderStrong: '#2531527A',
    },
    syntax: { ...SYNTAX_LIGHT_COOL, keyword: '#5B21B6', function: '#3730A3' },
    sky: {
      home: ['#4E5E75', '#6C7D94', '#9BA9BD', '#C7D1DE', '#EAEDF5'],
      chat: ['#B8C2D4', '#CDD6E4', '#DDE3EE', '#EAEDF5'],
    },
  },

  'snow-day': {
    chatOpacity: 0.32,
    seeds: {
      background: '#ECF4FC',
      foreground: '#0E2036',
      primary: '#0F62B5',
      primaryForeground: '#FFFFFF',
      codeForeground: '#0A4B8F',
      sidebar: '#F8FBFE',
      card: '#FFFFFFFA',
      homeGlow: '#93CCFF30',
      border: '#1E3F6342',
      cardBorder: '#1E3F6352',
      link: '#0369A1',
      success: '#047857',
      warning: '#A16207',
      error: '#B91C1C',
      sidebarStrong: '#F0F6FC',
      cardStrong: '#FFFFFF',
      borderStrong: '#1E3F6366',
      cardBorderStrong: '#1E3F637A',
    },
    syntax: { ...SYNTAX_LIGHT_COOL },
    sky: {
      home: ['#7BA6CE', '#A6C7E6', '#CCE2F5', '#E0EEFA', '#ECF4FC'],
      chat: ['#C9DFF2', '#DCEAF7', '#E5F0FA', '#ECF4FC'],
    },
  },

  'clear-night': {
    chatOpacity: 0.34,
    seeds: {
      background: '#E8EEF7',
      foreground: '#0C172B',
      primary: '#2356B8',
      primaryForeground: '#FFFFFF',
      codeForeground: '#17408C',
      sidebar: '#F5F8FC',
      card: '#FFFFFFFA',
      homeGlow: '#6A97EB2E',
      border: '#1E355E42',
      cardBorder: '#1E355E54',
      link: '#1D4ED8',
      success: '#047857',
      warning: '#A16207',
      error: '#B91C1C',
      sidebarStrong: '#ECF1F9',
      cardStrong: '#FFFFFF',
      borderStrong: '#1E355E66',
      cardBorderStrong: '#1E355E7A',
    },
    syntax: { ...SYNTAX_LIGHT_COOL },
    sky: {
      home: ['#243B6E', '#4A68A1', '#8EA8D6', '#C8D8F0', '#E8EEF7'],
      chat: ['#B6C8E8', '#CFDCEF', '#DEE7F4', '#E8EEF7'],
    },
  },

  'partly-cloudy-night': {
    chatOpacity: 0.32,
    seeds: {
      background: '#EAEEF6',
      foreground: '#0F1A2E',
      primary: '#275CB5',
      primaryForeground: '#FFFFFF',
      codeForeground: '#17408C',
      sidebar: '#F6F8FC',
      card: '#FFFFFFFA',
      homeGlow: '#7CA3DE2B',
      border: '#1F355942',
      cardBorder: '#1F355952',
      link: '#1D4ED8',
      success: '#047857',
      warning: '#A16207',
      error: '#B91C1C',
      sidebarStrong: '#EDF1F8',
      cardStrong: '#FFFFFF',
      borderStrong: '#1F355966',
      cardBorderStrong: '#1F35597A',
    },
    syntax: { ...SYNTAX_LIGHT_COOL },
    sky: {
      home: ['#384F7D', '#627AA6', '#A1B6D9', '#CFDCEE', '#EAEEF6'],
      chat: ['#C0CEE6', '#D5DFEF', '#E1E8F3', '#EAEEF6'],
    },
  },

  'overcast-night': {
    chatOpacity: 0.30,
    seeds: {
      background: '#ECEFF4',
      foreground: '#141B26',
      primary: '#355A8A',
      primaryForeground: '#FFFFFF',
      codeForeground: '#1E4675',
      sidebar: '#F7F9FB',
      card: '#FFFFFFFA',
      homeGlow: '#8DA0BA26',
      border: '#2A384D42',
      cardBorder: '#2A384D52',
      link: '#1D4ED8',
      success: '#047857',
      warning: '#A16207',
      error: '#B91C1C',
      sidebarStrong: '#EFF2F6',
      cardStrong: '#FFFFFF',
      borderStrong: '#2A384D66',
      cardBorderStrong: '#2A384D7A',
    },
    syntax: { ...SYNTAX_LIGHT_COOL },
    sky: {
      home: ['#536278', '#7C8BA1', '#B0BCCB', '#D3DCE6', '#ECEFF4'],
      chat: ['#C8D1DC', '#D8DFE7', '#E3E8EE', '#ECEFF4'],
    },
  },

  'fog-night': {
    chatOpacity: 0.28,
    seeds: {
      background: '#EDF1F5',
      foreground: '#131D26',
      primary: '#2F5D7D',
      primaryForeground: '#FFFFFF',
      codeForeground: '#1C4966',
      sidebar: '#F7FAFC',
      card: '#FFFFFFFA',
      homeGlow: '#95AEC226',
      border: '#2A3B4C42',
      cardBorder: '#2A3B4C52',
      link: '#0369A1',
      success: '#047857',
      warning: '#A16207',
      error: '#B91C1C',
      sidebarStrong: '#EFF3F7',
      cardStrong: '#FFFFFF',
      borderStrong: '#2A3B4C66',
      cardBorderStrong: '#2A3B4C7A',
    },
    syntax: { ...SYNTAX_LIGHT_COOL },
    sky: {
      home: ['#596C7E', '#8598A8', '#B8C6D1', '#D6E0E8', '#EDF1F5'],
      chat: ['#CCD6DF', '#DCE3EA', '#E5EBF0', '#EDF1F5'],
    },
  },

  'rain-night': {
    chatOpacity: 0.34,
    seeds: {
      background: '#E8EEF5',
      foreground: '#0E1929',
      primary: '#1E5BA3',
      primaryForeground: '#FFFFFF',
      codeForeground: '#12427A',
      sidebar: '#F5F8FC',
      card: '#FFFFFFFA',
      homeGlow: '#6C94C42E',
      border: '#1E345442',
      cardBorder: '#1E345454',
      link: '#0369A1',
      success: '#047857',
      warning: '#A16207',
      error: '#B91C1C',
      sidebarStrong: '#EDF2F8',
      cardStrong: '#FFFFFF',
      borderStrong: '#1E345466',
      cardBorderStrong: '#1E34547A',
    },
    syntax: { ...SYNTAX_LIGHT_COOL },
    sky: {
      home: ['#3E5678', '#6882A3', '#9EB3CC', '#CBD7E6', '#E8EEF5'],
      chat: ['#BCCADD', '#CFDCE9', '#DCE6F0', '#E8EEF5'],
    },
  },

  'thunderstorm-night': {
    chatOpacity: 0.36,
    seeds: {
      background: '#E9ECF4',
      foreground: '#121629',
      primary: '#4B47C7',
      primaryForeground: '#FFFFFF',
      codeForeground: '#353299',
      sidebar: '#F5F6FA',
      card: '#FFFFFFFA',
      homeGlow: '#8280E830',
      border: '#252B4D42',
      cardBorder: '#252B4D54',
      link: '#3730A3',
      success: '#047857',
      warning: '#A16207',
      error: '#B91C1C',
      sidebarStrong: '#ECEEF6',
      cardStrong: '#FFFFFF',
      borderStrong: '#252B4D66',
      cardBorderStrong: '#252B4D7A',
    },
    syntax: { ...SYNTAX_LIGHT_COOL, keyword: '#5B21B6', function: '#3730A3' },
    sky: {
      home: ['#323959', '#5A6385', '#969FB8', '#C6CBE0', '#E9ECF4'],
      chat: ['#B8BDD4', '#CDD1E3', '#DCE0EE', '#E9ECF4'],
    },
  },

  'snow-night': {
    chatOpacity: 0.32,
    seeds: {
      background: '#EAF2FA',
      foreground: '#0E1F36',
      primary: '#195CA8',
      primaryForeground: '#FFFFFF',
      codeForeground: '#0E4482',
      sidebar: '#F6F9FD',
      card: '#FFFFFFFA',
      homeGlow: '#8ABEEB2E',
      border: '#1F3B5E42',
      cardBorder: '#1F3B5E52',
      link: '#0369A1',
      success: '#047857',
      warning: '#A16207',
      error: '#B91C1C',
      sidebarStrong: '#EEF4FA',
      cardStrong: '#FFFFFF',
      borderStrong: '#1F3B5E66',
      cardBorderStrong: '#1F3B5E7A',
    },
    syntax: { ...SYNTAX_LIGHT_COOL },
    sky: {
      home: ['#4C6D99', '#7C9EC4', '#B5CDE6', '#D5E4F2', '#EAF2FA'],
      chat: ['#C4D7EC', '#D6E4F3', '#E1ECF7', '#EAF2FA'],
    },
  },
};

export const PALETTES = PALETTES_DARK;

export function getPalette(condition, mode = 'dark') {
  const table = mode === 'light' ? PALETTES_LIGHT : PALETTES_DARK;
  return table[condition] || table['clear-night'];
}

const CORE_SEED_KEYS = [
  'background',
  'foreground',
  'primary',
  'primaryForeground',
  'codeForeground',
];

function parseHex(hex) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const a = clean.length === 8 ? parseInt(clean.slice(6, 8), 16) / 255 : 1;
  return { r, g, b, a };
}

function composite(fg, bg) {
  const alpha = fg.a;
  return {
    r: Math.round(fg.r * alpha + bg.r * (1 - alpha)),
    g: Math.round(fg.g * alpha + bg.g * (1 - alpha)),
    b: Math.round(fg.b * alpha + bg.b * (1 - alpha)),
    a: 1,
  };
}

function luminance({ r, g, b }) {
  const ch = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

export function contrastRatio(fgHex, bgHex) {
  const bg = parseHex(bgHex);
  const fgRaw = parseHex(fgHex);
  const fg = fgRaw.a < 1 ? composite(fgRaw, bg) : fgRaw;
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function verifyAllPalettes() {
  const failures = [];
  const summary = [];
  const opaque6Re = /^#[0-9A-Fa-f]{6}$/;

  for (const [mode, table] of [
    ['dark', PALETTES_DARK],
    ['light', PALETTES_LIGHT],
  ]) {
    const minBorderAlpha = mode === 'dark' ? 0.35 : 0.22;
    const minCardBorderAlpha = mode === 'dark' ? 0.42 : 0.28;

    for (const [name, p] of Object.entries(table)) {
      const s = p.seeds;
      for (const key of CORE_SEED_KEYS) {
        if (!opaque6Re.test(String(s[key] || ''))) {
          failures.push(`${mode}/${name} core seed "${key}" must be opaque 6-digit hex, got "${s[key]}"`);
        }
      }

      // Surface opacity & hairline visibility checks
      const sidebarA = parseHex(s.sidebar).a;
      const cardA = parseHex(s.card).a;
      const cardStrongA = parseHex(s.cardStrong).a;
      const borderA = parseHex(s.border).a;
      const cardBorderA = parseHex(s.cardBorder).a;
      if (sidebarA < 0.99) failures.push(`${mode}/${name} sidebar alpha ${sidebarA.toFixed(2)} < 0.99`);
      if (cardA < 0.94) failures.push(`${mode}/${name} card alpha ${cardA.toFixed(2)} < 0.94`);
      if (cardStrongA < 0.99) failures.push(`${mode}/${name} cardStrong alpha ${cardStrongA.toFixed(2)} < 0.99`);
      if (borderA < minBorderAlpha) failures.push(`${mode}/${name} border alpha ${borderA.toFixed(2)} < ${minBorderAlpha}`);
      if (cardBorderA < minCardBorderAlpha) failures.push(`${mode}/${name} cardBorder alpha ${cardBorderA.toFixed(2)} < ${minCardBorderAlpha}`);

      const bg = parseHex(s.background);
      const cardEffective = composite(parseHex(s.card), bg);
      const cardHex =
        '#' +
        [cardEffective.r, cardEffective.g, cardEffective.b]
          .map((n) => n.toString(16).padStart(2, '0'))
          .join('');

      const checks = [
        ['foreground/bg', s.foreground, s.background, 4.5],
        ['foreground/card', s.foreground, cardHex, 4.5],
        ['primaryFg/primary', s.primaryForeground, s.primary, 4.5],
        ['codeFg/bg', s.codeForeground, s.background, 3.0],
        ['codeFg/card', s.codeForeground, cardHex, 3.0],
        ['link/bg', s.link, s.background, 3.0],
        ['link/card', s.link, cardHex, 3.0],
        ['success/bg', s.success, s.background, 3.0],
        ['warning/bg', s.warning, s.background, 3.0],
        ['error/bg', s.error, s.background, 3.0],
        ['comment/bg', p.syntax.comment, s.background, 3.0],
        ['comment/card', p.syntax.comment, cardHex, 3.0],
      ];

      let minBody = Infinity;
      let minAccent = Infinity;

      for (const [label, fg, surface, minReq] of checks) {
        const ratio = contrastRatio(fg, surface);
        if (minReq >= 4.5) minBody = Math.min(minBody, ratio);
        else minAccent = Math.min(minAccent, ratio);
        if (ratio < minReq) {
          failures.push(`${mode}/${name} ${label}: ${ratio.toFixed(2)}:1 < ${minReq}:1`);
        }
      }

      summary.push({
        mode,
        condition: name,
        isDay: CONDITION_META[name]?.isDay ?? false,
        minBody: Number(minBody.toFixed(2)),
        minAccent: Number(minAccent.toFixed(2)),
      });
    }
  }

  return { ok: failures.length === 0, count: summary.length, failures, summary };
}
