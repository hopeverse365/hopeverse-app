// Mood library for the "How do you feel?" page, in English and Spanish.
// English verse text is the Berean Standard Bible (public domain), the same text as
// /bible/bsb.json, so a verse saved here shows up highlighted in the Bible reader too.
// Spanish verse text is the Reina-Valera 1909 (public domain), with only the old
// accented preposition "á" modernized to "a" and Psalm titles left off.
// `book` uses the BSB book name (e.g. "Psalms"); see displayRef in i18n.js for display.

export function photoUrl(id, width = 1600) {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;
}

// Nature backdrops (Pexels, free to use). Rotated daily behind the dashboard verse.
export const SCENES = {
  beach: 21820342,
  sunset: 29260541,
  rocks: 831552,
  coast: 38409470,
  trees: 17858857,
  lake: 3218443,
  sunrise: 19248218,
};

export const DAILY_SCENES = ['beach', 'trees', 'sunset', 'lake', 'rocks', 'coast', 'sunrise'];

// Every nature photo the app uses. Pages without a mood pick from these so the
// background changes from visit to visit.
export const PHOTO_POOL = [
  21820342, 29260541, 831552, 38409470, 17858857, 3218443, 19248218, 28242039, 28623555,
  11987205, 15222306, 39669097, 36669581, 35109032, 34427614, 7213314, 40340600, 3734875, 15568483,
];

const LAST_PHOTO_KEY = 'hopeverse_last_photo';

// A random photo from `pool`, never the same one shown last time.
export function freshPhoto(pool = PHOTO_POOL) {
  let last = null;
  try { last = Number(window.localStorage.getItem(LAST_PHOTO_KEY)); } catch (e) {}
  const choices = pool.length > 1 ? pool.filter((id) => id !== last) : pool;
  const pick = choices[Math.floor(Math.random() * choices.length)];
  try { window.localStorage.setItem(LAST_PHOTO_KEY, String(pick)); } catch (e) {}
  return pick;
}

// Each mood has three photos, one per verse, so "Another verse" changes the scene too.
export function moodPhoto(mood, verseIndex) {
  return mood.photos[verseIndex % mood.photos.length];
}

const v = (book, chapter, verse, en, es, reflectionEn, reflectionEs) => ({
  book, chapter, verse: String(verse),
  text: { en, es },
  reflection: { en: reflectionEn, es: reflectionEs },
});

