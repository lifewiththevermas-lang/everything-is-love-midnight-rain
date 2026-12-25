export const WORLD_WIDTH = 5500;
export const VIRTUAL_HEIGHT = 720;
export const ROAD_Y = 568;

// Illuminated Aguascalientes entrance board standing right beside the Parroquia (Church) courtyard mid-town
export const CITY_BOARD = {
  id: 'welcome',
  x: 3395,
  title: 'BIENVENIDOS A',
  city: 'AGUASCALIENTES',
};

// Mysterious shadowy stone archway where the little devil quietly watches the rainy town
export const SHADOW_ALCOVE = {
  id: 'shadow_alcove',
  x: 2635,
  name: 'Shadowy Alcove',
  easterEggTitle: 'Even the Shadows Notice Love',
};

// Everyday Aguascalientes neighborhood spots with muted map markers & non-intrusive passby toasts
export const NEIGHBORHOOD_SPOTS = [
  {
    id: 'oxxo',
    type: 'oxxo',
    name: 'OXXO 24h',
    shortName: 'OXXO',
    x: 755,
    width: 140,
    height: 156,
    momentKey: 'oxxo',
  },
  {
    id: 'water',
    type: 'water',
    name: 'Agua Pura El Manantial',
    shortName: 'Agua Pura',
    x: 2005,
    width: 124,
    height: 150,
    momentKey: 'water',
  },
  {
    id: 'park',
    type: 'park',
    name: 'Parque del Barrio',
    shortName: 'Parque',
    x: 3625,
    width: 152,
    height: 168,
    momentKey: 'park',
  },
  {
    id: 'pharmacy',
    type: 'pharmacy',
    name: 'Farmacia La Esperanza',
    shortName: 'Farmacia',
    x: 4790,
    width: 136,
    height: 162,
    momentKey: 'pharmacy',
  },
];

export const LANDMARKS = {
  home: {
    id: 'home',
    name: 'Home Sweet Home',
    shortName: 'Home Sweet Home',
    subtitle: 'Bringing love home for the festival season',
    x: 330,
    type: 'home',
    wallColor: '#C96B4B',
    trimColor: '#F3D299',
    roofColor: '#7C352B',
    width: 260,
    height: 225,
  },
  isaac: {
    id: 'isaac',
    name: 'Casa de Isaac & Barto',
    shortName: 'Isaac & Barto',
    subtitle: 'Yellow shutters & lively puppy Barto',
    x: 1180,
    type: 'house',
    wallColor: '#D68B4C',
    trimColor: '#F7DC94',
    roofColor: '#81392E',
    width: 220,
    height: 215,
  },
  gym: {
    id: 'gym',
    name: 'Gym Coach Noé',
    shortName: 'Gym Coach Noé',
    subtitle: 'Warm midnight fitness & recovery lights',
    x: 1710,
    type: 'gym',
    wallColor: '#2E475C',
    trimColor: '#7CE4D2',
    roofColor: '#1B2D3D',
    width: 245,
    height: 222,
  },
  chef: {
    id: 'chef',
    name: "Don Martín's Tacos",
    shortName: "Don Martín's",
    subtitle: 'De Martín & Diana · Aguascalientes',
    x: 2270,
    type: 'chef',
    wallColor: '#B7473A',
    trimColor: '#F6C270',
    roofColor: '#6D2824',
    width: 290,
    height: 235,
  },
  church: {
    id: 'church',
    name: 'Parroquia de Aguascalientes',
    shortName: 'Parroquia Church',
    subtitle: 'Twin bell towers & stained glass',
    x: 3110,
    type: 'church',
    wallColor: '#C29D76',
    trimColor: '#F5D699',
    roofColor: '#78503A',
    width: 320,
    height: 285,
  },
  alejandra: {
    id: 'alejandra',
    name: 'Balcón de Alejandra',
    shortName: 'Balcón Alejandra',
    subtitle: 'Wrought-iron upstairs study',
    x: 3860,
    type: 'balcony',
    wallColor: '#3C6985',
    trimColor: '#F4CE85',
    roofColor: '#2B3E56',
    width: 230,
    height: 255,
  },
  lucia: {
    id: 'lucia',
    name: 'Casa de Lucía',
    shortName: 'Casa de Lucía',
    subtitle: 'Candlelit wooden doorway',
    x: 4480,
    type: 'house',
    wallColor: '#984B52',
    trimColor: '#F4CA86',
    roofColor: '#5B2930',
    width: 235,
    height: 222,
  },
  sofia: {
    id: 'sofia',
    name: 'Clínica La Esperanza',
    shortName: 'Clínica Sofía',
    subtitle: "Sofía's warm night-shift awning",
    x: 5120,
    type: 'clinic',
    wallColor: '#487678',
    trimColor: '#F5D692',
    roofColor: '#2A4A4F',
    width: 270,
    height: 240,
  },
};

