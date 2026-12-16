// Verse/quote rotation for the dashboard, in three categories; people show one at a time.
// backend/lib/daily-content.js holds the same base lists for push notifications;
// keep the two in sync. The dashboard's scripture list also includes the 42 mood verses.
//
// scripture:   Bible verses. English is the wording the dashboard has always used;
//              Spanish is the Reina-Valera 1909 (public domain).
// faith:       Christian writers and saints, not direct scripture.
// inspiration: Everyday, non-religious encouragement.
// Spanish quotes are our own translations, except Teresa of Ávila, who wrote in Spanish.

import { MOODS } from './moods';

export const CATEGORIES = ['scripture', 'faith', 'inspiration'];

const s = (book, chapter, verse, en, es) => ({ kind: 'scripture', book, chapter: String(chapter), verse: String(verse), text: { en, es } });
const q = (kind, en, es, by) => ({ kind, text: { en, es }, by });

export const DAILY_CONTENT = {
  scripture: [
    s('Psalms', 23, 1, 'The LORD is my shepherd, I lack nothing.', 'Jehová es mi pastor; nada me faltará.'),
    s('Jeremiah', 29, 11, 'For I know the plans I have for you, declares the LORD, plans to prosper you and not to harm you, plans to give you hope and a future.',
      'Porque yo sé los pensamientos que tengo acerca de vosotros, dice Jehová, pensamientos de paz, y no de mal, para daros el fin que esperáis.'),
    s('Proverbs', 3, 5, 'Trust in the LORD with all your heart and lean not on your own understanding.', 'Fíate de Jehová de todo tu corazón, y no estribes en tu prudencia.'),
    s('Philippians', 4, 13, 'I can do all this through him who gives me strength.', 'Todo lo puedo en Cristo que me fortalece.'),
    s('Joshua', 1, 9, 'Be strong and courageous. Do not be afraid; do not be discouraged, for the LORD your God will be with you wherever you go.',
      'Mira que te mando que te esfuerces y seas valiente: no temas ni desmayes, porque Jehová tu Dios será contigo en donde quiera que fueres.'),
    s('Psalms', 34, 18, 'The LORD is close to the brokenhearted and saves those who are crushed in spirit.', 'Cercano está Jehová a los quebrantados de corazón; y salvará a los contritos de espíritu.'),
    s('Matthew', 11, 28, 'Come to me, all you who are weary and burdened, and I will give you rest.', 'Venid a mí todos los que estáis trabajados y cargados, que yo os haré descansar.'),
  ],
  faith: [
    q('faith', 'All shall be well, and all shall be well, and all manner of thing shall be well.', 'Todo estará bien, y todo estará bien, y toda clase de cosas estará bien.', 'Julian of Norwich'),
    q('faith', 'You have made us for yourself, O Lord, and our heart is restless until it rests in you.', 'Nos hiciste, Señor, para ti, y nuestro corazón está inquieto hasta que descanse en ti.', 'St. Augustine'),
    q('faith', 'Let nothing disturb you, let nothing frighten you. All things are passing; God never changes.', 'Nada te turbe, nada te espante, todo se pasa, Dios no se muda.', 'St. Teresa of Ávila'),
    q('faith', 'Never be afraid to trust an unknown future to a known God.', 'Nunca temas confiar un futuro desconocido a un Dios conocido.', 'Corrie ten Boom'),
    q('faith', 'God whispers to us in our pleasures, speaks in our conscience, but shouts in our pains.', 'Dios nos susurra en nuestros placeres, nos habla en nuestra conciencia, pero nos grita en nuestros dolores.', 'C.S. Lewis'),
    q('faith', 'Lord, make me an instrument of your peace.', 'Señor, hazme un instrumento de tu paz.', 'Prayer of St. Francis'),
    q('faith', 'Joy is the serious business of Heaven.', 'La alegría es el asunto serio del Cielo.', 'C.S. Lewis'),
    q('faith', 'Love, and do what you will.', 'Ama y haz lo que quieras.', 'St. Augustine'),
    q('faith', 'Faith is to believe what you do not see; the reward of this faith is to see what you believe.', 'La fe es creer lo que no ves; la recompensa de esta fe es ver lo que crees.', 'St. Augustine'),
    q('faith', 'Late have I loved you, O Beauty ever ancient, ever new.', 'Tarde te amé, Hermosura siempre antigua y siempre nueva.', 'St. Augustine'),
    q('faith', 'The heart has its reasons, which reason does not know.', 'El corazón tiene sus razones, que la razón no conoce.', 'Blaise Pascal'),
    q('faith', 'Have patience with all things, but first of all with yourself.', 'Ten paciencia con todas las cosas, pero sobre todo contigo mismo.', 'St. Francis de Sales'),
    q('faith', 'Nothing is so strong as gentleness, nothing so gentle as real strength.', 'Nada es tan fuerte como la dulzura, nada tan dulce como la verdadera fortaleza.', 'St. Francis de Sales'),
    q('faith', 'Do not look forward to what may happen tomorrow; the same everlasting Father who cares for you today will take care of you tomorrow.', 'No te inquietes por lo que pueda pasar mañana; el mismo Padre eterno que hoy cuida de ti cuidará de ti mañana.', 'St. Francis de Sales'),
    q('faith', 'Without love, deeds, even the most brilliant, count as nothing.', 'Sin el amor, las obras, aun las más brillantes, no cuentan para nada.', 'St. Thérèse of Lisieux'),
    q('faith', 'For me, prayer is a surge of the heart; it is a simple look turned toward heaven.', 'Para mí, la oración es un impulso del corazón, una simple mirada lanzada hacia el cielo.', 'St. Thérèse of Lisieux'),
    q('faith', 'Man proposes, but God disposes.', 'El hombre propone, y Dios dispone.', 'Thomas à Kempis'),
    q('faith', 'Be not angry that you cannot make others as you wish them to be, since you cannot make yourself as you wish to be.', 'No te enojes porque no puedes hacer a los demás como quisieras, ya que tampoco puedes hacerte a ti mismo como quisieras ser.', 'Thomas à Kempis'),
    q('faith', 'He that is down needs fear no fall, he that is low, no pride.', 'El que está abajo no teme caer; el que es humilde no teme el orgullo.', 'John Bunyan'),
    q('faith', '\'Tis grace hath brought me safe thus far, and grace will lead me home.', 'La gracia me ha traído a salvo hasta aquí, y la gracia me llevará a casa.', 'John Newton'),
    q('faith', 'Be still, my soul: the Lord is on thy side.', 'Calla, alma mía: el Señor está de tu lado.', 'Katharina von Schlegel'),
    q('faith', 'Whatever my lot, Thou hast taught me to say, it is well, it is well with my soul.', 'Sea cual sea mi suerte, me enseñaste a decir: está bien, está bien con mi alma.', 'Horatio Spafford'),
    q('faith', 'Abide with me; fast falls the eventide.', 'Quédate conmigo; pronto cae la tarde.', 'Henry Francis Lyte'),
    q('faith', 'Blessed assurance, Jesus is mine!', '¡Bendita seguridad, Jesús es mío!', 'Fanny Crosby'),
    q('faith', 'Nearer, my God, to thee, nearer to thee.', 'Más cerca, Dios mío, de ti, más cerca de ti.', 'Sarah Flower Adams'),
    q('faith', 'Praise God, from whom all blessings flow.', 'Alabad a Dios, de quien fluye toda bendición.', 'Thomas Ken'),
    q('faith', 'Expect great things from God; attempt great things for God.', 'Espera grandes cosas de Dios; emprende grandes cosas para Dios.', 'William Carey'),
    q('faith', 'God\'s work done in God\'s way will never lack God\'s supply.', 'La obra de Dios hecha a la manera de Dios nunca carecerá de la provisión de Dios.', 'Hudson Taylor'),
    q('faith', 'Prayer does not fit us for the greater work; prayer is the greater work.', 'La oración no nos prepara para la obra mayor; la oración es la obra mayor.', 'Oswald Chambers'),
    q('faith', 'Prayer is nothing but friendly conversation with the One who we know loves us.', 'Orar no es otra cosa sino tratar de amistad con quien sabemos que nos ama.', 'St. Teresa of Ávila'),
    q('faith', 'The Christian ideal has not been tried and found wanting. It has been found difficult and left untried.', 'El ideal cristiano no ha sido probado y hallado insuficiente. Ha sido hallado difícil y se ha dejado sin probar.', 'G.K. Chesterton'),
    q('faith', 'Be who God meant you to be and you will set the world on fire.', 'Sé quien Dios quiso que fueras y prenderás fuego al mundo.', 'St. Catherine of Siena'),
    q('faith', 'Give me only your love and your grace; that is enough for me.', 'Dame solo tu amor y tu gracia, que eso me basta.', 'St. Ignatius of Loyola'),
    q('faith', 'Act as if everything depended on you; trust as if everything depended on God.', 'Actúa como si todo dependiera de ti; confía como si todo dependiera de Dios.', 'St. Ignatius of Loyola'),
    q('faith', 'Christ be with me, Christ within me, Christ behind me, Christ before me.', 'Cristo conmigo, Cristo dentro de mí, Cristo detrás de mí, Cristo delante de mí.', 'St. Patrick\'s Breastplate'),
    q('faith', 'A little faith will bring your soul to heaven; a great faith will bring heaven to your soul.', 'Una fe pequeña llevará tu alma al cielo; una fe grande traerá el cielo a tu alma.', 'Charles Spurgeon'),
    q('faith', 'Many men owe the grandeur of their lives to their tremendous difficulties.', 'Muchos hombres deben la grandeza de su vida a sus tremendas dificultades.', 'Charles Spurgeon'),
    q('faith', 'Pray, hope, and don\'t worry.', 'Reza, ten esperanza y no te preocupes.', 'St. Padre Pio'),
    q('faith', 'Faith is a living, daring confidence in God\'s grace.', 'La fe es una confianza viva y audaz en la gracia de Dios.', 'Martin Luther'),
    q('faith', 'The beginning of anxiety is the end of faith, and the beginning of true faith is the end of anxiety.', 'El principio de la ansiedad es el fin de la fe, y el principio de la verdadera fe es el fin de la ansiedad.', 'George Müller'),
    q('faith', 'We ought to act with God in the greatest simplicity, speaking to him frankly and plainly.', 'Debemos tratar con Dios con la mayor sencillez, hablándole con franqueza y claridad.', 'Brother Lawrence'),
    q('faith', 'He said not, Thou shalt not be troubled; but he said, Thou shalt not be overcome.', 'No dijo: no serás atribulado; sino que dijo: no serás vencido.', 'Julian of Norwich'),
    q('faith', 'For it is in giving that we receive.', 'Porque es dando como recibimos.', 'Prayer of St. Francis'),
    q('faith', 'May the road rise up to meet you, and may God hold you in the palm of his hand.', 'Que el camino salga a tu encuentro, y que Dios te sostenga en la palma de su mano.', 'Irish Blessing'),
    q('faith', 'Pray to God, but row for the shore.', 'Reza a Dios, pero rema hacia la orilla.', 'Russian Proverb'),
    q('faith', 'When God closes a door, he opens a window.', 'Cuando Dios cierra una puerta, abre una ventana.', 'Proverb'),
  ],
  inspiration: [
    q('inspiration', 'Fall seven times, stand up eight.', 'Cae siete veces, levántate ocho.', 'Japanese Proverb'),
    q('inspiration', 'The best way out is always through.', 'La mejor salida siempre es atravesarlo.', 'Robert Frost'),
    q('inspiration', 'What lies behind us and what lies before us are tiny matters compared to what lies within us.', 'Lo que queda atrás y lo que tenemos por delante son asuntos pequeños comparados con lo que llevamos dentro.', 'Ralph Waldo Emerson'),
    q('inspiration', 'Turn your wounds into wisdom.', 'Convierte tus heridas en sabiduría.', 'Oprah Winfrey'),
    q('inspiration', 'The only way to do great work is to love what you do.', 'La única manera de hacer un gran trabajo es amar lo que haces.', 'Steve Jobs'),
    q('inspiration', 'Every day is a chance to begin again.', 'Cada día es una oportunidad para comenzar de nuevo.', 'Unknown'),
    q('inspiration', 'You are stronger than you think, and more capable than you know.', 'Eres más fuerte de lo que crees y más capaz de lo que imaginas.', 'Unknown'),
    q('inspiration', 'A journey of a thousand miles begins with a single step.', 'Un viaje de mil millas comienza con un solo paso.', 'Lao Tzu'),
    q('inspiration', 'What stands in the way becomes the way.', 'Lo que se interpone en el camino se convierte en el camino.', 'Marcus Aurelius'),
    q('inspiration', 'The happiness of your life depends upon the quality of your thoughts.', 'La felicidad de tu vida depende de la calidad de tus pensamientos.', 'Marcus Aurelius'),
    q('inspiration', 'Begin at once to live.', 'Empieza a vivir de una vez.', 'Seneca'),
    q('inspiration', 'Sometimes even to live is an act of courage.', 'A veces, incluso vivir es un acto de valentía.', 'Seneca'),
    q('inspiration', 'As long as you live, keep learning how to live.', 'Mientras vivas, sigue aprendiendo a vivir.', 'Seneca'),
    q('inspiration', 'Difficulties strengthen the mind, as labor does the body.', 'Las dificultades fortalecen la mente, como el trabajo fortalece el cuerpo.', 'Seneca'),
    q('inspiration', 'It does not matter how slowly you go as long as you do not stop.', 'No importa lo despacio que vayas, siempre que no te detengas.', 'Confucius'),
    q('inspiration', 'No great thing is created suddenly.', 'Nada grande se crea de repente.', 'Epictetus'),
    q('inspiration', 'First say to yourself what you would be; then do what you have to do.', 'Primero dite a ti mismo lo que quieres ser; luego haz lo que tengas que hacer.', 'Epictetus'),
    q('inspiration', 'No act of kindness, no matter how small, is ever wasted.', 'Ningún acto de bondad, por pequeño que sea, se desperdicia jamás.', 'Aesop'),
    q('inspiration', 'Slow and steady wins the race.', 'Despacio y sin pausa se gana la carrera.', 'Aesop'),
    q('inspiration', 'Nothing great was ever achieved without enthusiasm.', 'Nada grande se ha logrado jamás sin entusiasmo.', 'Ralph Waldo Emerson'),
    q('inspiration', 'Finish each day and be done with it.', 'Termina cada día y dalo por concluido.', 'Ralph Waldo Emerson'),
    q('inspiration', 'Adopt the pace of nature: her secret is patience.', 'Adopta el ritmo de la naturaleza: su secreto es la paciencia.', 'Ralph Waldo Emerson'),
    q('inspiration', 'Not until we are lost do we begin to understand ourselves.', 'Solo cuando estamos perdidos empezamos a comprendernos a nosotros mismos.', 'Henry David Thoreau'),
    q('inspiration', 'Although the world is full of suffering, it is also full of the overcoming of it.', 'Aunque el mundo está lleno de sufrimiento, también está lleno de quienes lo superan.', 'Helen Keller'),
    q('inspiration', 'Optimism is the faith that leads to achievement.', 'El optimismo es la fe que conduce al logro.', 'Helen Keller'),
    q('inspiration', 'Into each life some rain must fall.', 'En cada vida ha de caer algo de lluvia.', 'Henry Wadsworth Longfellow'),
    q('inspiration', 'To strive, to seek, to find, and not to yield.', 'Luchar, buscar, encontrar y no rendirse.', 'Alfred, Lord Tennyson'),
    q('inspiration', 'Keep your face always toward the sunshine, and shadows will fall behind you.', 'Mantén siempre el rostro hacia el sol, y las sombras caerán detrás de ti.', 'Walt Whitman'),
    q('inspiration', 'Our doubts are traitors, and make us lose the good we oft might win by fearing to attempt.', 'Nuestras dudas son traidoras y nos hacen perder el bien que podríamos ganar, por miedo a intentarlo.', 'William Shakespeare'),
    q('inspiration', 'Well done is better than well said.', 'Bien hecho es mejor que bien dicho.', 'Benjamin Franklin'),
    q('inspiration', 'Always bear in mind that your own resolution to succeed is more important than any other one thing.', 'Recuerda siempre que tu propia determinación de triunfar es más importante que cualquier otra cosa.', 'Abraham Lincoln'),
    q('inspiration', 'No one is useless in this world who lightens the burdens of another.', 'Nadie es inútil en este mundo si aligera las cargas de otro.', 'Charles Dickens'),
    q('inspiration', 'I am not afraid of storms, for I am learning how to sail my ship.', 'No temo a las tormentas, porque estoy aprendiendo a gobernar mi barco.', 'Louisa May Alcott'),
    q('inspiration', 'Genius is one percent inspiration and ninety-nine percent perspiration.', 'El genio es un uno por ciento de inspiración y un noventa y nueve por ciento de transpiración.', 'Thomas Edison'),
    q('inspiration', 'The darkest hour is just before the dawn.', 'La hora más oscura es justo antes del amanecer.', 'English Proverb'),
    q('inspiration', 'A smooth sea never made a skilled sailor.', 'Un mar en calma nunca hizo a un marinero hábil.', 'English Proverb'),
    q('inspiration', 'Many hands make light work.', 'Muchas manos aligeran el trabajo.', 'English Proverb'),
    q('inspiration', 'Where there is a will, there is a way.', 'Donde hay voluntad, hay un camino.', 'English Proverb'),
    q('inspiration', 'Rome was not built in a day.', 'Roma no se construyó en un día.', 'Proverb'),
    q('inspiration', 'Little by little, a little becomes a lot.', 'Poco a poco, lo poco se vuelve mucho.', 'Tanzanian Proverb'),
    q('inspiration', 'When the winds of change blow, some build walls, others build windmills.', 'Cuando soplan vientos de cambio, unos levantan muros y otros construyen molinos.', 'Chinese Proverb'),
    q('inspiration', 'The best time to plant a tree was twenty years ago. The second best time is now.', 'El mejor momento para plantar un árbol fue hace veinte años. El segundo mejor momento es ahora.', 'Chinese Proverb'),
    q('inspiration', 'A gem cannot be polished without friction, nor a person perfected without trials.', 'Una gema no se pule sin fricción, ni una persona se perfecciona sin pruebas.', 'Chinese Proverb'),
    q('inspiration', 'If you want to go fast, go alone. If you want to go far, go together.', 'Si quieres ir rápido, ve solo. Si quieres llegar lejos, ve acompañado.', 'African Proverb'),
    q('inspiration', 'After the storm, the calm always comes.', 'Después de la tormenta siempre llega la calma.', 'Spanish Proverb'),
  ],
};

