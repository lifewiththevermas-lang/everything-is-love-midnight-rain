// Everything is Love: Midnight Rain — Vanilla ES6 Canvas Engine
// SUM & SAN LAB • A Suman & Sandeep creation • @MrHomemakerShow

const WORLD_WIDTH = 4400;
const GROUND_Y_RATIO = 0.76;

const MEALS = {
  tamales: { en: 'Tamales & Ponche', es: 'Tamales y Ponche', icon: '🫔' },
  'butter-chicken': { en: 'Butter Chicken & Special Naan', es: 'Butter Chicken y Naan Especial', icon: '🍛' },
  pizza: { en: 'Hot Pizza & Cocoa', es: 'Pizza Caliente y Chocolate', icon: '🍕' },
  ramen: { en: 'Midnight Ramen', es: 'Ramen de Medianoche', icon: '🍜' },
  roast: { en: 'Classic Roast & Pie', es: 'Asado Clásico y Pay', icon: '🥧' },
};

const HOUSE_THEMES = {
  terracotta: { wall: '#b85a43', trim: '#f2d3b3', roof: '#6b2c22' },
  cream: { wall: '#e8d7b9', trim: '#8c4a32', roof: '#7c3f2c' },
  pine: { wall: '#285244', trim: '#f5e1be', roof: '#1b362d' },
};

const LIGHT_COLORS = {
  gold: ['#ffd97d', '#ffbe55', '#fff3c4'],
  red: ['#ff6b7a', '#ff9f68', '#ffd97d'],
  emerald: ['#5ce0a8', '#ffd97d', '#7be8ff'],
};

const I18N = {
  en: {
    hearts: 'Hearts',
    pickup: 'Pickup',
    endTrip: 'End Trip',
    mapBtn: 'Map',
    ytSub: 'Banjaare · Tap play if browser pauses autoplay',
    ctrlRide: 'Ride',
    ctrlHop: 'Hop Puddles',
    ctrlBrake: 'Soft Brake',
    ctrlAct: 'Act',
    ctrlHonk: 'Honk',
    touchHop: 'Hop',
    touchLeft: 'Left',
    touchRide: 'Ride',
    touchBrake: 'Brake',
    minimapTitle: 'Aguascalientes Route',
    mapEyebrow: 'MIDNIGHT ATLAS • BIENVENIDOS A AGUASCALIENTES',
    mapTitle: 'Aguascalientes Night Delivery Map',
    closeBtn: 'Close',
    pickupWindow: 'Pickup Window',
    dishTrait: 'Dish Trait',
    reward: 'Reward',
    beginShift: 'Begin Midnight Shift',
    personalizeBtn: 'Personalize & Share',
    loadSong: 'Load Custom Song (MP3/M4A)',
    titleHint: 'Load local Bairan / Banjaare audio or use the top-right YouTube pill — rain synthesized live',
    titleKicker: 'A Cozy Midnight Delivery Story',
    gameSubtitle: 'Midnight Rain',
    persEyebrow: 'PUT YOUR OWN HOME IN THE GAME',
    persTitle: 'Personalize & Share Gift Link',
    persHome: 'Destination House Name',
    persTheme: 'House Facade Theme',
    persColor: 'Festive Lights Color',
    persFrom: 'From (Optional)',
    persTo: 'To (Optional)',
    persMeal: 'Climax Feast Table',
    persLang: 'Language',
    persWish: 'Holiday Wish (max 90 chars)',
    persApply: 'Apply to Game',
    persCopy: 'Copy Gift Link',
    persShare: 'Share',
    infoTitle: 'About & Disclaimers',
    infoBody: 'A cozy, stylized neighborhood tribute to rainy midnight Aguascalientes. All local businesses and characters are affectionate, fictionalized nods. Zero tracking, zero cookies, no backend—your personalized links live solely in the URL. Please enjoy stationary and never play while riding or driving.',
    postcardEyebrow: 'FELIZ NAVIDAD • DECEMBER MIDNIGHT SHIFT',
    statOrders: 'Orders Delivered',
    statCare: 'Avg Meal Care',
    statKindness: 'Street Kindnesses',
    statBounties: 'Super Bounties',
    savePng: 'Save Postcard (PNG)',
    playAgain: 'Ride Another Midnight Shift',
    orderLabel: 'Order',
    nextOrderEyebrow: 'NEXT DELIVERY ORDER',
    newOrderEyebrow: 'NEW ORDER',
    acceptNext: 'Accept Next Delivery',
    acceptFirst: 'Accept Order & Ride',
    endShiftDinner: 'End Shift & Join Dinner at',
    rideToTacos: "Ride to Don Martín's Tacos",
    deliverTo: 'Deliver to',
    rideHome: 'Ride home to',
    arrivedHome: 'Join the feast at',
    promptPickup: "Pick up from Martín & Cuquita at Don Martín's Tacos",
    promptDeliver: 'Deliver warm meal to',
    promptCoach: 'Wave to Gym Coach Noé (+3 ♥)',
    promptDevil: 'Bring lantern warmth to Shadowy Alcove (Super Bounty)',
    promptCarolina: 'Wave to Officer Carolina (+2 ♥)',
    promptHome: 'Bring the Love Home to',
    controlsOn: 'Controls: ON',
    controlsOff: 'Controls: OFF',
    copySuccess: 'Gift link copied! Ready to send on WhatsApp.',
    heartsBrought: 'Hearts of Love Brought Home',
    climaxEyebrow: 'BRINGING THE LOVE HOME • ESTRELLA NAVIDEÑA',
    climaxTitle: 'Christmas Midnight Feast',
    climaxCaption: 'Every Heart you carried through the midnight rain rises like golden Christmas fireflies around the table.',
    continuePostcard: 'Open Keepsake Postcard',
    archetypes: {
      barto: "Barto's Best Friend",
      warm: 'Guardian of Warm Food',
      light: 'Light in the Shadows',
      smooth: 'Smooth Midnight Rider',
      angel: 'Aguascalientes Angel',
    },
    hoodToasts: {
      farmacia: 'Farmacia La Esperanza — 24h warm green cross glowing in the rain.',
      minisuper: 'Minisúper El Faro — The midnight clerk waves from behind the counter!',
      agua: 'Agua Pura El Manantial — Blue garrafón lights shimmer on the wet curb.',
      parque: 'Parque del Barrio — Raindrops bounce off the lit basketball court.',
    },
  },
  es: {
    hearts: 'Corazones',
    pickup: 'Recoger',
    endTrip: 'Ir a Cenar',
    mapBtn: 'Mapa',
    ytSub: 'Banjaare · Toca play si el navegador pausa el audio',
    ctrlRide: 'Rodar',
    ctrlHop: 'Saltar Charcos',
    ctrlBrake: 'Freno Suave',
    ctrlAct: 'Acción',
    ctrlHonk: 'Claxon',
    touchHop: 'Saltar',
    touchLeft: 'Izq',
    touchRide: 'Rodar',
    touchBrake: 'Freno',
    minimapTitle: 'Ruta Aguascalientes',
    mapEyebrow: 'ATLAS NOCTURNO • BIENVENIDOS A AGUASCALIENTES',
    mapTitle: 'Mapa Nocturno de Aguascalientes',
    closeBtn: 'Cerrar',
    pickupWindow: 'Tiempo',
    dishTrait: 'Platillo',
    reward: 'Premio',
    beginShift: 'Iniciar Turno de Medianoche',
    personalizeBtn: 'Personalizar y Compartir',
    loadSong: 'Cargar Canción (MP3/M4A)',
    titleHint: 'Carga audio local de Bairan / Banjaare o usa el botón de YouTube — lluvia en vivo',
    titleKicker: 'Una Cálida Historia de Medianoche',
    gameSubtitle: 'Lluvia de Medianoche',
    persEyebrow: 'PON TU PROPIO HOGAR EN EL JUEGO',
    persTitle: 'Personalizar y Compartir Regalo',
    persHome: 'Nombre de la Casa Destino',
    persTheme: 'Estilo de Fachada',
    persColor: 'Color de Luces Navideñas',
    persFrom: 'De parte de (Opcional)',
    persTo: 'Para (Opcional)',
    persMeal: 'Cena de Celebración',
    persLang: 'Idioma',
    persWish: 'Deseo Navideño (máx. 90 caracteres)',
    persApply: 'Aplicar al Juego',
    persCopy: 'Copiar Enlace de Regalo',
    persShare: 'Compartir',
    infoTitle: 'Acerca de y Avisos',
    infoBody: 'Un homenaje cálido y estilizado a las noches lluviosas de Aguascalientes. Todos los negocios y personajes son guiños afectuosos y ficticios. Cero rastreo, cero cookies, sin servidor: tus enlaces personalizados viven solo en la URL. Juega siempre estacionado, nunca mientras conduces.',
    postcardEyebrow: 'FELIZ NAVIDAD • TURNO DE MEDIANOCHE',
    statOrders: 'Pedidos Entregados',
    statCare: 'Cuidado Promedio',
    statKindness: 'Gestos en la Calle',
    statBounties: 'Súper Recompensas',
    savePng: 'Guardar Postal (PNG)',
    playAgain: 'Rodar Otro Turno de Medianoche',
    orderLabel: 'Pedido',
    nextOrderEyebrow: 'SIGUIENTE PEDIDO',
    newOrderEyebrow: 'NUEVO PEDIDO',
    acceptNext: 'Aceptar Siguiente Entrega',
    acceptFirst: 'Aceptar Pedido y Rodar',
    endShiftDinner: 'Terminar Turno e Ir a Cenar a',
    rideToTacos: "Ir a Don Martín's Tacos",
    deliverTo: 'Entregar a',
    rideHome: 'Volver a casa:',
    arrivedHome: 'Unirse a la cena en',
    promptPickup: "Recoger con Martín y Cuquita en Don Martín's Tacos",
    promptDeliver: 'Entregar comida calientita a',
    promptCoach: 'Saludar al Coach Noé (+3 ♥)',
    promptDevil: 'Llevar luz al Rincón Sombrío (Súper Recompensa)',
    promptCarolina: 'Saludar a la Oficial Carolina (+2 ♥)',
    promptHome: 'Llevar el Amor a Casa:',
    controlsOn: 'Controles: SÍ',
    controlsOff: 'Controles: NO',
    copySuccess: '¡Enlace de regalo copiado! Listo para WhatsApp.',
    heartsBrought: 'Corazones de Amor Llevados a Casa',
    climaxEyebrow: 'LLEVANDO EL AMOR A CASA • ESTRELLA NAVIDEÑA',
    climaxTitle: 'Cena Navideña de Medianoche',
    climaxCaption: 'Cada Corazón que cuidaste bajo la lluvia sube como luciérnaga dorada alrededor de la mesa.',
    continuePostcard: 'Ver Postal de Recuerdo',
    archetypes: {
      barto: 'Mejor Amigo de Barto',
      warm: 'Guardián del Sazón',
      light: 'Luz en las Sombras',
      smooth: 'Jinete Nocturno Suave',
      angel: 'Ángel de Aguascalientes',
    },
    hoodToasts: {
      farmacia: 'Farmacia La Esperanza — Cruz verde 24h brillando bajo la lluvia.',
      minisuper: 'Minisúper El Faro — ¡El encargado te saluda desde el mostrador!',
      agua: 'Agua Pura El Manantial — Luces azules de garrafón en la banqueta.',
      parque: 'Parque del Barrio — Gotas de lluvia rebotan en la cancha iluminada.',
    },
  },
};