export const MOODS = [
  {
    key: 'hopeful', photos: [19248218, 40340600, 21820342],
    label: { en: 'Hopeful', es: 'Esperanza' },
    phrase: { en: 'For when you feel hopeful', es: 'Para cuando sientes esperanza' },
    words: {
      en: ['hope', 'hopeful', 'optimistic', 'looking forward', 'excited', 'new start', 'fresh start', 'expectant'],
      es: ['esperanza', 'optimista', 'ilusion', 'ilusionado', 'ilusionada', 'emocionado', 'emocionada', 'nuevo comienzo', 'empezar de nuevo'],
    },
    verses: [
      v('Romans', 15, 13,
        'Now may the God of hope fill you with all joy and peace as you believe in Him, so that you may overflow with hope by the power of the Holy Spirit.',
        'Y el Dios de esperanza os llene de todo gozo y paz creyendo, para que abundéis en esperanza por la virtud del Espíritu Santo.',
        'The hope you feel today is not a passing mood. It has a source, and there is more where it came from.',
        'La esperanza que sientes hoy no es un estado de ánimo pasajero. Tiene una fuente, y de allí viene mucho más.'),
      v('Jeremiah', 29, 11,
        'For I know the plans I have for you, declares the LORD, plans to prosper you and not to harm you, to give you a future and a hope.',
        'Porque yo sé los pensamientos que tengo acerca de vosotros, dice Jehová, pensamientos de paz, y no de mal, para daros el fin que esperáis.',
        'Whatever you are looking toward, you are not walking into it unplanned or unseen.',
        'Sea lo que sea que estás esperando, no caminas hacia ello sin propósito ni sin que Dios te vea.'),
      v('Psalms', 42, 11,
        'Why are you downcast, O my soul? Why the unease within me? Put your hope in God, for I will yet praise Him, my Savior and my God.',
        '¿Por qué te abates, oh alma mía, y por qué te conturbas en mí? Espera a Dios; porque aun le tengo de alabar; es él salvamento delante de mí, y el Dios mío.',
        'Hope is sometimes a choice you make before the feeling arrives. You are making it now.',
        'A veces la esperanza es una decisión que tomas antes de que llegue el sentimiento. Y la estás tomando ahora.'),
    ],
  },
  {
    key: 'anxious', photos: [28242039, 15568483, 3218443],
    label: { en: 'Anxious', es: 'Ansiedad' },
    phrase: { en: 'For when you feel anxious', es: 'Para cuando sientes ansiedad' },
    words: {
      en: ['anxious', 'anxiety', 'worry', 'worried', 'nervous', 'stress', 'stressed', 'panic', 'uneasy', 'restless', 'on edge', 'tense', 'overthinking', 'cant sleep', "can't sleep"],
      es: ['ansiedad', 'ansioso', 'ansiosa', 'preocupado', 'preocupada', 'preocupacion', 'nervioso', 'nerviosa', 'estres', 'estresado', 'estresada', 'panico', 'intranquilo', 'intranquila', 'no puedo dormir', 'inquieto', 'inquieta'],
    },
    verses: [
      v('1 Peter', 5, 7,
        'Cast all your anxiety on Him, because He cares for you.',
        'Echando toda vuestra solicitud en él, porque él tiene cuidado de vosotros.',
        'You do not have to hold every worry by yourself tonight. Set one down, and let it be carried.',
        'No tienes que cargar cada preocupación tú solo esta noche. Suelta una, y deja que alguien más la lleve.'),
      v('Psalms', 94, 19,
        'When anxiety overwhelms me, Your consolation delights my soul.',
        'En la multitud de mis pensamientos dentro de mí, tus consolaciones alegraban mi alma.',
        'Even the psalm writers knew this racing feeling. Comfort can meet you right in the middle of it.',
        'Hasta los salmistas conocieron esta mente acelerada. El consuelo puede encontrarte justo en medio de ella.'),
      v('Philippians', 4, 6,
        'Be anxious for nothing, but in everything, by prayer and petition, with thanksgiving, present your requests to God.',
        'Por nada estéis afanosos; sino sean notorias vuestras peticiones delante de Dios en toda oración y ruego, con hacimiento de gracias.',
        'Name what is weighing on you, one thing at a time. Nothing on your mind is too small to bring.',
        'Nombra lo que te pesa, una cosa a la vez. Nada de lo que tienes en mente es demasiado pequeño para presentarlo.'),
    ],
  },
  {
    key: 'lonely', photos: [28623555, 7213314, 38409470],
    label: { en: 'Lonely', es: 'Soledad' },
    phrase: { en: 'For when you feel lonely', es: 'Para cuando sientes soledad' },
    words: {
      en: ['lonely', 'alone', 'isolated', 'left out', 'forgotten', 'nobody', 'no one', 'abandoned', 'unwanted', 'by myself', 'miss'],
      es: ['soledad', 'solo', 'sola', 'aislado', 'aislada', 'olvidado', 'olvidada', 'nadie', 'abandonado', 'abandonada', 'excluido', 'excluida', 'extrano'],
    },
    verses: [
      v('Deuteronomy', 31, 8,
        'The LORD Himself goes before you; He will be with you. He will never leave you nor forsake you. Do not be afraid or discouraged.',
        'Y Jehová es el que va delante de ti; él será contigo, no te dejará, ni te desamparará; no temas, ni te intimides.',
        'The room may feel empty, but you are not unaccompanied. Someone has gone ahead of you and stays beside you.',
        'La habitación puede sentirse vacía, pero no estás sin compañía. Alguien va delante de ti y se queda a tu lado.'),
      v('Psalms', 27, 10,
        'Though my father and mother forsake me, the LORD will receive me.',
        'Aunque mi padre y mi madre me dejaran, Jehová con todo me recogerá.',
        'Even when the people closest to you fall short, there is a welcome waiting for you that does not.',
        'Aun cuando los más cercanos te fallen, hay una bienvenida esperándote que nunca falla.'),
      v('Zephaniah', 3, 17,
        'The LORD your God is among you; He is mighty to save. He will rejoice over you with gladness; He will quiet you with His love; He will rejoice over you with singing.',
        'Jehová en medio de ti, poderoso, él salvará; gozaráse sobre ti con alegría, callará de amor, se regocijará sobre ti con cantar.',
        'On the days you feel unnoticed, remember that you are someone God sings over.',
        'En los días en que nadie parece notarte, recuerda que eres alguien sobre quien Dios canta.'),
    ],
  },
  {
    key: 'grateful', photos: [11987205, 34427614, 17858857],
    label: { en: 'Grateful', es: 'Gratitud' },
    phrase: { en: 'For when you feel grateful', es: 'Para cuando sientes gratitud' },
    words: {
      en: ['grateful', 'gratitude', 'blessed', 'appreciative', 'content', 'fortunate'],
      es: ['gratitud', 'bendecido', 'bendecida', 'afortunado', 'afortunada', 'contento', 'contenta'],
    },
    verses: [
      v('Psalms', 103, 2,
        'Bless the LORD, O my soul, and do not forget all His kind deeds.',
        'Bendice, alma mía, a Jehová, y no olvides ninguno de sus beneficios.',
        'Gratitude is a kind of remembering. Let today be one you hold on to.',
        'La gratitud es una forma de recordar. Que hoy sea un día que guardes en tu memoria.'),
      v('James', 1, 17,
        'Every good and perfect gift is from above, coming down from the Father of the heavenly lights, with whom there is no change or shifting shadow.',
        'Toda buena dádiva y todo don perfecto es de lo alto, que desciende del Padre de las luces, en el cual no hay mudanza, ni sombra de variación.',
        'The good things in your life right now were given on purpose, and the Giver does not change.',
        'Lo bueno que hay en tu vida ahora fue dado con propósito, y Quien lo da no cambia.'),
      v('Psalms', 9, 1,
        'I will give thanks to the LORD with all my heart; I will recount all Your wonders.',
        'Te alabaré, oh Jehová, con todo mi corazón; contaré todas tus maravillas.',
        'Take a moment to name a few of today’s wonders out loud. Saying them makes them last.',
        'Tómate un momento para nombrar en voz alta algunas maravillas de hoy. Decirlas las hace durar.'),
    ],
  },
  {
    key: 'lost', photos: [15222306, 3734875, 19248218],
    label: { en: 'Lost', es: 'Sin rumbo' },
    phrase: { en: 'For when you feel lost', es: 'Para cuando te sientes sin rumbo' },
    words: {
      en: ['lost', 'confused', 'unsure', 'uncertain', 'directionless', 'stuck', 'dont know', "don't know", 'what to do', 'decision', 'purpose', 'which way'],
      es: ['perdido', 'perdida', 'confundido', 'confundida', 'sin rumbo', 'no se que hacer', 'no se', 'indeciso', 'indecisa', 'estancado', 'estancada', 'decision', 'proposito', 'incierto'],
    },
    verses: [
      v('Psalms', 32, 8,
        'I will instruct you and teach you the way you should go; I will give you counsel and watch over you.',
        'Te haré entender, y te enseñaré el camino en que debes andar: sobre ti fijaré mis ojos.',
        'You do not need to see the whole road tonight. You only need to know you are being watched over on it.',
        'No necesitas ver todo el camino esta noche. Solo necesitas saber que alguien te cuida mientras lo recorres.'),
      v('Isaiah', 30, 21,
        'And whether you turn to the right or to the left, your ears will hear this command behind you: “This is the way. Walk in it.”',
        'Entonces tus oídos oirán a tus espaldas palabra que diga: Este es el camino, andad por él; y no echéis a la mano derecha, ni tampoco torzáis a la mano izquierda.',
        'Feeling unsure is not the same as being abandoned. Guidance often comes one quiet step at a time.',
        'Sentirte inseguro no es lo mismo que estar abandonado. La guía muchas veces llega un paso tranquilo a la vez.'),
      v('Psalms', 119, 105,
        'Your word is a lamp to my feet and a light to my path.',
        'Lámpara es a mis pies tu palabra, y lumbrera a mi camino.',
        'A lamp lights only a few steps ahead. That is enough to keep walking.',
        'Una lámpara alumbra solo unos pasos adelante. Y eso basta para seguir caminando.'),
    ],
  },
  {
    key: 'strength', photos: [39669097, 831552, 3218443],
    label: { en: 'Need strength', es: 'Necesito fuerza' },
    phrase: { en: 'For when you need strength', es: 'Para cuando necesitas fuerza' },
    words: {
      en: ['strength', 'weak', 'tired of fighting', 'cant go on', "can't go on", 'give up', 'struggling', 'hard', 'tough', 'pressure', 'courage', 'sick', 'illness', 'surgery', 'pain'],
      es: ['fuerza', 'fuerzas', 'debil', 'no puedo mas', 'rendirme', 'luchando', 'dificil', 'presion', 'valor', 'enfermo', 'enferma', 'enfermedad', 'cirugia', 'operacion', 'dolor'],
    },
    verses: [
      v('Isaiah', 40, 29,
        'He gives power to the faint and increases the strength of the weak.',
        'Él da esfuerzo al cansado, y multiplica las fuerzas al que no tiene ningunas.',
        'Strength is not something you have to manufacture. It is given, especially to those who feel they have none left.',
        'La fuerza no es algo que tengas que fabricar. Se da, sobre todo a quienes sienten que ya no les queda nada.'),
      v('Psalms', 46, 1,
        'God is our refuge and strength, an ever-present help in times of trouble.',
        'Dios es nuestro amparo y fortaleza, nuestro pronto auxilio en las tribulaciones.',
        'In the hardest part of this, help is not far off or delayed. It is present, right now.',
        'En la parte más dura de esto, la ayuda no está lejos ni tarda. Está presente, ahora mismo.'),
      v('2 Corinthians', 12, 9,
        'But He said to me, “My grace is sufficient for you, for My power is perfected in weakness.” Therefore I will boast all the more gladly in my weaknesses, so that the power of Christ may rest on me.',
        'Y me ha dicho: Bástate mi gracia; porque mi potencia en la flaqueza se perfecciona. Por tanto, de buena gana me gloriaré más bien en mis flaquezas, porque habite en mí la potencia de Cristo.',
        'Your weakness is not a disqualification. It may be exactly where grace shows up most clearly.',
        'Tu debilidad no te descalifica. Puede ser justo el lugar donde la gracia se ve con más claridad.'),
    ],
  },
  {
    key: 'peaceful', photos: [3218443, 7213314, 15568483],
    label: { en: 'Peaceful', es: 'Paz' },
    phrase: { en: 'For when you feel at peace', es: 'Para cuando sientes paz' },
    words: {
      en: ['peace', 'peaceful', 'calm', 'still', 'quiet', 'rest', 'relaxed', 'settled', 'serene'],
      es: ['paz', 'tranquilo', 'tranquila', 'calma', 'sereno', 'serena', 'descanso', 'relajado', 'relajada', 'quietud'],
    },
    verses: [
      v('John', 14, 27,
        'Peace I leave with you; My peace I give to you. I do not give to you as the world gives. Do not let your hearts be troubled; do not be afraid.',
        'La paz os dejo, mi paz os doy: no como el mundo la da, yo os la doy. No se turbe vuestro corazón, ni tenga miedo.',
        'This calm is a gift worth noticing. Breathe it in and let it settle a little deeper.',
        'Esta calma es un regalo que vale la pena notar. Respírala y deja que se asiente un poco más hondo.'),
      v('Isaiah', 26, 3,
        'You will keep in perfect peace the steadfast of mind, because he trusts in You.',
        'Tú le guardarás en completa paz, cuyo pensamiento en ti persevera; porque en ti se ha confiado.',
        'Peace like this is kept, not just found. Let your trust be the place you return to.',
        'Una paz así se guarda, no solo se encuentra. Que tu confianza sea el lugar al que siempre vuelves.'),
      v('Psalms', 4, 8,
        'I will lie down and sleep in peace, for You alone, O LORD, make me dwell in safety.',
        'En paz me acostaré, y asimismo dormiré; porque solo tú, Jehová, me harás estar confiado.',
        'Wherever you lay your head tonight, you can rest knowing you are held safe.',
        'Dondequiera que recuestes la cabeza esta noche, puedes descansar sabiendo que estás a salvo.'),
    ],
  },
  {
    key: 'joyful', photos: [36669581, 11987205, 21820342],
    label: { en: 'Joyful', es: 'Alegría' },
    phrase: { en: 'For when you feel joyful', es: 'Para cuando sientes alegría' },
    words: {
      en: ['joy', 'joyful', 'happy', 'glad', 'celebrate', 'celebrating', 'good news', 'thrilled', 'delighted', 'birthday', 'wonderful'],
      es: ['alegria', 'alegre', 'feliz', 'contento', 'contenta', 'celebrar', 'celebrando', 'buenas noticias', 'cumpleanos', 'gozo', 'maravilloso'],
    },
    verses: [
      v('Psalms', 16, 11,
        'You have made known to me the path of life; You will fill me with joy in Your presence, with eternal pleasures at Your right hand.',
        'Me mostrarás la senda de la vida: hartura de alegrías hay con tu rostro; deleites en tu diestra para siempre.',
        'The joy you feel today is a small taste of something that does not run out.',
        'La alegría que sientes hoy es una pequeña muestra de algo que nunca se acaba.'),
      v('Psalms', 118, 24,
        'This is the day that the LORD has made; we will rejoice and be glad in it.',
        'Este es el día que hizo Jehová; nos gozaremos y alegraremos en él.',
        'Today is worth celebrating. Let yourself enjoy it fully, without waiting for a reason not to.',
        'Hoy vale la pena celebrarlo. Permítete disfrutarlo por completo, sin esperar una razón para no hacerlo.'),
      v('John', 15, 11,
        'I have told you these things so that My joy may be in you and your joy may be complete.',
        'Estas cosas os he hablado, para que mi gozo esté en vosotros, y vuestro gozo sea cumplido.',
        'Your gladness is not frivolous. It is something God wants for you, whole and complete.',
        'Tu alegría no es algo superficial. Es algo que Dios quiere para ti, entera y completa.'),
    ],
  },
  {
    key: 'afraid', photos: [35109032, 29260541, 40340600],
    label: { en: 'Afraid', es: 'Miedo' },
    phrase: { en: 'For when you feel afraid', es: 'Para cuando sientes miedo' },
    words: {
      en: ['afraid', 'scared', 'fear', 'fearful', 'terrified', 'frightened', 'dread', 'unsafe', 'nightmare'],
      es: ['miedo', 'asustado', 'asustada', 'temor', 'aterrado', 'aterrada', 'pesadilla', 'inseguro', 'insegura', 'tengo miedo'],
    },
    verses: [
      v('Isaiah', 41, 10,
        'Do not fear, for I am with you; do not be afraid, for I am your God. I will strengthen you; I will surely help you; I will uphold you with My righteous right hand.',
        'No temas, que yo soy contigo; no desmayes, que yo soy tu Dios que te esfuerzo: siempre te ayudaré, siempre te sustentaré con la diestra de mi justicia.',
        'Fear says you are facing this alone. This verse says otherwise, four times over.',
        'El miedo te dice que enfrentas esto solo. Este versículo te dice lo contrario, una y otra vez.'),
      v('Psalms', 56, 3,
        'When I am afraid, I put my trust in You.',
        'En el día que temo, yo en ti confío.',
        'It does not say if I am afraid, but when. Being scared is human, and trust can live right alongside it.',
        'No dice "si temo", sino "en el día que temo". Tener miedo es humano, y la confianza puede vivir justo a su lado.'),
      v('Psalms', 23, 4,
        'Even though I walk through the valley of the shadow of death, I will fear no evil, for You are with me; Your rod and Your staff, they comfort me.',
        'Aunque ande en valle de sombra de muerte, no temeré mal alguno; porque tú estarás conmigo: tu vara y tu cayado me infundirán aliento.',
        'Dark valleys are walked through, not lived in. And you are not walking this one by yourself.',
        'Los valles oscuros se atraviesan; no son para quedarse a vivir. Y este no lo estás cruzando solo.'),
    ],
  },
  {
    key: 'thankful', photos: [34427614, 11987205, 17858857],
    label: { en: 'Thankful', es: 'Agradecimiento' },
    phrase: { en: 'For when you feel thankful', es: 'Para cuando te sientes agradecido' },
    words: {
      en: ['thankful', 'thanks', 'thank you', 'thanksgiving', 'praise'],
      es: ['agradecido', 'agradecida', 'agradecimiento', 'gracias', 'dar gracias', 'alabanza', 'alabar'],
    },
    verses: [
      v('Psalms', 107, 1,
        'Give thanks to the LORD, for He is good; His loving devotion endures forever.',
        'Alabad a Jehová, porque es bueno; porque para siempre es su misericordia.',
        'The goodness you are thankful for today is part of a love that keeps going long after this moment.',
        'Lo bueno que agradeces hoy es parte de un amor que sigue mucho después de este momento.'),
      v('1 Thessalonians', 5, 18,
        'Give thanks in every circumstance, for this is God’s will for you in Christ Jesus.',
        'Dad gracias en todo; porque esta es la voluntad de Dios para con vosotros en Cristo Jesús.',
        'A thankful heart changes how a whole day looks. You have found something good to hold, so hold it.',
        'Un corazón agradecido cambia cómo se ve todo un día. Encontraste algo bueno: abrázalo.'),
      v('Psalms', 100, 4,
        'Enter His gates with thanksgiving and His courts with praise; give thanks to Him and bless His name.',
        'Entrad por sus puertas con reconocimiento, por sus atrios con alabanza: alabadle, bendecid su nombre.',
        'Thankfulness is a doorway. Step through it and stay a while.',
        'La gratitud es una puerta. Entra por ella y quédate un rato.'),
    ],
  },
  {
    key: 'weary', photos: [7213314, 15568483, 28242039],
    label: { en: 'Weary', es: 'Cansancio' },
    phrase: { en: 'For when you feel weary', es: 'Para cuando sientes cansancio' },
    words: {
      en: ['weary', 'tired', 'exhausted', 'drained', 'burned out', 'burnt out', 'worn out', 'no energy', 'fatigue', 'sleepy', 'done'],
      es: ['cansado', 'cansada', 'cansancio', 'agotado', 'agotada', 'agotamiento', 'sin energia', 'quemado', 'quemada', 'rendido', 'rendida', 'fatiga'],
    },
    verses: [
      v('Matthew', 11, 28,
        'Come to Me, all you who are weary and burdened, and I will give you rest.',
        'Venid a mí todos los que estáis trabajados y cargados, que yo os haré descansar.',
        'You do not have to earn rest or explain why you need it. The invitation is simply to come.',
        'No tienes que ganarte el descanso ni explicar por qué lo necesitas. La invitación es simplemente a venir.'),
      v('Isaiah', 40, 31,
        'But those who wait upon the LORD will renew their strength; they will mount up with wings like eagles; they will run and not grow weary, they will walk and not faint.',
        'Mas los que esperan a Jehová tendrán nuevas fuerzas; levantarán las alas como águilas, correrán, y no se cansarán, caminarán, y no se fatigarán.',
        'Waiting is not wasted time. Some of your strength is being quietly restored right now.',
        'Esperar no es tiempo perdido. Parte de tu fuerza se está restaurando en silencio, ahora mismo.'),
      v('Galatians', 6, 9,
        'Let us not grow weary in well-doing, for in due time we will reap a harvest if we do not give up.',
        'No nos cansemos, pues, de hacer bien; que a su tiempo segaremos, si no hubiéremos desmayado.',
        'The good you keep doing while tired is not unseen. Its harvest is on the way.',
        'El bien que sigues haciendo aun cansado no pasa desapercibido. Su cosecha ya viene en camino.'),
    ],
  },
  {
    key: 'forgiven', photos: [40340600, 19248218, 29260541],
    label: { en: 'Forgiven', es: 'Perdón' },
    phrase: { en: 'For when you need to know you are forgiven', es: 'Para cuando necesitas saber que eres perdonado' },
    words: {
      en: ['forgiven', 'forgive', 'guilt', 'guilty', 'shame', 'ashamed', 'regret', 'mistake', 'sin', 'messed up', 'failed', 'failure', 'sorry'],
      es: ['perdon', 'perdonado', 'perdonada', 'culpa', 'culpable', 'verguenza', 'avergonzado', 'avergonzada', 'arrepentido', 'arrepentida', 'error', 'pecado', 'fracaso', 'falle'],
    },
    verses: [
      v('1 John', 1, 9,
        'If we confess our sins, He is faithful and just to forgive us our sins and to cleanse us from all unrighteousness.',
        'Si confesamos nuestros pecados, él es fiel y justo para que nos perdone nuestros pecados, y nos limpie de toda maldad.',
        'What you have brought into the light has been met with faithfulness, not punishment. You can let it go.',
        'Lo que has traído a la luz ha sido recibido con fidelidad, no con castigo. Puedes soltarlo.'),
      v('Psalms', 103, 12,
        'As far as the east is from the west, so far has He removed our transgressions from us.',
        'Cuanto está lejos el oriente del occidente, hizo alejar de nosotros nuestras rebeliones.',
        'East and west never meet. That is how far your past has been set from you.',
        'El oriente y el occidente nunca se encuentran. Así de lejos ha sido apartado tu pasado de ti.'),
      v('Romans', 8, 1,
        'Therefore, there is now no condemnation for those who are in Christ Jesus.',
        'Ahora pues, ninguna condenación hay para los que están en Cristo Jesús, los que no andan conforme a la carne, mas conforme al espíritu.',
        'Whatever voice still accuses you, it does not have the final word. This one does.',
        'Sea cual sea la voz que todavía te acusa, no tiene la última palabra. Esta sí.'),
    ],
  },
  {
    key: 'grieving', photos: [3734875, 15222306, 28623555],
    label: { en: 'Grieving', es: 'Duelo' },
    phrase: { en: 'For when you are grieving', es: 'Para cuando estás de duelo' },
    words: {
      en: ['grief', 'grieving', 'loss', 'lost someone', 'passed away', 'died', 'death', 'funeral', 'mourning', 'heartbroken', 'broken heart', 'sad', 'sadness', 'crying', 'miss them'],
      es: ['duelo', 'perdida', 'fallecio', 'murio', 'muerte', 'funeral', 'luto', 'corazon roto', 'triste', 'tristeza', 'llorando', 'lo extrano', 'la extrano'],
    },
    verses: [
      v('Psalms', 34, 18,
        'The LORD is near to the brokenhearted; He saves the contrite in spirit.',
        'Cercano está Jehová a los quebrantados de corazón; y salvará a los contritos de espíritu.',
        'When your heart is breaking, God does not keep a polite distance. He comes closer.',
        'Cuando tu corazón se rompe, Dios no guarda una distancia cortés. Se acerca más.'),
      v('Matthew', 5, 4,
        'Blessed are those who mourn, for they will be comforted.',
        'Bienaventurados los que lloran: porque ellos recibirán consolación.',
        'Your tears are not a sign that something is wrong with you. They are a sign of love, and comfort is promised to them.',
        'Tus lágrimas no son señal de que algo anda mal contigo. Son señal de amor, y a ellas se les promete consuelo.'),
      v('Psalms', 147, 3,
        'He heals the brokenhearted and binds up their wounds.',
        'Él sana a los quebrantados de corazón, y liga sus heridas.',
        'Healing does not rush you. It tends to each wound gently, in its own time.',
        'La sanidad no te apresura. Atiende cada herida con ternura, a su propio tiempo.'),
    ],
  },
  {
    key: 'overwhelmed', photos: [15568483, 39669097, 35109032],
    label: { en: 'Overwhelmed', es: 'Agobio' },
    phrase: { en: 'For when you feel overwhelmed', es: 'Para cuando te sientes agobiado' },
    words: {
      en: ['overwhelmed', 'too much', 'drowning', 'swamped', 'buried', 'falling apart', 'chaos', 'cant cope', "can't cope", 'breaking'],
      es: ['agobiado', 'agobiada', 'agobio', 'abrumado', 'abrumada', 'demasiado', 'ahogando', 'me ahogo', 'caos', 'desbordado', 'desbordada', 'no doy mas'],
    },
    verses: [
      v('Psalms', 61, 2,
        'From the ends of the earth I call out to You whenever my heart is faint. Lead me to the rock that is higher than I.',
        'Desde el cabo de la tierra clamaré a ti, cuando mi corazón desmayare: a la peña más alta que yo me conduzcas.',
        'When everything feels bigger than you, there is solid ground that is bigger still. Ask to be led there.',
        'Cuando todo se siente más grande que tú, hay tierra firme aún más grande. Pide que te lleven allí.'),
      v('Psalms', 55, 22,
        'Cast your burden upon the LORD and He will sustain you; He will never let the righteous be shaken.',
        'Echa sobre Jehová tu carga, y él te sustentará; no dejará para siempre caído al justo.',
        'You were never meant to carry all of this at once. Hand over what you can, and be sustained.',
        'Nunca fue tu tarea cargar todo esto a la vez. Entrega lo que puedas, y deja que te sostengan.'),
      v('Isaiah', 43, 2,
        'When you pass through the waters, I will be with you; and when you go through the rivers, they will not overwhelm you. When you walk through the fire, you will not be scorched; the flames will not set you ablaze.',
        'Cuando pasares por las aguas, yo seré contigo; y por los ríos, no te anegarán. Cuando pasares por el fuego, no te quemarás, ni la llama arderá en ti.',
        'The waters are real, but so is this promise: you are passing through them, and they will not sweep you away.',
        'Las aguas son reales, pero también esta promesa: las estás atravesando, y no te arrastrarán.'),
    ],
  },
];