export const LANDMARK_LIST = Object.values(LANDMARKS);

// Streetlamps spaced rhythmically along the rainy avenue (framing the Aguascalientes welcome board beside the Parroquia!)
export const STREETLAMP_POSITIONS = [
  160, 560, 960, 1445, 1940, 2085, 2500, 2860, 3275, 3530, 3700, 4080, 4300, 4740, 4960, 5340,
];

// Road obstacles positioned between landmarks (clear of Parroquia, welcome board, Gym Coach Noé & doors)
export const OBSTACLES = [
  { id: 'obs-1', type: 'puddle', x: 880, width: 96, severity: 1.0 },
  { id: 'obs-2', type: 'tope', x: 1470, width: 58, severity: 1.0 },
  { id: 'obs-3', type: 'puddle', x: 1930, width: 100, severity: 1.1 },
  { id: 'obs-4', type: 'cobble', x: 2510, width: 110, severity: 0.7 },
  { id: 'obs-5', type: 'tope', x: 2875, width: 58, severity: 1.05 },
  { id: 'obs-6', type: 'puddle', x: 3535, width: 92, severity: 1.1 },
  { id: 'obs-7', type: 'tope', x: 4035, width: 60, severity: 1.1 },
  { id: 'obs-8', type: 'puddle', x: 4240, width: 108, severity: 1.15 },
  { id: 'obs-9', type: 'cobble', x: 4680, width: 115, severity: 0.85 },
  { id: 'obs-10', type: 'puddle', x: 4915, width: 98, severity: 1.1 },
];