const ORDERS_DATA = [
  {
    id: 1,
    dish: 'Tamales Oaxaqueños',
    customer: 'Isaac & Puppy Barto',
    locationName: 'Casa de Isaac',
    targetX: 3320,
    pickupWindow: 36,
    traitEn: 'Cozy & Sturdy',
    traitEs: 'Cálido y Firme',
    noteEn: '"Something warm for a rainy midnight, por favor. Barto is waiting by the gate!"',
    noteEs: '"Algo calientito para esta lluvia de medianoche. ¡Barto espera en la reja!"',
    reward: 4,
    bountyHint: false,
  },
  {
    id: 2,
    dish: 'Tacos de Pastor & Consomé',
    customer: 'Alejandra',
    locationName: 'Balcón de Alejandra',
    targetX: 2520,
    pickupWindow: 34,
    traitEn: 'Hot & Delicate',
    traitEs: 'Caliente y Delicado',
    noteEn: '"Careful on the topes—extra lime and warm salsa verde!"',
    noteEs: '"Cuidado con los topes—¡limón extra y salsa verde calientita!"',
    reward: 5,
    bountyHint: true,
  },
  {
    id: 3,
    dish: 'Quesadillas de Flor & Ponche',
    customer: 'Canelita',
    locationName: 'Puesto de Canelita',
    targetX: 3620,
    pickupWindow: 35,
    traitEn: 'Spill-Prone',
    traitEs: 'Cuidar el Ponche',
    noteEn: '"Still wrapping Christmas flowers out here—a warm cup of ponche helps!"',
    noteEs: '"Sigo armando ramos navideños—¡un ponche calientito cae de maravilla!"',
    reward: 5,
    bountyHint: false,
  },
  {
    id: 4,
    dish: 'Cena Especial de Don Martín',
    customer: 'Coach Noé & Vecinos',
    locationName: 'Gym Coach Noé',
    targetX: 780,
    pickupWindow: 36,
    traitEn: 'Festive Feast',
    traitEs: 'Festín Navideño',
    noteEn: '"Last order of the night before we all celebrate Navidad!"',
    noteEs: '"¡Último pedido de la noche antes de celebrar Navidad!"',
    reward: 6,
    bountyHint: true,
  },
];

// ================= UTILITIES =================
function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function parseUrlConfig() {
  const params = new URLSearchParams(window.location.search);
  const browserEs = (navigator.language || '').toLowerCase().startsWith('es');
  const rawLang = params.get('lang');
  const lang = rawLang === 'es' || rawLang === 'en' ? rawLang : (browserEs ? 'es' : 'en');
  const rawTheme = params.get('theme');
  const theme = HOUSE_THEMES[rawTheme] ? rawTheme : 'terracotta';
  const rawColor = params.get('color');
  const color = LIGHT_COLORS[rawColor] ? rawColor : 'gold';
  const rawMeal = params.get('meal');
  const meal = MEALS[rawMeal] ? rawMeal : 'tamales';
  const home = (params.get('home') || 'Home Sweet Home').trim().slice(0, 28) || 'Home Sweet Home';
  const from = (params.get('from') || '').trim().slice(0, 22);
  const to = (params.get('to') || '').trim().slice(0, 22);
  const wish = (params.get('wish') || '').trim().slice(0, 90);
  return { home, theme, color, meal, from, to, wish, lang };
}

// ================= SOUND ENGINE (Mobile Unlock + Unified Honk + Procedural Rain/Chords) =================
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.unlocked = false;
    this.rainGain = null;
    this.musicTimer = null;
    this.chordStep = 0;
    this.customAudio = null;
    this.customSongUrl = null;
    this.ytActive = false;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.unlocked && this.ctx) {
      this.unlocked = true;
      this.startAmbience();
    }
    if (this.customAudio && !this.muted && !this.ytActive && this.customAudio.paused) {
      this.customAudio.play().catch(() => {});
    }
  }

  startAmbience() {
    if (!this.ctx || this.rainGain) return;
    // Rain pink-ish filtered noise
    const bufSize = this.ctx.sampleRate * 2;
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (last + 0.04 * white) / 1.04;
      last = data[i];
      data[i] *= 2.8;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1150;
    filter.Q.value = 0.7;

    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = this.muted ? 0 : 0.075;

    noise.connect(filter);
    filter.connect(this.rainGain);
    this.rainGain.connect(this.ctx.destination);
    noise.start();

    // Soft midnight chords fallback (paused if YT or local MP3 is active)
    const chords = [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 349.23],
      [196.0, 246.94, 293.66, 392.0],
    ];
    this.musicTimer = setInterval(() => {
      if (!this.ctx || this.muted || this.ytActive || (this.customAudio && !this.customAudio.paused)) return;
      if (this.ctx.state !== 'running') return;
      const chord = chords[this.chordStep % chords.length];
      this.chordStep++;
      const now = this.ctx.currentTime;
      chord.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.016 - idx * 0.002, now + 0.35);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 2.7);
      });
    }, 2800);
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.rainGain && this.ctx) {
      this.rainGain.gain.setTargetAtTime(muted ? 0 : 0.075, this.ctx.currentTime, 0.08);
    }
    if (this.customAudio) {
      this.customAudio.muted = muted;
    }
  }

  setCustomSong(file) {
    if (this.customSongUrl) URL.revokeObjectURL(this.customSongUrl);
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio = null;
    }
    this.customSongUrl = URL.createObjectURL(file);
    this.customAudio = new Audio(this.customSongUrl);
    this.customAudio.loop = true;
    this.customAudio.volume = 0.55;
    this.customAudio.muted = this.muted;
    this.unlock();
    if (!this.ytActive && !this.muted) {
      this.customAudio.play().catch(() => {});
    }
  }

  clearCustomSong() {
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio = null;
    }
    if (this.customSongUrl) {
      URL.revokeObjectURL(this.customSongUrl);
      this.customSongUrl = null;
    }
  }

  playTone(freq, dur = 0.25, type = 'sine', vol = 0.08, delay = 0) {
    if (!this.ctx || this.muted) return;
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  playTwoToneHorn() {
    this.unlock();
    this.playTone(440, 0.14, 'sawtooth', 0.06, 0);
    this.playTone(554.37, 0.14, 'triangle', 0.07, 0);
    this.playTone(440, 0.18, 'sawtooth', 0.055, 0.16);
    this.playTone(554.37, 0.18, 'triangle', 0.065, 0.16);
  }

  playChurchBell() {
    this.playTone(523.25, 1.3, 'sine', 0.06, 0);
    this.playTone(659.25, 1.1, 'sine', 0.04, 0.32);
  }

  playBallBounce() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [0, 0.18, 0.32].forEach((d, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160 - idx * 20, now + d);
      osc.frequency.exponentialRampToValueAtTime(65, now + d + 0.1);
      g.gain.setValueAtTime(0.09 - idx * 0.02, now + d);
      g.gain.exponentialRampToValueAtTime(0.001, now + d + 0.12);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now + d);
      osc.stop(now + d + 0.13);
    });
  }

  playHeartChime() {
    this.playTone(587.33, 0.2, 'sine', 0.07, 0);
    this.playTone(783.99, 0.26, 'sine', 0.07, 0.09);
    this.playTone(1046.5, 0.38, 'triangle', 0.06, 0.18);
  }

  playSplash() {
    this.playTone(190, 0.12, 'triangle', 0.05, 0);
    this.playTone(130, 0.16, 'sine', 0.05, 0.04);
  }

  playClimaxSwell() {
    [261.63, 329.63, 392.0, 523.25, 659.25].forEach((f, i) => {
      this.playTone(f, 1.8, 'triangle', 0.045, i * 0.14);
    });
  }
}

// ================= GAME STATE & LANDMARKS =================
const config = parseUrlConfig();
const sound = new SoundEngine();

const worldCanvas = document.getElementById('world-canvas');
const wCtx = worldCanvas.getContext('2d');
const minimapCanvas = document.getElementById('minimap-canvas');
const mCtx = minimapCanvas.getContext('2d');
const townMapCanvas = document.getElementById('town-map-canvas');
const tmCtx = townMapCanvas.getContext('2d');
const vignetteCanvas = document.getElementById('vignette-canvas');
const vCtx = vignetteCanvas.getContext('2d');

const state = {
  lang: config.lang,
  mode: 'title', // 'title' | 'riding' | 'modal' | 'climax' | 'finale'
  touchControls: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
  mapOpen: false,
  time: 0,
  shiftMinutes: 22 * 60 + 35,
  hearts: 0,
  orderIndex: 0,
  phase: 'to_tacos', // 'to_tacos' | 'to_customer' | 'to_home'
  pickupTimer: 36,
  bagWarmth: 100,
  bagPack: 100,
  careScores: [],
  kindnesses: 0,
  bounties: 0,
  puddlesHit: 0,
  bartoPetted: false,
  coachGreeted: false,
  coachDone: false,
  carolinaDone: false,
  devilDone: false,
  parroquiaBellCooldown: 0,
  carolinaX: 2150,
  carolinaDir: 1,
  rider: {
    x: 240,
    vx: 0,
    yOffset: 0,
    vy: 0,
    facing: 1,
    headlightFlash: 0,
    beepTimer: 0,
    speechText: '',
    speechTimer: 0,
  },
  keys: { left: false, right: false, brake: false },
  reactions: {
    bartoTimer: 0,
    carolinaTimer: 0,
    devilTimer: 0,
    parqueBounce: 0,
    coachBounce: 0,
  },
  hoodToastCooldowns: {},
  rain: [],
  puddles: [560, 940, 1340, 1740, 2120, 2580, 2940, 3260, 3760],
  topes: [640, 1420, 2240, 3160],
  traffic: [
    { x: 900, vx: -115, color: '#457b9d', honkTimer: 0 },
    { x: 2400, vx: 125, color: '#e63946', honkTimer: 0 },
    { x: 3500, vx: -105, color: '#2a9d8f', honkTimer: 0 },
  ],
  fireflies: [],
  climaxAnim: 0,
};

const LANDMARKS = [
  { id: 'welcome', x: 140, type: 'arch', label: 'BIENVENIDOS A AGUASCALIENTES' },
  { id: 'farmacia', x: 430, type: 'hood', toastKey: 'farmacia', label: 'Farmacia La Esperanza', icon: '✚', color: '#4ade80' },
  { id: 'coach', x: 780, type: 'coach', label: 'Gym Coach Noé', icon: '🏋️', color: '#64e2cf' },
  { id: 'minisuper', x: 1140, type: 'hood', toastKey: 'minisuper', label: 'Minisúper El Faro', icon: '🏪', color: '#fbbf24' },
  { id: 'tacos', x: 1540, type: 'tacos', label: "Don Martín's Tacos", icon: '🌮', color: '#ffbe55' },
  { id: 'parroquia', x: 1960, type: 'church', label: 'Parroquia Church', icon: '🔔', color: '#e8c696' },
  { id: 'agua', x: 2320, type: 'hood', toastKey: 'agua', label: 'Agua Pura El Manantial', icon: '💧', color: '#38bdf8' },
  { id: 'parque', x: 2700, type: 'hood', toastKey: 'parque', label: 'Parque del Barrio', icon: '🏀', color: '#fb923c' },
  { id: 'devil', x: 3040, type: 'devil', label: 'Shadowy Alcove', icon: '🕯️', color: '#c98bff' },
  { id: 'isaac', x: 3320, type: 'customer', label: 'Isaac & Barto', icon: '🐶', color: '#ff6b7a' },
  { id: 'canelita', x: 3620, type: 'customer', label: 'Canelita', icon: '💐', color: '#ff6b7a' },
  { id: 'home', x: 4040, type: 'home', label: config.home, icon: '🏠', color: '#ffe08a' },
];