// Interleave the chosen categories so a mix actually alternates day to day.
export function dailyPool(categories) {
  const chosen = CATEGORIES.filter((c) => categories.includes(c));
  const lists = (chosen.length ? chosen : ['scripture']).map((c) => DAILY_CONTENT[c]);
  const longest = Math.max(...lists.map((l) => l.length));
  const pool = [];
  for (let i = 0; i < longest; i += 1) lists.forEach((l) => { if (l[i]) pool.push(l[i]); });
  return pool;
}

// Mood verses, interleaved (first verse of every mood, then the second, ...) so
// neighbouring items come from different moods.
const MOOD_SCRIPTURE = [0, 1, 2].flatMap((i) => MOODS.map((m) => m.verses[i]).filter(Boolean))
  .map((v) => ({ kind: 'scripture', book: v.book, chapter: v.chapter, verse: v.verse, text: v.text }));

// The dashboard's pool: like dailyPool, but with the larger scripture list.
export function dashboardPool(categories) {
  const lists = { ...DAILY_CONTENT, scripture: [...DAILY_CONTENT.scripture, ...MOOD_SCRIPTURE] };
  const chosen = CATEGORIES.filter((c) => categories.includes(c));
  const picked = (chosen.length ? chosen : ['scripture']).map((c) => lists[c]);
  const longest = Math.max(...picked.map((l) => l.length));
  const pool = [];
  for (let i = 0; i < longest; i += 1) picked.forEach((l) => { if (l[i]) pool.push(l[i]); });
  return pool;
}