export function getMood(key) {
  return MOODS.find((m) => m.key === key) || null;
}

const normalize = (s) => ' ' + s.toLowerCase()
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[‘’]/g, "'").replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ') + ' ';

// Best-matching mood for free text like "nervous about tomorrow" or
// "tengo miedo de mañana", in either language, or null.
export function matchFeeling(text) {
  const t = normalize(text);
  let best = null;
  let bestScore = 0;
  MOODS.forEach((mood) => {
    let score = 0;
    [...mood.words.en, ...mood.words.es].forEach((w) => { if (t.includes(' ' + w)) score += w.length; });
    if (score > bestScore) { best = mood; bestScore = score; }
  });
  return best;
}

// Words that mean we should point gently toward real help, not just a verse.
const CRISIS = [
  'suicide', 'suicidal', 'kill myself', 'end my life', 'end it all', 'want to die', 'self harm', 'hurt myself', 'cutting myself', 'overdose', 'no reason to live',
  'suicidio', 'suicidarme', 'matarme', 'quitarme la vida', 'acabar con todo', 'quiero morir', 'me quiero morir', 'hacerme dano', 'no quiero vivir', 'sobredosis',
];

export function isCrisis(text) {
  const t = normalize(text);
  return CRISIS.some((w) => t.includes(' ' + w));
}