// Optional street kindness encounters scattered along the route (including Gym Coach Noé!)
export const STREET_ENCOUNTERS = [
  {
    id: 'puppy',
    name: 'Canelita the Stray Puppy',
    shortName: 'Canelita',
    prompt: 'Shelter Canelita the shivering puppy',
    x: 1390,
    hearts: 3,
    eyebrow: 'STREET KINDNESS • CANELITA',
    title: 'A Little Shiver Under the Eaves',
    speaker: 'Mr. Homemaker',
    introText:
      'A tiny cinnamon puppy is curled beside a splashing gutter, trembling as rain drips off the terracotta tiles. Pausing will cost a few degrees of warmth if you have food, but she looks straight up at your headlight.',
    helpLabel: 'Tuck dry towel around Canelita (+3\u00A0♥)',
    skipLabel: 'Give a gentle honk and keep riding',
    helpedSpeaker: 'Canelita',
    helpedText:
      'She presses her wet nose into your glove and settles onto the warm dry cloth beneath the dry archway, tail thumping softly against the stone. You feel a quiet glow in your chest.',
    sceneType: 'puppy',
  },
  {
    id: 'gym_coach_noe_member',
    name: 'Gym Coach Noé Member',
    shortName: 'Gym Boost',
    prompt: 'Share a warm post-workout boost at Gym Coach Noé (+3 ♥)',
    x: 1710,
    hearts: 3,
    eyebrow: 'STREET KINDNESS • GYM COACH NOÉ',
    title: 'Warm Post-Workout Boost in the Rain',
    speaker: 'Late-Night Gym Member',
    introText:
      '"Whew, just finished midnight sets at Gym Coach Noé and forgot my jacket!" A tired neighbor is catching their breath under the glowing fairy-lit awning while the December rain pours.',
    helpLabel: 'Share a warm thermos & dry towel (+3\u00A0♥)',
    skipLabel: 'Give a thumbs-up and keep riding',
    helpedSpeaker: 'Gym Coach Noé Member',
    helpedText:
      '"Whoa, hot cinnamon ponche and a warm towel?! Best recovery boost in all of Aguascalientes—¡Feliz Navidad, Mr. Homemaker!" They beam brightly beneath the Gym Coach Noé sign.',
    sceneType: 'gym',
  },
  {
    id: 'oranges',
    name: 'Neighbor Alma',
    shortName: "Alma's Oranges",
    prompt: 'Help Neighbor Alma gather her oranges',
    x: 2825,
    hearts: 3,
    eyebrow: 'STREET KINDNESS • NEIGHBOR ALMA',
    title: 'Bright Oranges in the Rain',
    speaker: 'Neighbor Alma',
    introText:
      '"Ay, mijo! A gust flipped my umbrella inside out and my paper sack tore open!" Six bright oranges are bobbing slowly along the glowing cobblestone curb.',
    helpLabel: 'Gather oranges & share poncho (+3\u00A0♥)',
    skipLabel: 'Apologize kindly — on a hot delivery',
    helpedSpeaker: 'Neighbor Alma',
    helpedText:
      '"Bendito seas, Mr. Homemaker! Anyone waiting for you at home tonight is so lucky to share dinner with the warmest heart on wheels!" She tucks the last orange into her basket beneath the yellow lamp.',
    sceneType: 'oranges',
  },
  {
    id: 'guitarist',
    name: 'Mateo the Guitarist',
    shortName: 'Mateo',
    prompt: 'Help Mateo tie his dripping tarp',
    x: 3640,
    hearts: 4,
    eyebrow: 'STREET KINDNESS • PARQUE DEL BARRIO',
    title: 'Keeping the Cedar Guitar Dry',
    speaker: 'Mateo',
    introText:
      'Street musician Mateo is hunching over his hand-carved acoustic guitar beside Parque del Barrio while a loose café awning flaps overhead, leaking cold rainwater onto his strings.',
    helpLabel: 'Knot the awning corner tight for him (+4\u00A0♥)',
    skipLabel: 'Wave warmly and ride on',
    helpedSpeaker: 'Mateo',
    helpedText:
      '"Gracias, amigo! Listen—my guitar remembers kindness." He strums a velvety bolero chord that echoes softly past the park trees and Parroquia bells every time you ride by.',
    sceneType: 'guitarist',
  },
  {
    id: 'lantern',
    name: 'Fallen Paper Lantern',
    shortName: 'Fallen Farol',
    prompt: 'Re-hang the fallen fiesta lantern',
    x: 4160,
    hearts: 3,
    eyebrow: 'STREET KINDNESS • CALLEJÓN DE LAS FLORES',
    title: 'A Fallen Farol on the Curb',
    speaker: 'Mr. Homemaker',
    introText:
      'A hand-painted amber paper lantern snapped off the balcony line and rests flickering in a dry pocket by the wall. Re-hanging it will light this dark stretch of Aguascalientes.',
    helpLabel: 'Climb the step and re-tie the farol (+3\u00A0♥)',
    skipLabel: 'Leave it for morning and keep rolling',
    helpedSpeaker: 'Midnight Street',
    helpedText:
      'The lantern swings back into place, spilling warm saffron light across the wet petals and puddles below. The whole block feels safer and kinder.',
    sceneType: 'lantern',
  },
];

