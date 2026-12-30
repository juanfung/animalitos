// Content for the first 10 animals, taken from first-10-animals.md.
// Each animal has five lines the app plays. Any line can be recorded in the
// parent screen; until it is, the phone's Spanish voice reads the text.
//
// The drawings and their tap zones are in art.js. color is the card's
// background; emoji is only used in the parent screens.

const ANIMALS = [
  {
    id: "perro", name: "el perro", emoji: "🐶", color: "#f4c27a",
    variant: "chucho",
    lines: {
      name: "¡Es un perro!",
      sound: "El perro hace guau, guau.",
      fact: "El perro mueve la cola cuando está contento.",
      ask: "¿Dónde está la cola del perro?",
      mission: "Camina en cuatro patas como un perro y dile a tu hermano: ¡guau, guau!",
    },
  },
  {
    id: "gato", name: "el gato", emoji: "🐱", color: "#f7a8a0",
    lines: {
      name: "¡Es un gato!",
      sound: "El gato hace miau.",
      fact: "El gato usa sus bigotes para sentir lo que tiene cerca.",
      ask: "¿Dónde están los bigotes?",
      mission: "Haz como gato: estírate y di miau.",
    },
  },
  {
    id: "ardilla", name: "la ardilla", emoji: "🐿️", color: "#d9b38c",
    lines: {
      name: "¡Es una ardilla!",
      sound: "La ardilla esconde nueces.",
      fact: "La ardilla usa la cola como sombrilla.",
      ask: "¿Dónde está la cola peluda?",
      mission: "¿Cuántas ardillas vemos hoy? ¡Cuéntenlas en español!",
    },
  },
  {
    id: "rana", name: "la rana", emoji: "🐸", color: "#a8dc8c",
    lines: {
      name: "¡Es una rana!",
      sound: "La rana hace croac.",
      fact: "Primero, la rana es un renacuajo que nada.",
      ask: "¿Dónde están las patas?",
      mission: "Salta como rana tres veces y di croac.",
    },
  },
  {
    id: "buho", name: "el búho", emoji: "🦉", color: "#b9a6d9",
    variant: "tecolote",
    lines: {
      name: "¡Es un búho!",
      sound: "El búho hace uh, uh.",
      fact: "El búho puede girar la cabeza muy, muy lejos.",
      ask: "¿Dónde están los ojos grandes?",
      mission: "Antes de dormir, di: buenas noches, búho.",
    },
  },
  {
    id: "leon", name: "el león", emoji: "🦁", color: "#f6d06b",
    lines: {
      name: "¡Es un león!",
      sound: "El león ruge: ¡grrr!",
      fact: "El rugido del león se oye desde muy lejos.",
      ask: "¿Dónde está la melena?",
      mission: "Ruge como león para que papá se asuste.",
    },
  },
  {
    id: "elefante", name: "el elefante", emoji: "🐘", color: "#b8c7d6",
    lines: {
      name: "¡Es un elefante!",
      sound: "El elefante tiene una trompa larga.",
      fact: "El elefante toma agua con la trompa y se la echa a la boca.",
      ask: "¿Dónde está la trompa?",
      mission: "Haz una trompa con tu brazo y pídele agua a mamá en español.",
    },
  },
  {
    id: "mono", name: "el mono", emoji: "🐒", color: "#e0b48a",
    lines: {
      name: "¡Es un mono!",
      sound: "El mono hace u, u, a, a.",
      fact: "Los monos trepan los árboles.",
      ask: "¿Dónde está la cola?",
      mission: "Pregúntale a tu hermano: ¿quieres jugar a los monos?",
    },
  },
  {
    id: "quetzal", name: "el quetzal", emoji: "🦜", color: "#8fd6b4",
    lines: {
      name: "¡Es un quetzal!",
      sound: "El quetzal vive en Guatemala, en el bosque.",
      fact: "El quetzal macho tiene una cola verde larguísima.",
      ask: "¿Dónde está la cola larga?",
      mission: "Cuando comamos aguacate, di: ¡como el quetzal!",
    },
  },
  {
    id: "oso", name: "el oso", emoji: "🐻", color: "#c9a27e",
    lines: {
      name: "¡Es un oso!",
      sound: "El oso gruñe: ¡grrr!",
      fact: "En invierno, el oso duerme en su cueva.",
      ask: "¿Dónde están las garras?",
      mission: "Hazte una cueva con cobijas y duerme como oso. ¡Buenas noches, oso!",
    },
  },
];

// Short lines the app says between steps. These can be recorded too.
const GENERAL = {
  id: "general", name: "Frases de la app",
  lines: {
    great: "¡Muy bien!",
    sticker: "¡Ganaste una estampa!",
    unlock: "¡Hay un animal nuevo!",
    missionIntro: "Una misión para ti:",
    turn: "Te toca a ti.",
    almost: "¡Casi! Busca otra vez.",
    memoryWin: "¡Encontraste todas las parejas!",
    ecoIntro: "Escucha a papá y repite.",
    ecoYou: "¡Ahora tú!",
    ecoWin: "¡Qué bien hablas español!",
    whoAsk: "¿Quién habla?",
    whoEmpty: "Primero jueguen a Eco para grabar sus voces.",
    storyWho: "¿Quién?",
    storyWhere: "¿Dónde?",
    storyWhat: "¿Qué comida?",
    storySay: "¡Dilo tú!",
    storyListen: "¡Escuchen su cuento!",
    tileAnimals: "Animales",
    tileMemory: "Memoria",
    tileEco: "Eco",
    tileStory: "Cuentos",
  },
};

