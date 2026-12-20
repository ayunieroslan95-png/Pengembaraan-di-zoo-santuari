export type AnimalId = 'rusa' | 'kuda' | 'badak' | 'harimau' | 'buaya';

export interface AnimalInfo {
  id: AnimalId;
  name: string;
  syllables: string;
  habitatLabel: string;
  soundText: string;
  fact: string;
  image: string;
  accentHex: string;
  bgTint: string;
}

export const HERO_ZOO_IMAGE = '/src/assets/images/zoo_welcome_gate_3d_1797498619234.jpg';
export const ZOOKEEPER_STORY_IMAGE = '/src/assets/images/zoo_3d_zookeeper_hero_1797662366190.jpg';
export const ZOO_WINDING_MAP_IMAGE = '/src/assets/images/zoo_winding_map_3d_1797498619787.jpg';
export const GOLDEN_KEY_IMAGE = '/src/assets/images/golden_zoo_key_3d_1797498619147.jpg';

export type WelcomeAnimalId = 'zirafah' | 'singa' | 'gajah' | 'buaya' | 'kakaktua';

export interface WelcomeAnimalInfo {
  id: WelcomeAnimalId;
  name: string;
  greeting: string;
  soundLabel: string;
  xPercent: number;
  yPercent: number;
  walkDuration: number;
}

export const WELCOME_ANIMALS: WelcomeAnimalInfo[] = [
  {
    id: 'zirafah',
    name: 'Zirafah',
    greeting: 'Hai! Saya Zirafah. Selamat datang ke zoo yang bersih dan ceria!',
    soundLabel: 'Mmm... hai adik!',
    xPercent: 27,
    yPercent: 56,
    walkDuration: 5.5,
  },
  {
    id: 'singa',
    name: 'Singa',
    greeting: 'Aumm! Saya Singa. Jom jalan-jalan di dalam zoo!',
    soundLabel: 'Aumm... roaar!',
    xPercent: 40,
    yPercent: 68,
    walkDuration: 4.8,
  },
  {
    id: 'gajah',
    name: 'Gajah',
    greeting: 'Prrr! Saya Gajah. Belalai saya panjang dan suka berkawan!',
    soundLabel: 'Prrr... toot!',
    xPercent: 52,
    yPercent: 68,
    walkDuration: 6.2,
  },
  {
    id: 'buaya',
    name: 'Buaya',
    greeting: 'Krak! Saya Buaya. Jangan risau, saya mesra dan suka senyum!',
    soundLabel: 'Krak... splash!',
    xPercent: 65,
    yPercent: 70,
    walkDuration: 5.2,
  },
  {
    id: 'kakaktua',
    name: 'Burung Kakak Tua',
    greeting: 'Kwak! Saya Burung Kakak Tua. Jom bantu Penjaga Zoo hari ini!',
    soundLabel: 'Kwak... tweet!',
    xPercent: 75,
    yPercent: 50,
    walkDuration: 4.2,
  },
];

export const ANIMALS: AnimalInfo[] = [
  {
    id: 'rusa',
    name: 'RUSA',
    syllables: 'RU · SA',
    habitatLabel: 'Padang Rimba',
    soundText: 'Mbeek... mbeek!',
    fact: 'Rusa ada bintik putih comel di badannya dan suka makan daun.',
    image: '/src/assets/images/animal_rusa_3d_1797498618196.jpg',
    accentHex: '#B45309',
    bgTint: '#FEF3C7',
  },
  {
    id: 'kuda',
    name: 'KUDA',
    syllables: 'KU · DA',
    habitatLabel: 'Padang Rumput',
    soundText: 'Hiii... haaa!',
    fact: 'Kuda berlari sangat pantas dan mempunyai surai yang panjang.',
    image: '/src/assets/images/animal_kuda_3d_1797498051301.jpg',
    accentHex: '#9A3412',
    bgTint: '#FFEDD5',
  },
  {
    id: 'badak',
    name: 'BADAK',
    syllables: 'BA · DAK',
    habitatLabel: 'Savana Batu',
    soundText: 'Grrumph... huff!',
    fact: 'Badak berbadan besar dan mempunyai sumbu di atas hidungnya.',
    image: '/src/assets/images/animal_badak_3d_1797498052802.jpg',
    accentHex: '#475569',
    bgTint: '#F1F5F9',
  },
  {
    id: 'harimau',
    name: 'HARIMAU',
    syllables: 'HA · RI · MAU',
    habitatLabel: 'Hutan Tropika',
    soundText: 'Aummm... grrr!',
    fact: 'Harimau berbulu jingga dengan belang hitam yang cantik.',
    image: '/src/assets/images/animal_harimau_3d_1797498051925.jpg',
    accentHex: '#C2410C',
    bgTint: '#FFEDD5',
  },
  {
    id: 'buaya',
    name: 'BUAYA',
    syllables: 'BU · A · YA',
    habitatLabel: 'Tebing Sungai',
    soundText: 'Krrak... splash!',
    fact: 'Buaya pandai berenang di dalam sungai dan berjemur di atas kayu.',
    image: '/src/assets/images/animal_buaya_3d_1797498054105.jpg',
    accentHex: '#15803D',
    bgTint: '#DCFCE7',
  },
];

export const ANIMAL_MAP: Record<AnimalId, AnimalInfo> = {
  rusa: ANIMALS[0],
  kuda: ANIMALS[1],
  badak: ANIMALS[2],
  harimau: ANIMALS[3],
  buaya: ANIMALS[4],
};

export interface Level1Question {
  animalId: AnimalId;
  choices: AnimalId[];
}

export const LEVEL_1_QUESTIONS: Level1Question[] = [
  { animalId: 'rusa', choices: ['rusa', 'buaya', 'kuda'] },
  { animalId: 'harimau', choices: ['badak', 'harimau', 'rusa'] },
  { animalId: 'kuda', choices: ['kuda', 'harimau', 'buaya'] },
  { animalId: 'badak', choices: ['rusa', 'kuda', 'badak'] },
  { animalId: 'buaya', choices: ['buaya', 'badak', 'harimau'] },
];

export interface Level2Question {
  animalId: AnimalId;
  // null represents a missing letter slot that the child fills in
  pattern: (string | null)[];
  missingLetters: string[];
  tilePool: string[];
}

export const LEVEL_2_QUESTIONS: Level2Question[] = [
  {
    animalId: 'harimau',
    pattern: ['H', null, 'R', null, 'M', null, 'U'],
    missingLetters: ['A', 'I', 'A'],
    tilePool: ['I', 'A', 'E', 'A', 'O'],
  },
  {
    animalId: 'rusa',
    pattern: ['R', null, 'S', null],
    missingLetters: ['U', 'A'],
    tilePool: ['A', 'E', 'U', 'I'],
  },
  {
    animalId: 'kuda',
    pattern: ['K', null, 'D', null],
    missingLetters: ['U', 'A'],
    tilePool: ['O', 'U', 'A', 'I'],
  },
  {
    animalId: 'badak',
    pattern: ['B', null, 'D', null, 'K'],
    missingLetters: ['A', 'A'],
    tilePool: ['A', 'U', 'A', 'E'],
  },
  {
    animalId: 'buaya',
    pattern: ['B', null, 'A', null, 'A'],
    missingLetters: ['U', 'Y'],
    tilePool: ['Y', 'I', 'U', 'K'],
  },
];

export const LEVEL_3_WORD_BANK: AnimalId[] = [
  'harimau',
  'buaya',
  'rusa',
  'badak',
  'kuda',
];