// Where the dashboard is in its rotation. Each visit (and each "Another") moves
// one step, so people see something new instead of one item all day.
const POSITION_KEY = 'hopeverse_quote_pos';

export function loadPosition() {
  try {
    const saved = parseInt(window.localStorage.getItem(POSITION_KEY), 10);
    return Number.isInteger(saved) ? saved : dayIndex();
  } catch (e) {
    return dayIndex();
  }
}

export function storePosition(pos) {
  try { window.localStorage.setItem(POSITION_KEY, String(pos)); } catch (e) {}
}

export function dayIndex(date = new Date()) {
  return date.getFullYear() + date.getMonth() * 31 + date.getDate();
}

const CATEGORY_KEY = 'hopeverse_categories';

// Older versions stored a single Scripture/Inspiration switch, then a mix of categories.
export function loadCategories() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(CATEGORY_KEY) || 'null');
    if (Array.isArray(saved) && saved.some((c) => CATEGORIES.includes(c))) return [saved.find((c) => CATEGORIES.includes(c))];
    return window.localStorage.getItem('hopeverse_quote_mode') === 'inspiration' ? ['inspiration'] : ['scripture'];
  } catch (e) {
    return ['scripture'];
  }
}

export function storeCategories(categories) {
  try { window.localStorage.setItem(CATEGORY_KEY, JSON.stringify(categories)); } catch (e) {}
}