// "How to play", one line per game. The ❓ button on a game says its line
// and shows the pictures in HELP_PICS, one by one, so a child who can't read
// still gets it. These lines can be recorded in Grabar too ("Cómo jugar").
const HELP = {
  id: "ayuda", name: "Cómo jugar", emoji: "❓",
  lines: {
    explore: "Escucha al animal. Cuando te pregunte, toca esa parte del animal. ¡Así ganas una estampa!",
    memory: "Voltea dos cartas. Si son iguales, ¡es una pareja! Encuentren todas las parejas.",
    eco: "Escucha a papá. Toca el micrófono y repite lo que dijo. Luego oyes a papá y tu voz.",
    who: "Escucha la voz. ¿Es papá, tu hermano o la compu? Toca quién habla.",
    story: "Elige un dibujo y dilo con tu voz. Al final, escuchen el cuento que hicieron.",
    home: "Toca un juego para jugar. Tus estampas están en el libro.",
  },
};
const HELP_PICS = {
  explore: ["👂", "👆", "⭐"],
  memory: ["🃏", "🃏", "💚", "⭐"],
  eco: ["🧔", "🎤", "🔊"],
  who: ["👂", "🧔 🧒 🤖", "👆"],
  story: ["👆", "🎤", "📖"],
  home: ["👆", "🐶 🃏 🎤 📖", "📒"],
};

// Cuentos con huecos: short stories with gaps, like mad libs.
// In a story's parts, a word that names a kind of gap ("animal", "lugar",
// "comida") is a gap; anything else is a line papá reads. The boys fill
// each gap by picking a picture and saying it, then the app plays the whole
// story: papá's lines with their voices in the gaps.
// Gaps come before nouns that carry their own "el/la/un/una", so any pick
// fits the sentence.
const STORY_GAPS = {
  animal: { icon: "🐾", ask: "storyWho" }, // picks from the ten animals
  lugar: {
    icon: "🗺️", ask: "storyWhere",
    pics: [["🏖️", "la playa"], ["🌳", "el bosque"], ["🌙", "la luna"], ["🏫", "la escuela"], ["🏠", "la casa"], ["🛝", "el parque"]],
  },
  comida: {
    icon: "🍽️", ask: "storyWhat",
    pics: [["🍎", "una manzana"], ["🍌", "un plátano"], ["🍕", "una pizza"], ["🌮", "un taco"], ["🍦", "un helado"], ["🥑", "un aguacate"]],
  },
};

const STORIES = [
  {
    id: "picnic", name: "Cuento del picnic", emoji: "🧺",
    parts: ["Un día,", "animal", "estaba en", "lugar",
      "¡Tenía mucha hambre! Abrió su mochila y sacó", "comida",
      "¡Ñam, ñam! Y colorín colorado, este cuento se ha acabado."],
  },
  {
    id: "fiesta", name: "Cuento de la fiesta", emoji: "🎉",
    parts: ["Había una fiesta en", "lugar", "Primero llegó", "animal",
      "y luego llegó", "animal", "¡Todos comieron", "comida",
      "y bailaron toda la noche! Colorín colorado, este cuento se ha acabado."],
  },
];

// Papá's lines become recordable in Grabar as "parte1", "parte2", ...
STORIES.forEach((s) => {
  s.lines = {};
  s.parts.filter((p) => !STORY_GAPS[p]).forEach((p, i) => { s.lines["parte" + (i + 1)] = p; });
});

const LINE_LABELS = {
  name: "Nombre",
  sound: "Sonido",
  fact: "Dato",
  ask: "Pregunta",
  mission: "Misión fuera",
  great: "Felicitación",
  sticker: "Estampa",
  unlock: "Animal nuevo",
  missionIntro: "Antes de la misión",
  turn: "Turno",
  almost: "Casi (toque fuera)",
  memoryWin: "Memoria: ganaron",
  ecoIntro: "Eco: al empezar",
  ecoYou: "Eco: te toca hablar",
  ecoWin: "Eco: terminaron",
  whoAsk: "¿Quién habla?: al empezar",
  whoEmpty: "¿Quién habla?: nadie ha grabado",
  explore: "Animales",
  memory: "Memoria",
  eco: "Eco",
  who: "¿Quién habla?",
  story: "Cuentos",
  storyWho: "Cuentos: ¿quién?",
  storyWhere: "Cuentos: ¿dónde?",
  storyWhat: "Cuentos: ¿qué comida?",
  storySay: "Cuentos: te toca decirlo",
  storyListen: "Cuentos: al escuchar el cuento",
  home: "Inicio",
  tileAnimals: "Inicio: Animales",
  tileMemory: "Inicio: Memoria",
  tileEco: "Inicio: Eco",
  tileStory: "Inicio: Cuentos",
};

// Start with this many animals open; every N new stickers opens the next one.
const START_UNLOCKED = 2;
const STICKERS_PER_UNLOCK = 2;