// ================= DOM REFERENCES =================
const el = {
  hudLayer: document.getElementById('hud-layer'),
  heartsCount: document.getElementById('hearts-count'),
  heartsBadge: document.getElementById('hearts-badge'),
  shiftOrderLabel: document.getElementById('shift-order-label'),
  shiftClock: document.getElementById('shift-clock'),
  signpostArrow: document.getElementById('signpost-arrow'),
  signpostObj: document.getElementById('signpost-objective'),
  signpostDist: document.getElementById('signpost-distance'),
  pickupTimerPill: document.getElementById('pickup-timer-pill'),
  pickupTimerVal: document.getElementById('pickup-timer-val'),
  minimapRouteDist: document.getElementById('minimap-route-dist'),
  floatingPrompt: document.getElementById('floating-prompt'),
  floatingPromptText: document.getElementById('floating-prompt-text'),
  toastBanner: document.getElementById('toast-banner'),
  titleOverlay: document.getElementById('title-overlay'),
  orderSlipOverlay: document.getElementById('order-slip-overlay'),
  vignetteOverlay: document.getElementById('vignette-overlay'),
  townMapOverlay: document.getElementById('town-map-overlay'),
  personalizeOverlay: document.getElementById('personalize-overlay'),
  infoOverlay: document.getElementById('info-overlay'),
  finaleOverlay: document.getElementById('finale-overlay'),
  touchDrivePad: document.getElementById('touch-drive-pad'),
  touchActionPad: document.getElementById('touch-action-pad'),
  touchToggleLabel: document.getElementById('touch-toggle-label'),
  touchInteractBtn: document.getElementById('btn-touch-interact'),
  touchInteractLabel: document.getElementById('touch-interact-label'),
  ytPopover: document.getElementById('yt-player-popover'),
  ytIframeHost: document.getElementById('yt-iframe-host'),
  ytBtn: document.getElementById('btn-yt-music'),
};

function t(key) {
  return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
}

// ================= LANGUAGE & PERSONALIZATION SYNC =================
function applyLanguageToDOM() {
  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const k = node.getAttribute('data-i18n');
    if (I18N[state.lang][k]) {
      node.textContent = I18N[state.lang][k];
    }
  });
  const langText = state.lang === 'es' ? 'ES | EN' : 'EN | ES';
  document.getElementById('lang-pill-text').textContent = langText;
  document.getElementById('btn-title-lang').textContent = langText;
  document.getElementById('info-disclaimer-text').textContent = t('infoBody');
  el.touchToggleLabel.textContent = state.touchControls ? t('controlsOn') : t('controlsOff');
  updateTitleHomeText();
  updateOrderSlipDinnerBtn();
  updateHUD();
}

function updateTitleHomeText() {
  const homeEsc = escapeHtml(config.home);
  document.getElementById('title-home-name').textContent = config.home;
  document.getElementById('title-feat-home').textContent = `🏠 ${config.home}`;
  document.getElementById('legend-home-name').textContent = config.home;
  const homeLm = LANDMARKS.find((l) => l.id === 'home');
  if (homeLm) homeLm.label = config.home;
  if (state.lang === 'es') {
    document.getElementById('title-desc').innerHTML =
      `Rueda por <strong>Aguascalientes</strong> en una Navidad lluviosa de medianoche como <strong>Mr. Homemaker</strong>. ` +
      `Recoge platillos calientitos con <strong>Martín y Cuquita en Don Martín's Tacos</strong>, saluda al <strong>Coach Noé</strong> y a la ` +
      `<strong>Oficial Carolina</strong> al pasar la Parroquia, y lleva el amor a <strong>${homeEsc}</strong>.`;
  } else {
    document.getElementById('title-desc').innerHTML =
      `Ride through rainy Christmas <strong>Aguascalientes</strong> at midnight as <strong>Mr. Homemaker</strong>. ` +
      `Pick up steaming dishes from <strong>Martín &amp; Cuquita at Don Martín's Tacos</strong>, wave to <strong>Coach Noé</strong> and ` +
      `<strong>Officer Carolina</strong> past the Parroquia bells, and bring warmth home to <strong>${homeEsc}</strong>.`;
  }
}

function updateOrderSlipDinnerBtn() {
  const btn = document.getElementById('btn-slip-dinner');
  btn.textContent = `🍽️ ${t('endShiftDinner')} ${config.home}`;
}

function buildGiftUrl() {
  const url = new URL(window.location.href.split('?')[0]);
  url.searchParams.set('home', config.home);
  url.searchParams.set('theme', config.theme);
  url.searchParams.set('color', config.color);
  url.searchParams.set('meal', config.meal);
  url.searchParams.set('lang', config.lang);
  if (config.from) url.searchParams.set('from', config.from);
  if (config.to) url.searchParams.set('to', config.to);
  if (config.wish) url.searchParams.set('wish', config.wish);
  return url.toString();
}

// ================= TOASTS & FLOATING PROMPTS =================
let toastTimer = null;
function showToast(msg, duration = 3200) {
  el.toastBanner.textContent = msg;
  el.toastBanner.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.toastBanner.classList.add('hidden');
  }, duration);
}

function addHearts(amount, reasonToast = '') {
  state.hearts += amount;
  el.heartsCount.textContent = String(state.hearts);
  el.heartsBadge.classList.remove('pulse');
  void el.heartsBadge.offsetWidth;
  el.heartsBadge.classList.add('pulse');
  sound.playHeartChime();
  if (reasonToast) showToast(reasonToast);
}

// ================= UNIFIED HONK (Keyboard H + Mobile Honk Button) =================
function triggerHonk() {
  sound.unlock();
  sound.playTwoToneHorn();
  state.rider.headlightFlash = 0.45;
  state.rider.beepTimer = 1.1;

  const rx = state.rider.x;
  // Reactions: Puppy Barto
  if (Math.abs(rx - 3320) < 260) {
    state.reactions.bartoTimer = 1.8;
    showToast(state.lang === 'es' ? '🐶 ¡Guau! Barto mueve la colita al escuchar tu claxon.' : '🐶 Arf! Puppy Barto wags his tail at your honk!');
  }
  // Officer Carolina
  if (Math.abs(rx - state.carolinaX) < 260) {
    state.reactions.carolinaTimer = 1.8;
    sound.playTone(720, 0.08, 'sine', 0.05, 0.12);
    showToast(state.lang === 'es' ? '🚓 La Oficial Carolina responde con un destello amistoso.' : '🚓 Officer Carolina flashes her lights back!');
  }
  // Hiding Devil
  if (Math.abs(rx - 3040) < 240) {
    state.reactions.devilTimer = 1.6;
  }
  // Parque del Barrio basketball bounce
  if (Math.abs(rx - 2700) < 260) {
    state.reactions.parqueBounce = 1.4;
    sound.playBallBounce();
  }
  // Passing traffic
  state.traffic.forEach((car) => {
    if (Math.abs(car.x - rx) < 240) {
      car.honkTimer = 1.1;
      sound.playTone(340, 0.12, 'triangle', 0.04, 0.18);
    }
  });
}

// ================= ORDER FLOW (CONSOLIDATED SINGLE DELIVERY POPUP) =================
function openOrderSlip(prevSummaryText = '') {
  state.mode = 'modal';
  const order = ORDERS_DATA[state.orderIndex];
  const isNext = Boolean(prevSummaryText);

  document.getElementById('slip-order-num').textContent =
    `${isNext ? t('nextOrderEyebrow') : t('newOrderEyebrow')} • #${state.orderIndex + 1} / ${ORDERS_DATA.length}`;

  const prevEl = document.getElementById('slip-prev-summary');
  if (prevSummaryText) {
    prevEl.textContent = prevSummaryText;
    prevEl.classList.remove('hidden');
  } else {
    prevEl.classList.add('hidden');
  }

  document.getElementById('slip-dish-name').textContent = order.dish;
  document.getElementById('slip-customer-line').textContent = `${order.customer} — ${order.locationName}`;
  document.getElementById('slip-note').textContent = state.lang === 'es' ? order.noteEs : order.noteEn;
  document.getElementById('slip-pickup-time').textContent = `${order.pickupWindow}s`;
  document.getElementById('slip-trait').textContent = state.lang === 'es' ? order.traitEs : order.traitEn;
  document.getElementById('slip-reward').textContent = `♥ ${order.reward}+ ${t('hearts')}`;
  document.getElementById('slip-bounty-tag').classList.toggle('hidden', !order.bountyHint);
  document.getElementById('btn-accept-order-label').textContent = isNext ? t('acceptNext') : t('acceptFirst');

  const dinnerBtn = document.getElementById('btn-slip-dinner');
  dinnerBtn.classList.toggle('hidden', !isNext && state.orderIndex === 0);
  updateOrderSlipDinnerBtn();

  el.orderSlipOverlay.classList.remove('hidden');
}

function acceptCurrentOrder() {
  sound.unlock();
  el.orderSlipOverlay.classList.add('hidden');
  state.mode = 'riding';
  state.phase = 'to_tacos';
  state.pickupTimer = ORDERS_DATA[state.orderIndex].pickupWindow;
  state.bagWarmth = 100;
  state.bagPack = 100;
}

function completeDelivery() {
  const order = ORDERS_DATA[state.orderIndex];
  const avgCare = Math.round((state.bagWarmth + state.bagPack) / 2);
  state.careScores.push(avgCare);
  const bonus = avgCare >= 80 ? 2 : avgCare >= 55 ? 1 : 0;
  const gained = order.reward + bonus;
  if (order.customer.includes('Barto')) state.bartoPetted = true;

  addHearts(
    gained,
    state.lang === 'es'
      ? `♥ +${gained} Corazones · ${order.dish} entregado (${avgCare}% cuidado)`
      : `♥ +${gained} Hearts · ${order.dish} delivered (${avgCare}% care)`
  );

  state.shiftMinutes += 14;
  if (state.orderIndex < ORDERS_DATA.length - 1) {
    state.orderIndex++;
    const summary = state.lang === 'es'
      ? `✓ Entregado: ${order.dish} (+${gained} ♥ · ${avgCare}%)`
      : `✓ Delivered: ${order.dish} (+${gained} ♥ · ${avgCare}%)`;
    openOrderSlip(summary);
  } else {
    state.phase = 'to_home';
    showToast(
      state.lang === 'es'
        ? `🏠 ¡Todos los pedidos entregados! Vuelve a ${config.home} para la cena.`
        : `🏠 All orders delivered! Ride home to ${config.home} for the feast.`,
      4200
    );
  }
}

