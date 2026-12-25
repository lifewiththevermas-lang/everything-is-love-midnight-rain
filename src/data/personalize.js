// Zero-backend URLSearchParams customization & archetype badge helpers

export const HOME_THEMES = {
  terracotta: {
    id: 'terracotta',
    wallColor: '#C96B4B',
    trimColor: '#F3D299',
    roofColor: '#7C352B',
  },
  cream: {
    id: 'cream',
    wallColor: '#D9C39E',
    trimColor: '#FFF0C9',
    roofColor: '#7E4534',
  },
  pine: {
    id: 'pine',
    wallColor: '#366353',
    trimColor: '#F2CF88',
    roofColor: '#213E35',
  },
};

export const RIDER_COLORS = {
  red: {
    id: 'red',
    scarf: '#E05A4F',
    hat: '#D93644',
  },
  emerald: {
    id: 'emerald',
    scarf: '#2E9D6F',
    hat: '#247E59',
  },
  gold: {
    id: 'gold',
    scarf: '#E8A838',
    hat: '#C9831E',
  },
};

export const MEALS = {
  tamales: {
    id: 'tamales',
    icon: '🫔',
    en: 'Tamales & Ponche',
    es: 'Tamales y Ponche',
  },
  'butter-chicken': {
    id: 'butter-chicken',
    icon: '🍛',
    en: 'Butter Chicken & Special Naan',
    es: 'Butter Chicken y Naan Especial',
  },
  pizza: {
    id: 'pizza',
    icon: '🍕',
    en: 'Hot Pizza & Cocoa',
    es: 'Pizza Calientita y Chocolate',
  },
  ramen: {
    id: 'ramen',
    icon: '🍜',
    en: 'Midnight Ramen',
    es: 'Ramen de Medianoche',
  },
  roast: {
    id: 'roast',
    icon: '🥧',
    en: 'Classic Roast & Pie',
    es: 'Cena Navideña y Pay',
  },
};

export const VALID_THEMES = Object.keys(HOME_THEMES);
export const VALID_COLORS = Object.keys(RIDER_COLORS);
export const VALID_MEALS = Object.keys(MEALS);

export function sanitizeText(value, maxLen = 40) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function detectInitialLang(searchStr = window.location.search) {
  const params = new URLSearchParams(searchStr);
  const raw = (params.get('lang') || '').toLowerCase().trim();
  if (raw === 'es' || raw === 'es-mx') return 'es';
  if (raw === 'en' || raw === 'en-us') return 'en';
  const navLang = (navigator.language || (navigator.languages && navigator.languages[0]) || 'en').toLowerCase();
  return navLang.startsWith('es') ? 'es' : 'en';
}

export function parsePersonalization(searchStr = window.location.search) {
  const params = new URLSearchParams(searchStr);

  const rawHome = sanitizeText(params.get('home') || '', 36);
  const rawFrom = sanitizeText(params.get('from') || '', 32);
  const rawTo = sanitizeText(params.get('to') || '', 32);
  const rawWish = sanitizeText(params.get('wish') || '', 90);

  const rawTheme = (params.get('theme') || '').toLowerCase().trim();
  const theme = VALID_THEMES.includes(rawTheme) ? rawTheme : 'terracotta';

  const rawMeal = (params.get('meal') || '').toLowerCase().trim();
  const meal = VALID_MEALS.includes(rawMeal) ? rawMeal : 'tamales';

  const rawColor = (params.get('color') || '').toLowerCase().trim();
  const color = VALID_COLORS.includes(rawColor) ? rawColor : 'red';

  return {
    customHome: rawHome,
    from: rawFrom,
    to: rawTo,
    wish: rawWish,
    theme,
    meal,
    color,
  };
}

export function getEffectiveHomeName(config, lang = 'en') {
  if (config && config.customHome) return config.customHome;
  return lang === 'es' ? 'Hogar Dulce Hogar' : 'Home Sweet Home';
}

export function getMealInfo(mealId, lang = 'en') {
  const entry = MEALS[mealId] || MEALS.tamales;
  return {
    id: entry.id,
    icon: entry.icon,
    label: lang === 'es' ? entry.es : entry.en,
  };
}

export function buildShareUrl(config, lang = 'en') {
  const base = `${window.location.origin}${window.location.pathname}`;
  const parts = [];
  const encodeStrict = (str) =>
    encodeURIComponent(String(str)).replace(
      /[!'()*]/g,
      (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`
    );

  const add = (key, val) => {
    if (val !== undefined && val !== null && String(val).length > 0) {
      parts.push(`${key}=${encodeStrict(val)}`);
    }
  };

  if (config.customHome) add('home', sanitizeText(config.customHome, 36));
  if (config.theme && config.theme !== 'terracotta') add('theme', config.theme);
  if (config.from) add('from', sanitizeText(config.from, 32));
  if (config.to) add('to', sanitizeText(config.to, 32));
  if (config.wish) add('wish', sanitizeText(config.wish, 90));
  if (config.meal && config.meal !== 'tamales') add('meal', config.meal);
  if (config.color && config.color !== 'red') add('color', config.color);
  if (lang === 'es' || lang === 'en') add('lang', lang);

  return parts.length > 0 ? `${base}?${parts.join('&')}` : base;
}

export function computeArchetype({
  helpedCount = 0,
  bountiesCompleted = 0,
  ordersCompleted = 0,
  avgCare = 100,
  bartoPetted = false,
  bartoHonked = false,
  shadowDiscovered = false,
}) {
  if (helpedCount >= 4 || (helpedCount >= 3 && bountiesCompleted >= 2)) {
    return 'angel';
  }
  if (bartoPetted || bartoHonked) {
    return 'barto';
  }
  if (ordersCompleted >= 1 && avgCare >= 88) {
    return 'guardian';
  }
  if (shadowDiscovered) {
    return 'shadows';
  }
  return 'smooth';
}