// Handcrafted 4-order Navidad shift in rainy Aguascalientes (~5-8 min)
export const ORDERS = [
  {
    id: 'order-1',
    number: 1,
    clockTime: '10:35 PM',
    dish: 'Tacos al Pastor y Tamales',
    dishType: 'wrapped',
    puddleSensitivity: 0.65,
    trait: 'Wrapped · Sturdy',
    customerName: 'Isaac & Barto',
    landmarkId: 'isaac',
    hasBarto: true,
    pickupSeconds: 36,
    coolRate: 0.95,
    fragility: 0.72,
    baseHearts: 4,
    rainIntensity: 0.68,
    note: '"Fresh off Don Martín\'s comal with green salsa! Barto is already waiting by the door in his holiday scarf!"',
    chefLine:
      '"¡Buenas noches, Mr. Homemaker! Martín grilled these hot and Diana double-wrapped them in foil—say ¡Feliz Navidad! to Isaac and little Barto!"',
    chefLateLine:
      '"No worry, amigo—Diana kept the bundle tucked right by the comal! Still piping hot for Isaac and Barto!"',
    deliveryGreeting:
      '"Oh, Don Martín\'s Tacos smells like Christmas Eve in Aguascalientes! Look at Barto sniffing your warm delivery bag—go ahead and give him a quick pet!"',
    superBounty: null,
  },
  {
    id: 'order-2',
    number: 2,
    clockTime: '11:02 PM',
    dish: 'Churros y Chocolate Caliente',
    dishType: 'liquid',
    puddleSensitivity: 1.55,
    trait: 'Hot Liquid · Sensitive',
    customerName: 'Alejandra',
    landmarkId: 'alejandra',
    pickupSeconds: 34,
    coolRate: 1.48,
    fragility: 1.18,
    baseHearts: 5,
    rainIntensity: 1.05,
    note: '"Studying alone for finals while it pours... I really need cinnamon and Diana\'s frothy hot chocolate tonight."',
    chefLine:
      '"Diana just whisked the abuelita chocolate until frothy and Martín dusted fresh churros! Don\'t splash through the big puddles past the Parroquia!"',
    chefLateLine:
      '"Gave the chocolate one more whisk so it\'s steaming hot—hurry east past the Parroquia to Alejandra\'s balcony!"',
    deliveryGreeting:
      '"You made it! Wait—before you ride back into the rain... my grandfather used to hum a rainy-night bolero when I got anxious. Would you hum a verse with me from the street?"',
    superBounty: {
      type: 'serenade',
      title: 'Super Bounty: Balcony Serenade',
      eyebrow: 'SUPER BOUNTY • SERENADE FOR ALEJANDRA',
      songTitle: 'Lluvia de Oro',
      maxBonusHearts: 7,
      lyrics: [
        '♪ Bajo la lluvia dorada... ♪',
        '♪ Cada farol te acompaña... ♪',
        '♪ No temas la noche larga... ♪',
        '♪ Todo es amor en la calma... ♪',
      ],
      notes: [
        { time: 1.4, pitch: 261.63, label: 'C' },
        { time: 2.35, pitch: 329.63, label: 'E' },
        { time: 3.3, pitch: 392.0, label: 'G' },
        { time: 4.35, pitch: 329.63, label: 'E' },
        { time: 5.4, pitch: 293.66, label: 'D' },
        { time: 6.35, pitch: 349.23, label: 'F' },
        { time: 7.3, pitch: 440.0, label: 'A' },
        { time: 8.35, pitch: 392.0, label: 'G' },
        { time: 9.4, pitch: 329.63, label: 'E' },
        { time: 10.35, pitch: 392.0, label: 'G' },
        { time: 11.3, pitch: 493.88, label: 'B' },
        { time: 12.35, pitch: 523.25, label: 'C' },
      ],
    },
  },
  {
    id: 'order-3',
    number: 3,
    clockTime: '11:28 PM',
    dish: 'Pozole Rojo Calientito',
    dishType: 'liquid',
    puddleSensitivity: 1.8,
    trait: 'Brimming Broth · Extra Sensitive',
    customerName: 'Lucía',
    landmarkId: 'lucia',
    pickupSeconds: 36,
    coolRate: 1.32,
    fragility: 1.55,
    baseHearts: 6,
    rainIntensity: 1.42,
    note: '"Extra radish and oregano, por favor. The house feels very quiet with the Christmas rain tapping outside."',
    chefLine:
      '"Careful with this one, amigo—Diana filled Martín\'s deep red pozole to the brim! Hop or slow down for every tope so Lucía\'s lid stays sealed!"',
    chefLateLine:
      '"Kept the pozole simmering on low! Ride gentle over the bumps—Lucía loves Don Martín\'s broth intact."',
    deliveryGreeting:
      '"Ah, steam on my glasses already... My family is traveling tonight, and the house gets quiet in this December rain. If your next order can wait a minute, would you sit while I finish my bowl?"',
    superBounty: {
      type: 'dinner',
      title: 'Super Bounty: Dinner Company',
      eyebrow: 'SUPER BOUNTY • TABLE WITH LUCÍA',
      maxBonusHearts: 8,
      steps: [
        {
          speaker: 'Lucía',
          text: 'She ladles crisp radish and lime over her steaming red pozole from Don Martín\'s Tacos. Rain taps gently against the wooden shutters while the candle flame dances.',
          choices: [
            {
              label: '☕ Pour her a warm cup of café de olla',
              reply: '"Haha, you even know where I keep the clay mugs! That cinnamon hits the soul on a rainy Christmas night."',
              warmth: 2,
            },
            {
              label: '💬 "How are your holiday plans going this week, Lucía?"',
              reply: '"So cozy! Everyone arrives tomorrow—and tonight feels bright already with a kind friend at the table!"',
              warmth: 2,
            },
          ],
        },
        {
          speaker: 'Lucía',
          text: 'Halfway through her bowl, her shoulders relax. "Funny how dinner tastes twice as good when someone is sitting across from you."',
          choices: [
            {
              label: '😄 Share a funny story about Martín & Diana\'s secret salsa molcajete',
              reply: '"Oh, Martín and Diana guard that molcajete like crown jewels! You really made me laugh tonight."',
              warmth: 2,
            },
            {
              label: '🌧️ Listen quietly together as midnight rain patters on the glass',
              reply: 'For a peaceful moment neither of you speaks—just warm broth, candlelight, and distant Parroquia bells. Lucía smiles warmly.',
              warmth: 2,
            },
          ],
        },
        {
          speaker: 'Lucía',
          text: 'She scoops the very last hominy kernel from the bottom of her bowl and sets her spoon down with a contented sigh.',
          choices: [
            {
              label: '🧡 "Anytime the night gets quiet, Lucía. ¡Feliz Navidad!"',
              reply: '"Go enjoy your holiday feast at home! Give everyone waiting for you a huge hug from me."',
              warmth: 2,
            },
            {
              label: '🥣 Help tidy the table before stepping back outside',
              reply: '"Always taking care of everyone! Take these Hearts home with you tonight, my friend."',
              warmth: 2,
            },
          ],
        },
      ],
    },
  },
  {
    id: 'order-4',
    number: 4,
    clockTime: '11:52 PM',
    dish: 'Mole Poblano de Medianoche',
    dishType: 'sauce',
    puddleSensitivity: 1.3,
    trait: 'Warm Sauce · Heavy Downpour',
    customerName: 'Sofía (Night Nurse)',
    landmarkId: 'sofia',
    pickupSeconds: 36,
    coolRate: 1.45,
    fragility: 1.2,
    baseHearts: 6,
    rainIntensity: 1.78,
    note: '"Last dinner break at the clinic—thank you for always riding out to the far end of Aguascalientes!"',
    chefLine:
      '"Final order of the night from Don Martín\'s Tacos! Diana\'s rich chocolate mole and Martín\'s hand-pressed tortillas for Sofía. Deliver it warm, then ride home to share every Heart!"',
    chefLateLine:
      '"Last dish of the night is hot and packed for Sofía! Ride steady through the downpour—a warm holiday feast is waiting for you at home!"',
    deliveryGreeting:
      '"Still steaming! You have no idea how much Don Martín\'s Tacos keeps us going on the midnight ward. ¡Feliz Navidad—ride safe on your way home!"',
    superBounty: null,
  },
];