// ================= INTERACTIVE ENCOUNTERS =================
function getNearbyInteraction() {
  const rx = state.rider.x;
  if (state.phase === 'to_tacos' && Math.abs(rx - 1540) < 110) {
    return { type: 'pickup_tacos', label: t('promptPickup') };
  }
  if (state.phase === 'to_customer') {
    const order = ORDERS_DATA[state.orderIndex];
    if (Math.abs(rx - order.targetX) < 115) {
      return { type: 'deliver_order', label: `${t('promptDeliver')} ${order.customer}` };
    }
  }
  if (state.phase === 'to_home' && Math.abs(rx - 4040) < 130) {
    return { type: 'arrive_home', label: `${t('promptHome')} ${config.home}` };
  }
  if (!state.coachDone && Math.abs(rx - 780) < 110) {
    return { type: 'coach', label: t('promptCoach') };
  }
  if (!state.devilDone && Math.abs(rx - 3040) < 110) {
    return { type: 'devil', label: t('promptDevil') };
  }
  if (!state.carolinaDone && Math.abs(rx - state.carolinaX) < 125) {
    return { type: 'carolina', label: t('promptCarolina') };
  }
  return null;
}

function handleInteract() {
  sound.unlock();
  const act = getNearbyInteraction();
  if (!act) return;

  if (act.type === 'pickup_tacos') {
    state.phase = 'to_customer';
    state.bagWarmth = 100;
    state.bagPack = 100;
    const order = ORDERS_DATA[state.orderIndex];
    sound.playHeartChime();
    showToast(
      state.lang === 'es'
        ? `🌮 Martín y Cuquita empacaron ${order.dish}. ¡Rumbo a ${order.locationName}!`
        : `🌮 Martín & Cuquita packed ${order.dish}. Ride to ${order.locationName}!`
    );
  } else if (act.type === 'deliver_order') {
    completeDelivery();
  } else if (act.type === 'coach') {
    state.coachDone = true;
    state.kindnesses++;
    state.reactions.coachBounce = 1.6;
    addHearts(
      3,
      state.lang === 'es'
        ? '🏋️ Coach Noé: "¡Ánimo, Mr. Homemaker! Feliz Navidad!" (+3 ♥)'
        : '🏋️ Coach Noé: "Keep shining, Mr. Homemaker! Feliz Navidad!" (+3 ♥)'
    );
  } else if (act.type === 'carolina') {
    state.carolinaDone = true;
    state.kindnesses++;
    state.reactions.carolinaTimer = 1.6;
    addHearts(
      2,
      state.lang === 'es'
        ? '🚓 Oficial Carolina: "¡Maneja con cuidado bajo la lluvia!" (+2 ♥)'
        : '🚓 Officer Carolina: "Stay safe in the midnight rain!" (+2 ♥)'
    );
  } else if (act.type === 'devil') {
    state.devilDone = true;
    state.bounties++;
    state.kindnesses++;
    state.reactions.devilTimer = 2.0;
    addHearts(
      5,
      state.lang === 'es'
        ? '🕯️ Compartiste luz cálida en el Rincón Sombrío (+5 ♥ Súper Recompensa)'
        : '🕯️ Shared warm lantern light in Shadowy Alcove (+5 ♥ Super Bounty)'
    );
  } else if (act.type === 'arrive_home') {
    triggerClimax();
  }
}

// ================= CLIMAX ("BRINGING THE LOVE HOME") & KEEPSAKE POSTCARD =================
function triggerClimax() {
  state.mode = 'climax';
  state.climaxAnim = 0;
  sound.unlock();
  sound.playClimaxSwell();

  const totalFireflies = Math.max(8, Math.min(48, state.hearts || 12));
  state.fireflies = Array.from({ length: totalFireflies }, (_, i) => ({
    x: 240 + Math.random() * 280,
    y: 235 + Math.random() * 20,
    vx: (Math.random() - 0.5) * 26,
    vy: -22 - Math.random() * 34,
    phase: i * 0.6,
    size: 3 + Math.random() * 3,
  }));

  document.getElementById('vignette-eyebrow').textContent = t('climaxEyebrow');
  document.getElementById('vignette-title').textContent = `${t('climaxTitle')} • ${config.home}`;
  const badge = document.getElementById('vignette-badge');
  badge.textContent = `♥ ${state.hearts}`;
  badge.classList.remove('hidden');

  const mealInfo = MEALS[config.meal] || MEALS.tamales;
  document.getElementById('dinner-dish-label').textContent = `${mealInfo.icon} ${mealInfo[state.lang]}`;
  document.getElementById('dinner-warmth-text').textContent = config.home;
  document.getElementById('dinner-hud').classList.remove('hidden');
  document.getElementById('serenade-hud').classList.add('hidden');

  document.getElementById('vignette-speaker').textContent = config.home;
  let caption = t('climaxCaption');
  if (config.from || config.to || config.wish) {
    const parts = [];
    if (config.from) parts.push(`${state.lang === 'es' ? 'De' : 'From'}: ${config.from}`);
    if (config.to) parts.push(`${state.lang === 'es' ? 'Para' : 'To'}: ${config.to}`);
    if (config.wish) parts.push(`"${config.wish}"`);
    caption = `${parts.join(' · ')} — ${caption}`;
  }
  document.getElementById('vignette-text').textContent = caption;

  const pills = document.getElementById('vignette-summary-pills');
  pills.innerHTML = '';
  [
    `${mealInfo.icon} ${mealInfo[state.lang]}`,
    `♥ ${state.hearts} ${t('hearts')}`,
    `★ ${getArchetype()}`,
  ].forEach((txt) => {
    const span = document.createElement('span');
    span.className = 'summary-pill';
    span.textContent = txt;
    pills.appendChild(span);
  });
  pills.classList.remove('hidden');

  const choices = document.getElementById('vignette-choices');
  choices.innerHTML = '';
  const btn = document.createElement('button');
  btn.className = 'choice-btn primary';
  btn.textContent = t('continuePostcard');
  btn.onclick = () => {
    el.vignetteOverlay.classList.add('hidden');
    openFinalePostcard();
  };
  choices.appendChild(btn);

  el.orderSlipOverlay.classList.add('hidden');
  el.vignetteOverlay.classList.remove('hidden');
}

function getArchetype() {
  const names = I18N[state.lang].archetypes;
  if (state.bounties >= 1) return names.light;
  if (state.bartoPetted) return names.barto;
  const avgCare = state.careScores.length
    ? state.careScores.reduce((a, b) => a + b, 0) / state.careScores.length
    : 100;
  if (avgCare >= 90 && state.careScores.length >= 2) return names.warm;
  if (state.puddlesHit === 0) return names.smooth;
  return names.angel;
}

function openFinalePostcard() {
  state.mode = 'finale';
  const avgCare = state.careScores.length
    ? Math.round(state.careScores.reduce((a, b) => a + b, 0) / state.careScores.length)
    : 100;
  const mealInfo = MEALS[config.meal] || MEALS.tamales;

  document.getElementById('finale-gift-banner').textContent = `🎄 Feliz Navidad • ${config.home} 🎄`;
  document.getElementById('finale-archetype').textContent = `★ ${getArchetype()}`;
  document.getElementById('finale-quote').textContent =
    state.lang === 'es'
      ? `"${mealInfo[state.lang]} y luciérnagas doradas de Navidad—gracias por volver a ${config.home}."`
      : `"${mealInfo[state.lang]} and golden Christmas fireflies—thank you for riding home to ${config.home}."`;

  const wishBox = document.getElementById('finale-wish-box');
  if (config.from || config.to || config.wish) {
    wishBox.textContent = [
      config.from ? `${state.lang === 'es' ? 'De' : 'From'}: ${config.from}` : '',
      config.to ? `${state.lang === 'es' ? 'Para' : 'To'}: ${config.to}` : '',
      config.wish ? `"${config.wish}"` : '',
    ].filter(Boolean).join(' • ');
    wishBox.classList.remove('hidden');
  } else {
    wishBox.classList.add('hidden');
  }

  document.getElementById('finale-hearts-num').textContent = String(state.hearts);
  document.getElementById('finale-hearts-label').textContent = t('heartsBrought');
  document.getElementById('finale-orders').textContent = `${state.careScores.length} / ${ORDERS_DATA.length}`;
  document.getElementById('finale-care').textContent = `${avgCare}%`;
  document.getElementById('finale-kindness').textContent = `${state.kindnesses} / 3`;
  document.getElementById('finale-bounties').textContent = `${state.bounties} / 1`;

  el.finaleOverlay.classList.remove('hidden');
}

