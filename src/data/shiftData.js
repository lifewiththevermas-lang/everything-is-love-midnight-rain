export const WORLD_WIDTH = 5500;
export const VIRTUAL_HEIGHT = 720;
export const ROAD_Y = 568;

// Illuminated Aguascalientes entrance board near the start of the route
export const CITY_BOARD = {
  id: 'welcome',
  x: 690,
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

export const LANDMARKS = {
  home: {
    id: 'home',
    name: 'Casa Verma (Our Home)',
    shortName: 'Casa Verma',
    subtitle: 'Sandeep & Suman welcome you home',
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
    name: 'Gym FISIOMAC',
    shortName: 'Gym FISIOMAC',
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
    name: 'Tacos Gama',
    shortName: 'Tacos Gama',
    subtitle: 'De Martín & Cuquita · Desde 1995',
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
    x: 3820,
    type: 'balcony',
    wallColor: '#3C6985',
    trimColor: '#F4CE85',
    roofColor: '#2B3E56',
    width: 230,
    height: 255,
  },
  officer: {
    id: 'officer',
    name: 'Caseta de Officer Diana Elizabeth',
    shortName: 'Officer Diana E.',
    subtitle: 'Candlelit night-watch booth',
    x: 4480,
    type: 'house',
    wallColor: '#415D78',
    trimColor: '#F4CA86',
    roofColor: '#26394D',
    width: 245,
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

// Streetlamps spaced rhythmically along the whole rainy avenue (framing the Aguascalientes welcome board in warm light)
export const STREETLAMP_POSITIONS = [
  160, 560, 820, 1010, 1445, 1940, 2085, 2500, 2860, 3330, 3620, 4050, 4300, 4740, 4960, 5340,
];

// Road obstacles positioned between landmarks (clear of welcome board, Gym FISIOMAC & doors)
export const OBSTACLES = [
  { id: 'obs-1', type: 'puddle', x: 900, width: 96, severity: 1.0 },
  { id: 'obs-2', type: 'tope', x: 1470, width: 58, severity: 1.0 },
  { id: 'obs-3', type: 'puddle', x: 1975, width: 104, severity: 1.1 },
  { id: 'obs-4', type: 'cobble', x: 2510, width: 110, severity: 0.7 },
  { id: 'obs-5', type: 'tope', x: 2875, width: 58, severity: 1.05 },
  { id: 'obs-6', type: 'puddle', x: 3340, width: 104, severity: 1.1 },
  { id: 'obs-7', type: 'tope', x: 3560, width: 60, severity: 1.1 },
  { id: 'obs-8', type: 'puddle', x: 4060, width: 112, severity: 1.15 },
  { id: 'obs-9', type: 'tope', x: 4290, width: 58, severity: 1.1 },
  { id: 'obs-10', type: 'cobble', x: 4720, width: 130, severity: 0.85 },
  { id: 'obs-11', type: 'puddle', x: 4890, width: 100, severity: 1.1 },
];

// Optional street kindness encounters scattered along the route (including Gym FISIOMAC!)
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
    id: 'fisiomac_member',
    name: 'Gym FISIOMAC Member',
    shortName: 'Gym Boost',
    prompt: 'Share a warm post-workout boost at Gym FISIOMAC (+3 ♥)',
    x: 1710,
    hearts: 3,
    eyebrow: 'STREET KINDNESS • GYM FISIOMAC',
    title: 'Warm Post-Workout Boost in the Rain',
    speaker: 'Late-Night Gym Member',
    introText:
      '"Whew, just finished midnight rehab sets at Gym FISIOMAC and forgot my jacket!" A tired member is catching their breath under the glowing fairy-lit awning while the cold December rain pours.',
    helpLabel: 'Share a warm thermos & dry towel (+3\u00A0♥)',
    skipLabel: 'Give a thumbs-up and keep riding',
    helpedSpeaker: 'Gym FISIOMAC Member',
    helpedText:
      '"Whoa, hot cinnamon ponche and a warm towel?! Best recovery boost in all of Aguascalientes—Feliz Navidad, Mr. Homemaker!" They beam brightly beneath the Gym FISIOMAC sign.',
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
      '"Bendito seas, Mr. Homemaker! Tell Sandeep & Suman at Casa Verma they have the warmest heart on wheels!" She tucks the last orange into her basket beneath the yellow lamp.',
    sceneType: 'oranges',
  },
  {
    id: 'guitarist',
    name: 'Mateo the Guitarist',
    shortName: 'Mateo',
    prompt: 'Help Mateo tie his dripping tarp',
    x: 3440,
    hearts: 4,
    eyebrow: 'STREET KINDNESS • PARROQUIA COURTYARD',
    title: 'Keeping the Cedar Guitar Dry',
    speaker: 'Mateo',
    introText:
      'Street musician Mateo is hunching over his hand-carved acoustic guitar near the Parroquia stone wall while a loose café awning flaps overhead, leaking cold rainwater straight onto his strings.',
    helpLabel: 'Knot the awning corner tight for him (+4\u00A0♥)',
    skipLabel: 'Wave warmly and ride on',
    helpedSpeaker: 'Mateo',
    helpedText:
      '"Gracias, amigo! Listen—my guitar remembers kindness." He strums a velvety bolero chord that echoes softly past the church bells every time you ride by.',
    sceneType: 'guitarist',
  },
  {
    id: 'lantern',
    name: 'Fallen Paper Lantern',
    shortName: 'Fallen Farol',
    prompt: 'Re-hang the fallen fiesta lantern',
    x: 4175,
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
    note: '"Fresh off Tacos Gama\'s comal with green salsa! Barto is already waiting by the door in his holiday scarf!"',
    chefLine:
      '"¡Buenas noches, Mr. Homemaker! Martín grilled these hot and Cuquita double-wrapped them in foil—say Feliz Navidad to Isaac and little Barto!"',
    chefLateLine:
      '"No worry, amigo—Cuquita kept the bundle tucked right by the comal! Still piping hot for Isaac and Barto!"',
    deliveryGreeting:
      '"Oh, Tacos Gama smells like Christmas Eve in Aguascalientes! Look at Barto sniffing your warm delivery bag—go ahead and give him a quick pet!"',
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
    note: '"Studying alone for finals while it pours... I really need cinnamon and Cuquita\'s frothy hot chocolate tonight."',
    chefLine:
      '"Cuquita just whisked the abuelita chocolate until frothy and Martín dusted fresh churros! Don\'t splash through the big puddles past the Parroquia!"',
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
    customerName: 'Officer Diana Elizabeth',
    landmarkId: 'officer',
    pickupSeconds: 36,
    coolRate: 1.32,
    fragility: 1.55,
    baseHearts: 6,
    rainIntensity: 1.42,
    note: '"Extra radish and oregano, por favor. Just parked my patrol shift at the caseta for a midnight dinner break."',
    chefLine:
      '"Careful with this one, amigo—Cuquita filled Martín\'s deep red pozole to the brim! Hop or slow down for every tope so Officer Diana Elizabeth\'s lid stays sealed!"',
    chefLateLine:
      '"Kept the pozole simmering on low! Ride gentle over the bumps—Officer Diana Elizabeth loves Tacos Gama\'s broth intact."',
    deliveryGreeting:
      '"Ah, steam on my glasses already... Long rainy patrol across Aguascalientes, and the watch booth gets mighty quiet. If your next order can wait a minute, would you sit while I finish my bowl?"',
    superBounty: {
      type: 'dinner',
      title: 'Super Bounty: Dinner Company',
      eyebrow: 'SUPER BOUNTY • TABLE WITH OFFICER DIANA ELIZABETH',
      maxBonusHearts: 8,
      steps: [
        {
          speaker: 'Officer Diana Elizabeth',
          text: 'She sets her police cap neatly beside the lantern and ladles crisp radish over her steaming red pozole from Tacos Gama. Rain taps gently against the shutters.',
          choices: [
            {
              label: '☕ Pour her a warm cup of café de olla',
              reply: '"Haha, you even know where I keep the clay mugs! That cinnamon hits the soul after a rainy December patrol."',
              warmth: 2,
            },
            {
              label: '💬 "How have the Aguascalientes streets been tonight, Officer Diana Elizabeth?"',
              reply: '"Peaceful and glowing with Christmas lights—especially knowing you\'re looking out for neighbors too!"',
              warmth: 2,
            },
          ],
        },
        {
          speaker: 'Officer Diana Elizabeth',
          text: 'Halfway through her bowl, her shoulders relax. "Funny how dinner tastes twice as good when a friend is sitting across from you."',
          choices: [
            {
              label: '😄 Share a funny story about Martín & Cuquita\'s secret salsa recipe since 1995',
              reply: '"Oh, Martín and Cuquita guard that molcajete like crown jewels! You really made me laugh tonight."',
              warmth: 2,
            },
            {
              label: '🌧️ Listen quietly together as midnight rain patters on the glass',
              reply: 'For a peaceful moment neither of you speaks—just warm broth, candlelight, and distant church bells. Officer Diana Elizabeth smiles warmly.',
              warmth: 2,
            },
          ],
        },
        {
          speaker: 'Officer Diana Elizabeth',
          text: 'She scoops the very last hominy kernel from the bottom of her bowl and sets her spoon down with a contented sigh.',
          choices: [
            {
              label: '🧡 "Anytime the night watch gets quiet, Officer Diana Elizabeth. ¡Feliz Navidad!"',
              reply: '"Go home safely to Casa Verma after your shift! Give Sandeep & Suman a huge hug from me."',
              warmth: 2,
            },
            {
              label: '🥣 Help tidy the table before stepping back outside',
              reply: '"Always taking care of everyone! Take these Hearts with you back to Casa Verma, my friend."',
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
      '"Final order of the night from Tacos Gama! Cuquita\'s rich chocolate mole and Martín\'s hand-pressed tortillas for Sofía. Deliver it warm, then ride home to Casa Verma!"',
    chefLateLine:
      '"Last dish of the night is hot and packed for Sofía! Ride steady through the downpour—Sandeep & Suman are waiting up at Casa Verma!"',
    deliveryGreeting:
      '"Still steaming! You have no idea how much Tacos Gama keeps us going on the midnight ward. ¡Feliz Navidad—ride safe home to Casa Verma!"',
    superBounty: null,
  },
];
