// Content for the 10 animals (first from first-10-animals.md; on Dec 31
// papá swapped the frog for a bat and the elephant for a snake).
// Each animal has the lines the app plays: five for a round, and two
// riddle clues for ¿Quién soy? (the second clue is the easier one). Any line can be recorded in the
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
      riddle1: "Tengo cuatro patas y muevo la cola cuando estoy contento.",
      riddle2: "Hago guau, guau.",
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
      riddle1: "Tengo bigotes largos y me gusta dormir al sol.",
      riddle2: "Hago miau.",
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
      riddle1: "Vivo en los árboles y escondo nueces.",
      riddle2: "Tengo una cola grande y peluda.",
    },
  },
  {
    id: "murcielago", name: "el murciélago", emoji: "🦇", color: "#9fb7d9",
    lines: {
      name: "¡Es un murciélago!",
      sound: "El murciélago chilla: ¡iii, iii!",
      fact: "El murciélago duerme de cabeza, colgado de las patas.",
      ask: "¿Dónde están las alas?",
      mission: "Abre los brazos como alas y vuela por la casa como murciélago.",
      riddle1: "Duermo colgado de cabeza, con las patas para arriba.",
      riddle2: "Tengo alas, pero no soy pájaro.",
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
      riddle1: "Tengo ojos muy grandes y puedo girar la cabeza.",
      riddle2: "Hago uh, uh.",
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
      riddle1: "Tengo una melena grande alrededor de la cara.",
      riddle2: "Rujo muy fuerte: ¡grrr!",
    },
  },
  {
    id: "serpiente", name: "la serpiente", emoji: "🐍", color: "#cfe39a",
    lines: {
      name: "¡Es una serpiente!",
      sound: "La serpiente hace sss, sss.",
      fact: "La serpiente no tiene patas: se arrastra por el suelo.",
      ask: "¿Dónde está la lengua?",
      mission: "Arrástrate por el piso como serpiente y di: sss, sss.",
      riddle1: "No tengo patas y me arrastro por el suelo.",
      riddle2: "Hago sss, sss.",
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
      riddle1: "Me encanta trepar y comer plátanos.",
      riddle2: "Hago u, u, a, a.",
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
      riddle1: "Soy un pájaro verde de Guatemala.",
      riddle2: "Tengo una cola larguísima.",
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
      riddle1: "Soy grande y peludo, y en invierno duermo en una cueva.",
      riddle2: "Me encanta la miel.",
    },
  },
];

// Short lines the app says between steps. These can be recorded too.
const GENERAL = {
  id: "general", name: "Frases de los juegos",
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
    noHear: "¡No te oí! Dilo otra vez.",
    storyListen: "¡Escuchen su cuento!",
    tileAnimals: "Animales",
    tileMemory: "Memoria",
    tileEco: "Eco",
    tileStory: "Cuentos",
    tileRiddle: "Adivinanzas",
    whoAmI: "¿Quién soy?",
    countAsk: "¿Cuántos hay?",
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
    eco: "Escucha a papá y repite lo que dijo. Luego oyes tu voz.",
    who: "Escucha la voz. ¿Es papá, tu hermano o la compu? Toca quién habla.",
    story: "Elige un dibujo y dilo con tu voz. Si quieres, dilo otra vez. Al final, escuchen el cuento que hicieron.",
    home: "Toca un juego para jugar. Tus estampas están en el libro.",
    riddle: "Escucha la adivinanza y toca el animal. Si no sabes, te doy otra pista.",
  },
};
const HELP_PICS = {
  explore: ["👂", "👆", "⭐"],
  memory: ["🃏", "🃏", "💚", "⭐"],
  eco: ["🧔", "🗣️", "🔊"],
  who: ["👂", "🧔 🧒 🤖", "👆"],
  story: ["👆", "🎤", "📖"],
  home: ["👆", "🐶 🃏 🎤 📖 🤔", "📒"],
  riddle: ["👂", "🤔", "👆"],
};

// Numbers for the counting question in the harder riddles.
const NUMBERS = {
  id: "numeros", name: "Números", emoji: "🔢",
  lines: { n1: "uno", n2: "dos", n3: "tres", n4: "cuatro", n5: "cinco", n6: "seis" },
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
    pics: [["🏖️", "la playa", "playa"], ["🌳", "el bosque", "bosque"], ["🌙", "la luna", "luna"], ["🏫", "la escuela", "escuela"], ["🏠", "la casa", "casa"], ["🛝", "el parque", "parque"]],
  },
  comida: {
    icon: "🍽️", ask: "storyWhat",
    pics: [["🍎", "una manzana", "manzana"], ["🍌", "un plátano", "platano"], ["🍕", "una pizza", "pizza"], ["🌮", "un taco", "taco"], ["🍦", "un helado", "helado"], ["🥑", "un aguacate", "aguacate"]],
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

// The words a gap can hold, so papá can record them too. They play when a
// boy taps ▶ instead of saying the word himself.
const STORY_WORDS = { id: "palabras", name: "Palabras de los cuentos", emoji: "🗺️", lines: {} };
ANIMALS.forEach((a) => { STORY_WORDS.lines[a.id] = a.name; });
["lugar", "comida"].forEach((kind) => STORY_GAPS[kind].pics.forEach(([, word, key]) => { STORY_WORDS.lines[key] = word; }));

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
  noHear: "Eco y Cuentos: no se oyó nada",
  storyListen: "Cuentos: al escuchar el cuento",
  home: "Inicio",
  riddle: "Adivinanzas",
  riddle1: "Adivinanza: pista 1",
  riddle2: "Adivinanza: pista 2",
  tileRiddle: "Inicio: Adivinanzas",
  whoAmI: "Adivinanzas: ¿quién soy?",
  countAsk: "Adivinanzas: ¿cuántos hay?",
  tileAnimals: "Inicio: Animales",
  tileMemory: "Inicio: Memoria",
  tileEco: "Inicio: Eco",
  tileStory: "Inicio: Cuentos",
};

// Start with this many animals open; every N new stickers opens the next one.
const START_UNLOCKED = 2;
const STICKERS_PER_UNLOCK = 2;