function savePostcardPng() {
  const c = document.createElement('canvas');
  c.width = 1080;
  c.height = 680;
  const ctx = c.getContext('2d');

  // Warm paper background + festive border
  ctx.fillStyle = '#fbf1dc';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#c84b44';
  ctx.lineWidth = 14;
  ctx.strokeRect(20, 20, c.width - 40, c.height - 40);
  ctx.strokeStyle = '#d98c2b';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, c.width - 72, c.height - 72);

  // Holiday stamp
  ctx.save();
  ctx.translate(950, 110);
  ctx.rotate(0.08);
  ctx.fillStyle = '#fde7d2';
  ctx.fillRect(-52, -52, 104, 104);
  ctx.strokeStyle = '#c84b44';
  ctx.lineWidth = 3;
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(-52, -52, 104, 104);
  ctx.fillStyle = '#d98c2b';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('★', 0, -10);
  ctx.fillStyle = '#b83738';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('FELIZ', 0, 16);
  ctx.fillText('NAVIDAD', 0, 34);
  ctx.restore();

  // Header
  ctx.fillStyle = '#a8482f';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('EVERYTHING IS LOVE: MIDNIGHT RAIN', c.width / 2, 92);

  ctx.fillStyle = '#2a1810';
  ctx.font = 'bold 48px Georgia, serif';
  ctx.fillText(config.home, c.width / 2, 152);

  // Archetype pill
  const arch = `★ ${getArchetype()}`;
  ctx.fillStyle = '#38251a';
  ctx.beginPath();
  ctx.roundRect(c.width / 2 - 170, 175, 340, 38, 19);
  ctx.fill();
  ctx.fillStyle = '#ffd993';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(arch, c.width / 2, 200);

  // Hearts total
  ctx.fillStyle = '#d94b5a';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText(`♥ ${state.hearts}`, c.width / 2, 290);
  ctx.fillStyle = '#7c4632';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(t('heartsBrought'), c.width / 2, 326);

  // Wish
  if (config.wish || config.from || config.to) {
    const line = [
      config.from ? `From: ${config.from}` : '',
      config.to ? `To: ${config.to}` : '',
      config.wish ? `"${config.wish}"` : '',
    ].filter(Boolean).join(' • ');
    ctx.fillStyle = '#4f3122';
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillText(line.slice(0, 78), c.width / 2, 382);
  }

  // Stats row
  const avgCare = state.careScores.length
    ? Math.round(state.careScores.reduce((a, b) => a + b, 0) / state.careScores.length)
    : 100;
  const statsText = `${t('statOrders')}: ${state.careScores.length}/${ORDERS_DATA.length}   •   ${t('statCare')}: ${avgCare}%   •   ${t('statKindness')}: ${state.kindnesses}/3`;
  ctx.fillStyle = '#38251a';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(statsText, c.width / 2, 460);

  // Footer
  ctx.fillStyle = '#0D9488';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('SUM & SAN LAB • @MrHomemakerShow', c.width / 2, 565);
  ctx.fillStyle = '#7c5440';
  ctx.font = '15px sans-serif';
  ctx.fillText(window.location.href.split('?')[0], c.width / 2, 602);

  c.toBlob((blob) => {
    if (!blob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `everything-is-love-${config.home.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }, 'image/png');
}

// ================= HUD & MAPS RENDERING =================
function getCurrentTarget() {
  if (state.phase === 'to_tacos') return { x: 1540, name: "Don Martín's Tacos" };
  if (state.phase === 'to_customer') {
    const order = ORDERS_DATA[state.orderIndex];
    return { x: order.targetX, name: order.locationName };
  }
  return { x: 4040, name: config.home };
}

function updateHUD() {
  el.heartsCount.textContent = String(state.hearts);
  el.shiftOrderLabel.textContent = `${t('orderLabel')} ${state.orderIndex + 1} / ${ORDERS_DATA.length}`;
  const hh = Math.floor(state.shiftMinutes / 60) % 24;
  const mm = String(state.shiftMinutes % 60).padStart(2, '0');
  const ampm = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 || 12;
  el.shiftClock.textContent = `${h12}:${mm} ${ampm}`;

  const target = getCurrentTarget();
  const dx = target.x - state.rider.x;
  const distM = Math.max(0, Math.round(Math.abs(dx) / 8));
  el.signpostArrow.textContent = Math.abs(dx) < 85 ? '★' : dx > 0 ? '→' : '←';
  el.signpostObj.textContent =
    state.phase === 'to_tacos'
      ? t('rideToTacos')
      : state.phase === 'to_customer'
        ? `${t('deliverTo')} ${ORDERS_DATA[state.orderIndex].customer}`
        : `${t('rideHome')} ${config.home}`;
  el.signpostDist.textContent = `${distM} m`;
  el.minimapRouteDist.textContent = `${target.name} · ${distM} m ${dx >= 0 ? '→' : '←'}`;

  const showTimer = state.phase === 'to_tacos';
  el.pickupTimerPill.classList.toggle('hidden', !showTimer);
  if (showTimer) {
    el.pickupTimerVal.textContent = `${Math.ceil(state.pickupTimer)}s`;
    el.pickupTimerPill.classList.toggle('urgent', state.pickupTimer <= 10);
  }

  const interact = state.mode === 'riding' ? getNearbyInteraction() : null;
  if (interact) {
    el.floatingPromptText.textContent = interact.label;
    el.floatingPrompt.classList.remove('hidden');
    el.touchInteractBtn.classList.add('ready');
    el.touchInteractLabel.textContent = state.lang === 'es' ? '¡Actuar!' : 'Act!';
  } else {
    el.floatingPrompt.classList.add('hidden');
    el.touchInteractBtn.classList.remove('ready');
    el.touchInteractLabel.textContent = state.lang === 'es' ? 'Acción' : 'Act';
  }
}

function drawMinimap() {
  const w = minimapCanvas.width;
  const h = minimapCanvas.height;
  mCtx.clearRect(0, 0, w, h);

  // Road line
  mCtx.strokeStyle = 'rgba(255, 217, 147, 0.25)';
  mCtx.lineWidth = 4;
  mCtx.beginPath();
  mCtx.moveTo(14, h * 0.62);
  mCtx.lineTo(w - 14, h * 0.62);
  mCtx.stroke();

  // Landmarks
  LANDMARKS.forEach((lm) => {
    const px = 14 + (lm.x / WORLD_WIDTH) * (w - 28);
    mCtx.fillStyle = lm.type === 'hood' ? 'rgba(123, 232, 255, 0.5)' : (lm.color || '#ffd993');
    mCtx.beginPath();
    mCtx.arc(px, h * 0.62, lm.type === 'hood' ? 3 : 4.5, 0, Math.PI * 2);
    mCtx.fill();
  });

  // Active target pulse
  const target = getCurrentTarget();
  const tx = 14 + (target.x / WORLD_WIDTH) * (w - 28);
  mCtx.strokeStyle = '#ff6b7a';
  mCtx.lineWidth = 2;
  mCtx.beginPath();
  mCtx.arc(tx, h * 0.62, 7 + Math.sin(state.time * 5) * 1.5, 0, Math.PI * 2);
  mCtx.stroke();

  // Rider dot
  const rx = 14 + (state.rider.x / WORLD_WIDTH) * (w - 28);
  mCtx.fillStyle = '#f7c948';
  mCtx.beginPath();
  mCtx.arc(rx, h * 0.62, 5.5, 0, Math.PI * 2);
  mCtx.fill();
}

function drawTownMap() {
  const w = townMapCanvas.width;
  const h = townMapCanvas.height;
  tmCtx.fillStyle = '#0a1126';
  tmCtx.fillRect(0, 0, w, h);

  // Subtle night grid
  tmCtx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  tmCtx.lineWidth = 1;
  for (let gx = 40; gx < w; gx += 40) {
    tmCtx.beginPath(); tmCtx.moveTo(gx, 0); tmCtx.lineTo(gx, h); tmCtx.stroke();
  }
  for (let gy = 40; gy < h; gy += 40) {
    tmCtx.beginPath(); tmCtx.moveTo(0, gy); tmCtx.lineTo(w, gy); tmCtx.stroke();
  }

  // Main Avenue
  const roadY = h * 0.56;
  tmCtx.strokeStyle = '#243154';
  tmCtx.lineWidth = 24;
  tmCtx.beginPath();
  tmCtx.moveTo(30, roadY);
  tmCtx.lineTo(w - 30, roadY);
  tmCtx.stroke();

  tmCtx.strokeStyle = 'rgba(255, 190, 85, 0.5)';
  tmCtx.setLineDash([12, 10]);
  tmCtx.lineWidth = 2;
  tmCtx.beginPath();
  tmCtx.moveTo(30, roadY);
  tmCtx.lineTo(w - 30, roadY);
  tmCtx.stroke();
  tmCtx.setLineDash([]);

  LANDMARKS.forEach((lm, idx) => {
    const px = 42 + (lm.x / WORLD_WIDTH) * (w - 84);
    const up = idx % 2 === 0;
    const py = up ? roadY - 58 : roadY + 58;

    tmCtx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    tmCtx.lineWidth = 1.5;
    tmCtx.beginPath();
    tmCtx.moveTo(px, roadY);
    tmCtx.lineTo(px, py);
    tmCtx.stroke();

    tmCtx.fillStyle = lm.color || '#ffd993';
    tmCtx.beginPath();
    tmCtx.arc(px, py, lm.type === 'hood' ? 8 : 11, 0, Math.PI * 2);
    tmCtx.fill();

    tmCtx.fillStyle = '#fff6e5';
    tmCtx.font = lm.type === 'hood' ? '600 10px Nunito, sans-serif' : '700 11px Nunito, sans-serif';
    tmCtx.textAlign = 'center';
    tmCtx.fillText(lm.label, px, up ? py - 16 : py + 24);
  });

  // Carolina roaming van
  const cx = 42 + (state.carolinaX / WORLD_WIDTH) * (w - 84);
  tmCtx.fillStyle = '#66b8ff';
  tmCtx.fillRect(cx - 8, roadY - 12, 16, 8);

  // Rider
  const rx = 42 + (state.rider.x / WORLD_WIDTH) * (w - 84);
  tmCtx.fillStyle = '#f7c948';
  tmCtx.beginPath();
  tmCtx.arc(rx, roadY, 9, 0, Math.PI * 2);
  tmCtx.fill();

  const target = getCurrentTarget();
  document.getElementById('map-status-line').textContent =
    `${state.lang === 'es' ? 'Ruta Activa' : 'Active Route'}: ${target.name} • ♥ ${state.hearts}`;
}

// ================= WORLD & CLIMAX CANVAS RENDERING =================
function resizeWorld() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  worldCanvas.width = window.innerWidth * dpr;
  worldCanvas.height = window.innerHeight * dpr;
  wCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function drawWorld() {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const groundY = H * GROUND_Y_RATIO;
  const camX = clamp(state.rider.x - W * 0.36, 0, WORLD_WIDTH - W);

  // Night sky gradient
  const sky = wCtx.createLinearGradient(0, 0, 0, groundY);
  sky.addColorStop(0, '#070d1f');
  sky.addColorStop(0.65, '#121d3b');
  sky.addColorStop(1, '#1d284d');
  wCtx.fillStyle = sky;
  wCtx.fillRect(0, 0, W, H);

  // Distant stars & moon
  wCtx.fillStyle = 'rgba(255, 246, 229, 0.85)';
  wCtx.beginPath();
  wCtx.arc(W * 0.82 - camX * 0.03, H * 0.16, 24, 0, Math.PI * 2);
  wCtx.fill();

  // Parallax city silhouette
  wCtx.fillStyle = '#0e1630';
  for (let bx = -100; bx < W + 160; bx += 95) {
    const bh = 65 + ((bx * 37) % 70);
    wCtx.fillRect(bx - (camX * 0.18) % 95, groundY - bh, 76, bh);
  }

  // Wet asphalt road
  wCtx.fillStyle = '#141a29';
  wCtx.fillRect(0, groundY, W, H - groundY);
  wCtx.fillStyle = '#242d42';
  wCtx.fillRect(0, groundY, W, 6);

  // Road dashes
  wCtx.fillStyle = 'rgba(255, 217, 147, 0.35)';
  for (let x = -camX % 90; x < W; x += 90) {
    wCtx.fillRect(x, groundY + (H - groundY) * 0.42, 42, 4);
  }

  // Streetlamps & Navidad lights
  for (let lx = 180; lx < WORLD_WIDTH; lx += 280) {
    const sx = lx - camX;
    if (sx < -120 || sx > W + 120) continue;
    wCtx.fillStyle = '#2b354f';
    wCtx.fillRect(sx - 3, groundY - 145, 6, 145);
    const glow = wCtx.createRadialGradient(sx, groundY - 145, 4, sx, groundY - 145, 95);
    glow.addColorStop(0, 'rgba(255, 210, 120, 0.45)');
    glow.addColorStop(1, 'rgba(255, 210, 120, 0)');
    wCtx.fillStyle = glow;
    wCtx.beginPath();
    wCtx.arc(sx, groundY - 145, 95, 0, Math.PI * 2);
    wCtx.fill();
  }

  // Puddles & Topes
  state.puddles.forEach((px) => {
    const sx = px - camX;
    if (sx < -80 || sx > W + 80) return;
    wCtx.fillStyle = 'rgba(100, 185, 255, 0.34)';
    wCtx.beginPath();
    wCtx.ellipse(sx, groundY + 26, 36, 9, 0, 0, Math.PI * 2);
    wCtx.fill();
  });

  state.topes.forEach((tx) => {
    const sx = tx - camX;
    if (sx < -50 || sx > W + 50) return;
    wCtx.fillStyle = '#d98c2b';
    wCtx.beginPath();
    wCtx.ellipse(sx, groundY + 8, 22, 7, 0, Math.PI, 0);
    wCtx.fill();
  });

  // Draw Landmarks
  LANDMARKS.forEach((lm) => {
    const sx = lm.x - camX;
    if (sx < -240 || sx > W + 240) return;
    drawLandmark(sx, groundY, lm);
  });

  // Traffic cars
  state.traffic.forEach((car) => {
    const sx = car.x - camX;
    if (sx < -120 || sx > W + 120) return;
    wCtx.fillStyle = car.color;
    wCtx.beginPath();
    wCtx.roundRect(sx - 42, groundY - 26, 84, 28, 8);
    wCtx.fill();
    wCtx.fillStyle = '#ffe599';
    wCtx.fillRect(car.vx > 0 ? sx + 34 : sx - 42, groundY - 14, 8, 6);
    if (car.honkTimer > 0) {
      drawSpeechBubble(wCtx, sx, groundY - 46, 'HONK!');
    }
  });

  // Officer Carolina Roaming Van
  const cx = state.carolinaX - camX;
  if (cx > -140 && cx < W + 140) {
    wCtx.fillStyle = '#1d3557';
    wCtx.beginPath();
    wCtx.roundRect(cx - 48, groundY - 36, 96, 36, 8);
    wCtx.fill();
    wCtx.fillStyle = '#a8dadc';
    wCtx.fillRect(cx - 34, groundY - 30, 32, 14);
    // Lightbar
    wCtx.fillStyle = Math.sin(state.time * 10) > 0 ? '#ff5e6c' : '#66b8ff';
    wCtx.fillRect(cx - 10, groundY - 42, 20, 6);
    wCtx.fillStyle = '#fff6e5';
    wCtx.font = 'bold 10px Nunito, sans-serif';
    wCtx.textAlign = 'center';
    wCtx.fillText('Officer Carolina', cx, groundY - 48);
    if (state.reactions.carolinaTimer > 0) {
      drawSpeechBubble(wCtx, cx, groundY - 68, '👋 ¡Hola!');
    }
  }

  // Mr. Homemaker on Scooter + Diegetic Bag Gauges
  drawRider(state.rider.x - camX, groundY + state.rider.yOffset);

  // Raindrops
  wCtx.strokeStyle = 'rgba(180, 215, 255, 0.34)';
  wCtx.lineWidth = 1.3;
  wCtx.beginPath();
  state.rain.forEach((r) => {
    wCtx.moveTo(r.x, r.y);
    wCtx.lineTo(r.x - 4, r.y + r.len);
  });
  wCtx.stroke();
}

function drawLandmark(sx, groundY, lm) {
  wCtx.save();
  if (lm.id === 'welcome') {
    wCtx.strokeStyle = '#ffbe55';
    wCtx.lineWidth = 6;
    wCtx.beginPath();
    wCtx.moveTo(sx - 65, groundY);
    wCtx.lineTo(sx - 65, groundY - 135);
    wCtx.lineTo(sx + 65, groundY - 135);
    wCtx.lineTo(sx + 65, groundY);
    wCtx.stroke();
    wCtx.fillStyle = '#1b2646';
    wCtx.fillRect(sx - 92, groundY - 152, 184, 28);
    wCtx.fillStyle = '#ffd993';
    wCtx.font = 'bold 10px Nunito, sans-serif';
    wCtx.textAlign = 'center';
    wCtx.fillText('BIENVENIDOS A AGUASCALIENTES', sx, groundY - 134);
  } else if (lm.id === 'tacos') {
    // Original vintage white/navy/gold neighborhood sign for Don Martín's Tacos
    wCtx.fillStyle = '#252a40';
    wCtx.fillRect(sx - 85, groundY - 118, 170, 118);
    wCtx.fillStyle = '#fdf8ee';
    wCtx.strokeStyle = '#1b2e59';
    wCtx.lineWidth = 4;
    wCtx.fillRect(sx - 74, groundY - 144, 148, 38);
    wCtx.strokeRect(sx - 74, groundY - 144, 148, 38);
    wCtx.strokeStyle = '#d4a238';
    wCtx.lineWidth = 1.5;
    wCtx.strokeRect(sx - 70, groundY - 140, 140, 30);
    wCtx.fillStyle = '#1b2e59';
    wCtx.font = 'bold 13px Georgia, serif';
    wCtx.textAlign = 'center';
    wCtx.fillText("Don Martín's Tacos", sx, groundY - 121);
    // Warm comal window
    wCtx.fillStyle = '#ffbe55';
    wCtx.fillRect(sx - 56, groundY - 82, 112, 46);
    wCtx.fillStyle = '#5c2c18';
    wCtx.font = 'bold 11px Nunito, sans-serif';
    wCtx.fillText('Martín & Cuquita', sx, groundY - 56);
  } else if (lm.id === 'coach') {
    const bounce = state.reactions.coachBounce > 0 ? Math.sin(state.time * 18) * 5 : 0;
    wCtx.fillStyle = '#1c2b45';
    wCtx.fillRect(sx - 75, groundY - 115, 150, 115);
    wCtx.fillStyle = '#0f172a';
    wCtx.strokeStyle = '#64e2cf';
    wCtx.lineWidth = 2.5;
    wCtx.fillRect(sx - 66, groundY - 134, 132, 28);
    wCtx.strokeRect(sx - 66, groundY - 134, 132, 28);
    wCtx.fillStyle = '#64e2cf';
    wCtx.font = 'bold 12px Nunito, sans-serif';
    wCtx.textAlign = 'center';
    wCtx.fillText('🏋️ Gym Coach Noé', sx, groundY - 116);
    // Coach character
    wCtx.fillStyle = '#f4a261';
    wCtx.beginPath();
    wCtx.arc(sx, groundY - 48 + bounce, 11, 0, Math.PI * 2);
    wCtx.fill();
    wCtx.fillStyle = '#2ec4b6';
    wCtx.fillRect(sx - 12, groundY - 36 + bounce, 24, 34);
  } else if (lm.id === 'parroquia') {
    wCtx.fillStyle = '#3d3342';
    wCtx.fillRect(sx - 70, groundY - 140, 140, 140);
    wCtx.fillRect(sx - 65, groundY - 185, 32, 45);
    wCtx.fillRect(sx + 33, groundY - 185, 32, 45);
    wCtx.fillStyle = '#e8c696';
    wCtx.beginPath();
    wCtx.moveTo(sx - 65, groundY - 185);
    wCtx.lineTo(sx - 49, groundY - 210);
    wCtx.lineTo(sx - 33, groundY - 185);
    wCtx.fill();
    wCtx.beginPath();
    wCtx.moveTo(sx + 33, groundY - 185);
    wCtx.lineTo(sx + 49, groundY - 210);
    wCtx.lineTo(sx + 65, groundY - 185);
    wCtx.fill();
    wCtx.fillStyle = '#ffd993';
    wCtx.font = 'bold 11px Nunito, sans-serif';
    wCtx.textAlign = 'center';
    wCtx.fillText('Parroquia', sx, groundY - 108);
  } else if (lm.id === 'farmacia') {
    wCtx.fillStyle = '#1d2d44';
    wCtx.fillRect(sx - 62, groundY - 98, 124, 98);
    wCtx.fillStyle = '#22c55e';
    wCtx.fillRect(sx - 16, groundY - 128, 32, 10);
    wCtx.fillRect(sx - 5, groundY - 139, 10, 32);
    wCtx.fillStyle = '#dcfce7';
    wCtx.font = 'bold 10px Nunito, sans-serif';
    wCtx.textAlign = 'center';
    wCtx.fillText('Farmacia La Esperanza', sx, groundY - 82);
  } else if (lm.id === 'minisuper') {
    wCtx.fillStyle = '#3b242c';
    wCtx.fillRect(sx - 68, groundY - 96, 136, 96);
    wCtx.fillStyle = '#ef4444';
    wCtx.fillRect(sx - 68, groundY - 112, 136, 16);
    wCtx.fillStyle = '#facc15';
    wCtx.fillRect(sx - 68, groundY - 98, 136, 5);
    wCtx.fillStyle = '#fff';
    wCtx.font = 'bold 10px Nunito, sans-serif';
    wCtx.textAlign = 'center';
    wCtx.fillText('Minisúper El Faro', sx, groundY - 100);
  } else if (lm.id === 'agua') {
    wCtx.fillStyle = '#15324d';
    wCtx.fillRect(sx - 48, groundY - 84, 96, 84);
    wCtx.fillStyle = '#38bdf8';
    wCtx.fillRect(sx - 34, groundY - 62, 22, 34);
    wCtx.fillRect(sx + 10, groundY - 62, 22, 34);
    wCtx.fillStyle = '#bae6fd';
    wCtx.font = 'bold 10px Nunito, sans-serif';
    wCtx.textAlign = 'center';
    wCtx.fillText('Agua El Manantial', sx, groundY - 92);
  } else if (lm.id === 'parque') {
    // Lit wet basketball court + hoop + bench
    wCtx.fillStyle = '#1c3b36';
    wCtx.fillRect(sx - 80, groundY - 8, 160, 10);
    wCtx.fillStyle = '#94a3b8';
    wCtx.fillRect(sx + 44, groundY - 96, 5, 96);
    wCtx.fillStyle = '#f8fafc';
    wCtx.fillRect(sx + 30, groundY - 108, 22, 18);
    wCtx.strokeStyle = '#fb923c';
    wCtx.lineWidth = 3;
    wCtx.beginPath();
    wCtx.moveTo(sx + 20, groundY - 92);
    wCtx.lineTo(sx + 34, groundY - 92);
    wCtx.stroke();
    const ballY = state.reactions.parqueBounce > 0
      ? groundY - 12 - Math.abs(Math.sin(state.time * 12)) * 34
      : groundY - 12;
    wCtx.fillStyle = '#fb923c';
    wCtx.beginPath();
    wCtx.arc(sx, ballY, 8, 0, Math.PI * 2);
    wCtx.fill();
    wCtx.fillStyle = '#fed7aa';
    wCtx.font = 'bold 10px Nunito, sans-serif';
    wCtx.textAlign = 'center';
    wCtx.fillText('Parque del Barrio', sx, groundY - 118);
  } else if (lm.id === 'devil') {
    wCtx.fillStyle = '#161124';
    wCtx.fillRect(sx - 44, groundY - 92, 88, 92);
    wCtx.fillStyle = state.reactions.devilTimer > 0 ? '#ffd97d' : '#c98bff';
    wCtx.beginPath();
    wCtx.arc(sx, groundY - 46, 8, 0, Math.PI * 2);
    wCtx.fill();
    wCtx.fillStyle = '#e9d5ff';
    wCtx.font = 'bold 10px Nunito, sans-serif';
    wCtx.textAlign = 'center';
    wCtx.fillText('Shadowy Alcove', sx, groundY - 102);
  } else if (lm.id === 'isaac') {
    wCtx.fillStyle = '#2d3250';
    wCtx.fillRect(sx - 54, groundY - 92, 108, 92);
    wCtx.fillStyle = '#ffd993';
    wCtx.font = 'bold 11px Nunito, sans-serif';
    wCtx.textAlign = 'center';
    wCtx.fillText('Isaac & Puppy Barto 🐶', sx, groundY - 102);
    if (state.reactions.bartoTimer > 0) {
      drawSpeechBubble(wCtx, sx, groundY - 122, '🐶 Arf! ♥');
    }
  } else if (lm.id === 'canelita') {
    wCtx.fillStyle = '#3d2c4a';
    wCtx.fillRect(sx - 48, groundY - 82, 96, 82);
    wCtx.fillStyle = '#fbcfe8';
    wCtx.font = 'bold 11px Nunito, sans-serif';
    wCtx.textAlign = 'center';
    wCtx.fillText('Canelita 💐', sx, groundY - 92);
  } else if (lm.id === 'home') {
    const theme = HOUSE_THEMES[config.theme] || HOUSE_THEMES.terracotta;
    const lights = LIGHT_COLORS[config.color] || LIGHT_COLORS.gold;
    wCtx.fillStyle = theme.wall;
    wCtx.fillRect(sx - 105, groundY - 130, 210, 130);
    wCtx.fillStyle = theme.roof;
    wCtx.beginPath();
    wCtx.moveTo(sx - 118, groundY - 130);
    wCtx.lineTo(sx, groundY - 178);
    wCtx.lineTo(sx + 118, groundY - 130);
    wCtx.closePath();
    wCtx.fill();
    // Festive string lights
    for (let i = -90; i <= 90; i += 22) {
      const idx = Math.abs(Math.floor(i / 22)) % lights.length;
      wCtx.fillStyle = lights[idx];
      wCtx.beginPath();
      wCtx.arc(sx + i, groundY - 126 + Math.sin(i * 0.08) * 5, 4, 0, Math.PI * 2);
      wCtx.fill();
    }
    // Estrella navideña lantern
    wCtx.fillStyle = '#ffd97d';
    wCtx.beginPath();
    wCtx.arc(sx, groundY - 188, 10, 0, Math.PI * 2);
    wCtx.fill();
    // Signboard
    wCtx.fillStyle = theme.trim;
    wCtx.fillRect(sx - 86, groundY - 112, 172, 26);
    wCtx.fillStyle = '#2a1810';
    wCtx.font = 'bold 12px Georgia, serif';
    wCtx.textAlign = 'center';
    wCtx.fillText(config.home, sx, groundY - 95);
    // Warm door & window
    wCtx.fillStyle = '#ffcf70';
    wCtx.fillRect(sx - 18, groundY - 66, 36, 66);
  }
  wCtx.restore();
}

function drawRider(sx, sy) {
  wCtx.save();
  wCtx.translate(sx, sy);
  wCtx.scale(state.rider.facing, 1);

  // Headlight beam
  const beamAlpha = state.rider.headlightFlash > 0 ? 0.45 : 0.2;
  const beam = wCtx.createLinearGradient(22, -24, 190, 0);
  beam.addColorStop(0, `rgba(255, 232, 160, ${beamAlpha})`);
  beam.addColorStop(1, 'rgba(255, 232, 160, 0)');
  wCtx.fillStyle = beam;
  wCtx.beginPath();
  wCtx.moveTo(22, -24);
  wCtx.lineTo(190, -52);
  wCtx.lineTo(190, 8);
  wCtx.closePath();
  wCtx.fill();

  // Wheels
  wCtx.fillStyle = '#0f172a';
  wCtx.beginPath(); wCtx.arc(-18, -10, 10, 0, Math.PI * 2); wCtx.fill();
  wCtx.beginPath(); wCtx.arc(20, -10, 10, 0, Math.PI * 2); wCtx.fill();

  // Scooter body
  wCtx.fillStyle = '#e76f51';
  wCtx.beginPath();
  wCtx.roundRect(-24, -26, 48, 15, 7);
  wCtx.fill();

  // Delivery bag on back + diegetic Warmth/Pack gauges
  wCtx.fillStyle = '#942e29';
  wCtx.fillRect(-34, -44, 20, 20);
  wCtx.fillStyle = '#ffbe55';
  wCtx.fillRect(-32, -41, 16 * (state.bagWarmth / 100), 3);
  wCtx.fillStyle = '#66d19e';
  wCtx.fillRect(-32, -36, 16 * (state.bagPack / 100), 3);

  // Mr. Homemaker
  wCtx.fillStyle = '#1d3557';
  wCtx.fillRect(-8, -46, 16, 22);
  wCtx.fillStyle = '#f4a261';
  wCtx.beginPath();
  wCtx.arc(0, -54, 9, 0, Math.PI * 2);
  wCtx.fill();
  wCtx.fillStyle = '#ffd97d'; // Helmet
  wCtx.beginPath();
  wCtx.arc(0, -56, 9, Math.PI, 0);
  wCtx.fill();
  wCtx.restore();

  if (state.rider.beepTimer > 0) {
    drawSpeechBubble(wCtx, sx, sy - 80, 'BEEP!');
  } else if (state.rider.speechTimer > 0 && state.rider.speechText) {
    drawSpeechBubble(wCtx, sx, sy - 82, state.rider.speechText);
  }
}

function drawSpeechBubble(ctx, x, y, text) {
  ctx.save();
  ctx.font = 'bold 12px Nunito, sans-serif';
  const tw = ctx.measureText(text).width + 18;
  ctx.fillStyle = 'rgba(255, 246, 229, 0.96)';
  ctx.beginPath();
  ctx.roundRect(x - tw / 2, y - 16, tw, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#2a1810';
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawClimaxScene(dt) {
  state.climaxAnim += dt;
  const W = vignetteCanvas.width;
  const H = vignetteCanvas.height;
  vCtx.fillStyle = '#131b33';
  vCtx.fillRect(0, 0, W, H);

  // Estrella navideña glow
  const glow = vCtx.createRadialGradient(W / 2, 42, 8, W / 2, 42, 160);
  glow.addColorStop(0, 'rgba(255, 217, 125, 0.85)');
  glow.addColorStop(1, 'rgba(255, 217, 125, 0)');
  vCtx.fillStyle = glow;
  vCtx.beginPath();
  vCtx.arc(W / 2, 42, 160, 0, Math.PI * 2);
  vCtx.fill();

  vCtx.fillStyle = '#ffd97d';
  vCtx.font = 'bold 28px serif';
  vCtx.textAlign = 'center';
  vCtx.fillText('✦', W / 2, 52);

  // Feast table
  vCtx.fillStyle = '#7c3f2c';
  vCtx.fillRect(170, 225, 420, 22);
  vCtx.fillStyle = '#fbf1dc';
  vCtx.fillRect(180, 219, 400, 10);

  // Selected meal centerpiece
  const mealInfo = MEALS[config.meal] || MEALS.tamales;
  vCtx.font = '46px serif';
  vCtx.fillText(mealInfo.icon, W / 2, 206);
  vCtx.font = 'bold 14px Nunito, sans-serif';
  vCtx.fillStyle = '#ffd993';
  vCtx.fillText(mealInfo[state.lang], W / 2, 268);

  // Family & guests around table
  [215, 285, 475, 545].forEach((gx, idx) => {
    vCtx.fillStyle = ['#e76f51', '#2a9d8f', '#e9c46a', '#f4a261'][idx];
    vCtx.beginPath();
    vCtx.arc(gx, 195, 16, 0, Math.PI * 2);
    vCtx.fill();
  });

  // Rising golden Christmas fireflies
  state.fireflies.forEach((f) => {
    f.x += (f.vx + Math.sin(state.climaxAnim * 2 + f.phase) * 14) * dt;
    f.y += f.vy * dt;
    if (f.y < 24) {
      f.y = 225;
      f.x = 240 + Math.random() * 280;
    }
    const alpha = 0.5 + 0.5 * Math.sin(state.climaxAnim * 5 + f.phase);
    vCtx.fillStyle = `rgba(255, 217, 110, ${alpha})`;
    vCtx.beginPath();
    vCtx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
    vCtx.fill();
  });
}

// ================= MAIN LOOP =================
let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  state.time += dt;

  // Update rain
  const W = window.innerWidth;
  const H = window.innerHeight;
  while (state.rain.length < 130) {
    state.rain.push({ x: Math.random() * (W + 80), y: Math.random() * H, len: 10 + Math.random() * 12, spd: 460 + Math.random() * 220 });
  }
  state.rain.forEach((r) => {
    r.x -= 95 * dt;
    r.y += r.spd * dt;
    if (r.y > H) { r.y = -20; r.x = Math.random() * (W + 80); }
  });

  if (state.mode === 'riding' && !state.mapOpen) {
    const accel = 540;
    if (state.keys.right) { state.rider.vx += accel * dt; state.rider.facing = 1; }
    if (state.keys.left) { state.rider.vx -= accel * dt; state.rider.facing = -1; }
    if (state.keys.brake) state.rider.vx *= Math.pow(0.05, dt);
    state.rider.vx *= Math.pow(0.32, dt);
    state.rider.vx = clamp(state.rider.vx, -270, 290);
    state.rider.x = clamp(state.rider.x + state.rider.vx * dt, 60, WORLD_WIDTH - 90);

    // Jump / Hop physics
    if (state.rider.yOffset < 0 || state.rider.vy < 0) {
      state.rider.vy += 980 * dt;
      state.rider.yOffset += state.rider.vy * dt;
      if (state.rider.yOffset >= 0) {
        state.rider.yOffset = 0;
        state.rider.vy = 0;
      }
    }

    // Puddle & Tope hits
    if (state.rider.yOffset >= -4 && Math.abs(state.rider.vx) > 90) {
      state.puddles.forEach((px) => {
        if (Math.abs(state.rider.x - px) < 20) {
          state.bagWarmth = Math.max(25, state.bagWarmth - 18 * dt);
          state.bagPack = Math.max(25, state.bagPack - 24 * dt);
          if (Math.random() < 0.08) {
            state.puddlesHit++;
            sound.playSplash();
          }
        }
      });
    }

    if (state.phase === 'to_tacos') {
      state.pickupTimer = Math.max(0, state.pickupTimer - dt);
    } else if (state.phase === 'to_customer') {
      state.bagWarmth = Math.max(20, state.bagWarmth - 1.1 * dt);
    }

    // Carolina roaming
    state.carolinaX += state.carolinaDir * 68 * dt;
    if (state.carolinaX > 2900) state.carolinaDir = -1;
    if (state.carolinaX < 1400) state.carolinaDir = 1;

    // Traffic
    state.traffic.forEach((car) => {
      car.x += car.vx * dt;
      if (car.x < 100) car.x = WORLD_WIDTH - 100;
      if (car.x > WORLD_WIDTH - 100) car.x = 100;
      if (car.honkTimer > 0) car.honkTimer -= dt;
    });

    // Timers
    if (state.rider.headlightFlash > 0) state.rider.headlightFlash -= dt;
    if (state.rider.beepTimer > 0) state.rider.beepTimer -= dt;
    if (state.rider.speechTimer > 0) state.rider.speechTimer -= dt;
    if (state.reactions.bartoTimer > 0) state.reactions.bartoTimer -= dt;
    if (state.reactions.carolinaTimer > 0) state.reactions.carolinaTimer -= dt;
    if (state.reactions.devilTimer > 0) state.reactions.devilTimer -= dt;
    if (state.reactions.parqueBounce > 0) state.reactions.parqueBounce -= dt;
    if (state.reactions.coachBounce > 0) state.reactions.coachBounce -= dt;
    if (state.parroquiaBellCooldown > 0) state.parroquiaBellCooldown -= dt;

    // First-pass Coach Noé greeting
    if (!state.coachGreeted && Math.abs(state.rider.x - 780) < 120) {
      state.coachGreeted = true;
      state.rider.speechText = '¡Hola, Coach!';
      state.rider.speechTimer = 2.4;
      state.reactions.coachBounce = 1.6;
      sound.playTone(660, 0.14, 'triangle', 0.06, 0);
    }

    // Parroquia bell chime on pass
    if (state.parroquiaBellCooldown <= 0 && Math.abs(state.rider.x - 1960) < 90) {
      state.parroquiaBellCooldown = 14;
      sound.playChurchBell();
    }

    // Neighborhood spots 1-line toasts
    LANDMARKS.filter((l) => l.type === 'hood').forEach((lm) => {
      if (Math.abs(state.rider.x - lm.x) < 75 && !state.hoodToastCooldowns[lm.id]) {
        state.hoodToastCooldowns[lm.id] = true;
        showToast(I18N[state.lang].hoodToasts[lm.toastKey], 2800);
      }
    });

    updateHUD();
    drawMinimap();
  }

  drawWorld();
  if (state.mapOpen) drawTownMap();
  if (state.mode === 'climax') drawClimaxScene(dt);

  requestAnimationFrame(loop);
}

// ================= CONTROLS & EVENT LISTENERS =================
function startGame() {
  sound.unlock();
  el.titleOverlay.classList.add('hidden');
  el.hudLayer.classList.remove('hidden');
  setTouchControls(state.touchControls);
  openOrderSlip('');
}

function resetShift() {
  state.hearts = 0;
  state.orderIndex = 0;
  state.phase = 'to_tacos';
  state.careScores = [];
  state.kindnesses = 0;
  state.bounties = 0;
  state.puddlesHit = 0;
  state.bartoPetted = false;
  state.coachGreeted = false;
  state.coachDone = false;
  state.carolinaDone = false;
  state.devilDone = false;
  state.hoodToastCooldowns = {};
  state.rider.x = 240;
  state.rider.vx = 0;
  el.finaleOverlay.classList.add('hidden');
  openOrderSlip('');
}

function setTouchControls(on) {
  state.touchControls = on;
  document.body.classList.toggle('touch-controls-on', on);
  el.touchDrivePad.classList.toggle('hidden', !on);
  el.touchActionPad.classList.toggle('hidden', !on);
  document.getElementById('btn-touch-toggle').classList.toggle('active', on);
  el.touchToggleLabel.textContent = on ? t('controlsOn') : t('controlsOff');
}

function bindHoldBtn(btn, onDown, onUp) {
  const start = (e) => { e.preventDefault(); sound.unlock(); btn.classList.add('pressed'); onDown(); };
  const end = (e) => { e.preventDefault(); btn.classList.remove('pressed'); onUp(); };
  btn.addEventListener('pointerdown', start);
  btn.addEventListener('pointerup', end);
  btn.addEventListener('pointercancel', end);
  btn.addEventListener('pointerleave', end);
}

bindHoldBtn(document.getElementById('btn-touch-left'), () => { state.keys.left = true; }, () => { state.keys.left = false; });
bindHoldBtn(document.getElementById('btn-touch-right'), () => { state.keys.right = true; }, () => { state.keys.right = false; });
bindHoldBtn(document.getElementById('btn-touch-brake'), () => { state.keys.brake = true; }, () => { state.keys.brake = false; });

document.getElementById('btn-touch-hop').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  sound.unlock();
  if (state.rider.yOffset === 0) state.rider.vy = -340;
});
document.getElementById('btn-touch-honk').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  triggerHonk();
});
document.getElementById('btn-touch-map').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  toggleMap();
});
document.getElementById('btn-touch-interact').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  handleInteract();
});

function toggleMap() {
  state.mapOpen = !state.mapOpen;
  el.townMapOverlay.classList.toggle('hidden', !state.mapOpen);
  if (state.mapOpen) drawTownMap();
}

window.addEventListener('keydown', (e) => {
  if (e.target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
  const k = e.key.toLowerCase();
  if (k === 'a' || e.key === 'ArrowLeft') state.keys.left = true;
  if (k === 'd' || e.key === 'ArrowRight') state.keys.right = true;
  if (k === 's' || e.key === ' ') state.keys.brake = true;
  if ((k === 'w' || e.key === 'ArrowUp') && state.rider.yOffset === 0) {
    sound.unlock();
    state.rider.vy = -340;
  }
  if (k === 'h') triggerHonk();
  if (k === 'm') toggleMap();
  if (k === 'escape' && state.mapOpen) toggleMap();
  if (k === 'e' || e.key === 'Enter') {
    if (state.mode === 'title') startGame();
    else if (!el.orderSlipOverlay.classList.contains('hidden')) acceptCurrentOrder();
    else if (state.mode === 'riding') handleInteract();
  }
});

window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'a' || e.key === 'ArrowLeft') state.keys.left = false;
  if (k === 'd' || e.key === 'ArrowRight') state.keys.right = false;
  if (k === 's' || e.key === ' ') state.keys.brake = false;
});

// UI Buttons
document.getElementById('btn-start-game').addEventListener('click', startGame);
document.getElementById('btn-accept-order').addEventListener('click', acceptCurrentOrder);
document.getElementById('btn-slip-dinner').addEventListener('click', () => {
  el.orderSlipOverlay.classList.add('hidden');
  triggerClimax();
});
document.getElementById('btn-end-trip').addEventListener('click', triggerClimax);
el.floatingPrompt.addEventListener('click', handleInteract);
document.getElementById('btn-touch-toggle').addEventListener('click', () => setTouchControls(!state.touchControls));
document.getElementById('btn-map').addEventListener('click', toggleMap);
document.getElementById('minimap-panel').addEventListener('click', toggleMap);
document.getElementById('btn-close-map').addEventListener('click', toggleMap);
document.getElementById('btn-play-again').addEventListener('click', resetShift);
document.getElementById('btn-save-postcard').addEventListener('click', savePostcardPng);

// Language Toggle (without resetting gameplay)
function toggleLang() {
  state.lang = state.lang === 'es' ? 'en' : 'es';
  applyLanguageToDOM();
}
document.getElementById('btn-lang-toggle').addEventListener('click', toggleLang);
document.getElementById('btn-title-lang').addEventListener('click', toggleLang);

// Audio & YouTube Bairan
document.getElementById('btn-audio').addEventListener('click', () => {
  sound.unlock();
  sound.setMuted(!sound.muted);
  const btn = document.getElementById('btn-audio');
  btn.classList.toggle('muted', sound.muted);
  document.getElementById('audio-icon').textContent = sound.muted ? '🔇' : '🔊';
  document.getElementById('audio-label').textContent = sound.muted ? 'OFF' : 'ON';
});

el.ytBtn.addEventListener('click', () => {
  sound.unlock();
  if (!el.ytIframeHost.innerHTML) {
    el.ytIframeHost.innerHTML =
      '<iframe src="https://www.youtube.com/embed/oafxkMv4xnc?autoplay=1&enablejsapi=1" allow="autoplay; encrypted-media" allowfullscreen title="Bairan"></iframe>';
    sound.ytActive = true;
    if (sound.customAudio) sound.customAudio.pause();
    el.ytBtn.classList.add('playing');
  }
  el.ytPopover.classList.toggle('hidden');
});
document.getElementById('btn-yt-min').addEventListener('click', () => el.ytPopover.classList.add('hidden'));
document.getElementById('btn-yt-stop').addEventListener('click', () => {
  el.ytIframeHost.innerHTML = '';
  sound.ytActive = false;
  el.ytBtn.classList.remove('playing');
  el.ytPopover.classList.add('hidden');
});

document.getElementById('custom-song-input').addEventListener('change', (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  sound.setCustomSong(file);
  document.getElementById('custom-song-name').textContent = `♪ ${file.name}`;
  document.getElementById('custom-song-status').classList.remove('hidden');
});
document.getElementById('btn-clear-song').addEventListener('click', () => {
  sound.clearCustomSong();
  document.getElementById('custom-song-status').classList.add('hidden');
});

// Info Modal
document.getElementById('btn-info').addEventListener('click', () => el.infoOverlay.classList.remove('hidden'));
document.getElementById('btn-title-info').addEventListener('click', () => el.infoOverlay.classList.remove('hidden'));
document.getElementById('btn-close-info').addEventListener('click', () => el.infoOverlay.classList.add('hidden'));

// Personalize & Share Modal
function openPersonalizeModal() {
  document.getElementById('pers-home').value = config.home;
  document.getElementById('pers-theme').value = config.theme;
  document.getElementById('pers-color').value = config.color;
  document.getElementById('pers-from').value = config.from;
  document.getElementById('pers-to').value = config.to;
  document.getElementById('pers-meal').value = config.meal;
  document.getElementById('pers-lang').value = state.lang;
  document.getElementById('pers-wish').value = config.wish;
  document.getElementById('pers-copy-feedback').classList.add('hidden');
  el.personalizeOverlay.classList.remove('hidden');
}

function readPersonalizeForm() {
  config.home = (document.getElementById('pers-home').value || 'Home Sweet Home').trim().slice(0, 28) || 'Home Sweet Home';
  config.theme = HOUSE_THEMES[document.getElementById('pers-theme').value] ? document.getElementById('pers-theme').value : 'terracotta';
  config.color = LIGHT_COLORS[document.getElementById('pers-color').value] ? document.getElementById('pers-color').value : 'gold';
  config.from = document.getElementById('pers-from').value.trim().slice(0, 22);
  config.to = document.getElementById('pers-to').value.trim().slice(0, 22);
  config.meal = MEALS[document.getElementById('pers-meal').value] ? document.getElementById('pers-meal').value : 'tamales';
  config.wish = document.getElementById('pers-wish').value.trim().slice(0, 90);
  const chosenLang = document.getElementById('pers-lang').value;
  if (chosenLang === 'en' || chosenLang === 'es') {
    state.lang = chosenLang;
    config.lang = chosenLang;
  }
  applyLanguageToDOM();
}

document.getElementById('btn-personalize-title').addEventListener('click', openPersonalizeModal);
document.getElementById('btn-personalize-finale').addEventListener('click', openPersonalizeModal);
document.getElementById('btn-close-personalize').addEventListener('click', () => el.personalizeOverlay.classList.add('hidden'));

document.getElementById('personalize-form').addEventListener('submit', (e) => {
  e.preventDefault();
  readPersonalizeForm();
  window.history.replaceState({}, '', buildGiftUrl());
  el.personalizeOverlay.classList.add('hidden');
  showToast(`🎁 ${config.home}`);
});

document.getElementById('btn-copy-gift-link').addEventListener('click', async () => {
  readPersonalizeForm();
  const giftUrl = buildGiftUrl();
  try {
    await navigator.clipboard.writeText(giftUrl);
  } catch {
    // Fallback
  }
  const fb = document.getElementById('pers-copy-feedback');
  fb.textContent = t('copySuccess');
  fb.classList.remove('hidden');
});

document.getElementById('btn-native-share').addEventListener('click', async () => {
  readPersonalizeForm();
  const giftUrl = buildGiftUrl();
  if (navigator.share) {
    navigator.share({
      title: 'Everything is Love: Midnight Rain',
      text: `${config.home} — Everything is Love: Midnight Rain`,
      url: giftUrl,
    }).catch(() => {});
  } else {
    document.getElementById('btn-copy-gift-link').click();
  }
});

// ================= INIT =================
window.addEventListener('resize', resizeWorld);
resizeWorld();
applyLanguageToDOM();
requestAnimationFrame(loop);
