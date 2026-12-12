import React, { createContext, useContext, useState, useCallback } from 'react';

// English/Spanish for the dashboard, welcome, How I Feel, Saved, reminders and the
// shared verse card. Other pages are English-only for now.

const LANG_KEY = 'hopeverse_lang';

function initialLang() {
  try {
    const saved = window.localStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'es') return saved;
    return (navigator.language || '').toLowerCase().startsWith('es') ? 'es' : 'en';
  } catch (e) {
    return 'en';
  }
}

const STRINGS = {
  en: {
    'nav.feel': 'How I Feel',
    'nav.saved': 'Saved',
    'nav.bible': 'Bible',
    'nav.send': 'Send Scripture',
    'nav.prayers': 'Prayers',
    'nav.rosary': 'Rosary',
    'nav.help': 'Get Help',
    'nav.logout': 'Logout',
    'nav.home': 'Home',

    'welcome.heading1': 'Scripture that finds you',
    'welcome.heading2': 'when you need it most',
    'welcome.sub': 'A personal verse chosen for exactly where you are today — plus prayer requests, a quiet moment of reflection, and a way to send hope to someone you love.',
    'welcome.button': 'Receive Today’s Peace',
    'welcome.micro': 'Free to start · takes 10 seconds',

    'cat.label': 'Show me',
    'cat.scripture': 'Scripture',
    'cat.faith': 'Faith Quotes',
    'cat.inspiration': 'Everyday Inspiration',
    'dash.save': 'Save this verse',
    'dash.saved': 'Saved',
    'dash.another': 'Another',
    'dash.musicPlay': 'Play music',
    'dash.musicPause': 'Pause music',
    'dash.feelHeading': 'How is your heart today?',
    'dash.moreFeelings': 'More feelings →',
    'dash.reminder': 'Daily Verse Reminder',
    'dash.remindAt': 'Remind me each day at',
    'dash.iosNote': 'To enable daily reminders on iPhone, first add HopeVerse to your Home Screen (Share → Add to Home Screen), then open it from there.',
    'dash.pushUnsupported': 'Notifications aren’t supported in this browser.',
    'dash.pushBlocked': 'Notifications were blocked. You can turn them back on in your browser/phone settings.',
    'dash.pushNotSupported': 'Notifications are not supported in this browser.',
    'dash.timesError': 'Could not save your reminder times. Please try again.',

    'link.feel.title': 'How I Feel',
    'link.feel.desc': 'Choose a feeling and receive a verse and a short reflection for it.',
    'link.saved.title': 'Saved Verses',
    'link.saved.desc': 'Every verse you’ve saved or highlighted, in one place.',
    'link.bible.title': 'Bible',
    'link.bible.desc': 'Read and search the full Bible, and save your favorite verses.',
    'link.send.title': 'Send Scripture',
    'link.send.desc': 'Send a personalized scripture with music and a photo to someone you love.',
    'link.candle.title': 'Light a Candle',
    'link.candle.desc': 'Hold someone in prayer. Your candle burns for 24 hours.',
    'link.prayers.title': 'Prayer Requests',
    'link.prayers.desc': 'Light a candle, create prayer requests, and share them with your community.',
    'link.rosary.title': 'Rosary',
    'link.rosary.desc': 'A quiet, guided moment of reflection.',
    'link.help.title': 'Get Help Now',
    'link.help.desc': 'Crisis and addiction hotlines — free, confidential, 24/7. One tap to call.',

    'sub.active': 'Active subscription — unlimited personalized scriptures. Thank you.',
    'sub.heading': 'Go Premium',
    'sub.copy': 'The Bible, Rosary, Prayer Wall and daily verse are free, always. Go Premium for unlimited personalized scriptures to send and a verse for every feeling. Try it free for 7 days.',
    'sub.monthly': 'Monthly',
    'sub.annual': 'Annual',
    'sub.badge': 'Save 42%',
    'sub.perYear': '/year',
    'sub.perMonth': '/month',
    'sub.annualSub': 'that’s just $5.83/month',
    'sub.annualNote': 'Free for 7 days, then $69.99 a year. Renews automatically. Cancel anytime before the trial ends and you pay nothing.',
    'sub.monthlyNote': 'Free for 7 days, then $9.99 a month. Renews automatically. Cancel anytime before the trial ends and you pay nothing.',
    'sub.annualButton': 'Start 7-Day Free Trial',
    'sub.monthlyButton': 'Start 7-Day Free Trial',
    'sub.priceNote': 'Price shown reflects current pricing and may change in the future. Existing subscribers will always be notified in advance of any change.',
    'sub.restoreAsk': 'Already subscribed?',
    'sub.restore': 'Restore my subscription',
    'sub.restoreChecking': 'Checking your subscription\u2026',
    'sub.restoreNotFound': 'We couldn\u2019t find a subscription for this account\u2019s email. If you paid with a different email, sign in with that one.',
    'sub.restoreTryAgain': 'We couldn\u2019t check right now. Please try again in a minute.',

    'times.add': '+ Add a time',
    'times.addButton': 'Add',
    'times.cancel': 'Cancel',
    'times.limit': 'You can have up to {max} reminders a day.',
    'times.duplicate': 'You already have a reminder at {time}.',
    'times.hour': 'Hour',
    'times.minute': 'Minute',
    'times.period': 'AM or PM',
    'times.remove': 'Remove {time} reminder',

    'feel.eyebrow': 'A verse for this moment',
    'feel.title': 'How is your heart today?',
    'feel.crisis': 'It sounds like you are carrying something very heavy. You don’t have to carry it alone — caring people are available right now, free and confidential.',
    'feel.crisisLink': 'Talk to someone now',
    'feel.save': 'Save',
    'feel.saved': 'Saved',
    'feel.another': 'Another verse',
    'feel.share': 'Share',
    'feel.copied': 'Copied',
    'feel.writing': 'Writing a reflection for you…',
    'feel.elseLabel': 'How else are you feeling?',
    'feel.placeholder': 'Or say it in your own words…',
    'feel.inputLabel': 'Describe how you feel',
    'feel.find': 'Find a verse',
    'feel.left': '{n} of 1 free feeling left',
    'feel.limitTitle': 'You\u2019ve used your 1 free verse by feeling',
    'feel.limitCopy': 'Subscribe for a verse and reflection for every feeling, any time \u2014 plus unlimited personalized scriptures to send.',
    'feel.subAnnual': 'Try free for 7 days \u2014 then $69.99/year',
    'feel.subMonthly': 'Or $9.99/month after a 7-day free trial',
    'feel.subNote': 'Renews automatically. Cancel anytime before the trial ends and you pay nothing.',
    'share.footer': 'Shared from HopeVerse',

    'saved.eyebrow': 'Your collection',
    'saved.title': 'Words worth keeping',
    'saved.loading': 'Gathering your verses…',
    'saved.error': 'We couldn’t load your saved verses. Please try again in a moment.',
    'saved.empty': 'Nothing saved yet. Tap ♡ on any verse to keep it here.',
    'saved.findOne': 'Find a verse for today',
    'saved.remove': 'Remove',

    'card.for': 'For {name}',
    'card.from': 'With love, {name}',
    'card.play': 'Tap to play music',
    'card.pause': 'Pause music',
    'card.cta': 'Receive a verse of your own each day',
    'card.ctaButton': 'Try HopeVerse free',
    'card.invalid': 'This verse card link looks incomplete. Ask the sender to share it again.',
  },
  es: {
    'nav.feel': 'Cómo me siento',
    'nav.saved': 'Guardados',
    'nav.bible': 'Biblia',
    'nav.send': 'Enviar Escritura',
    'nav.prayers': 'Oraciones',
    'nav.rosary': 'Rosario',
    'nav.help': 'Ayuda',
    'nav.logout': 'Salir',
    'nav.home': 'Inicio',

    'welcome.heading1': 'La Escritura que te encuentra',
    'welcome.heading2': 'cuando más la necesitas',
    'welcome.sub': 'Un versículo personal elegido para el momento exacto que vives hoy — además de peticiones de oración, un momento tranquilo de reflexión y una forma de enviar esperanza a quien amas.',
    'welcome.button': 'Recibe la paz de hoy',
    'welcome.micro': 'Gratis para empezar · toma 10 segundos',

    'cat.label': 'Muéstrame',
    'cat.scripture': 'Escritura',
    'cat.faith': 'Frases de fe',
    'cat.inspiration': 'Inspiración diaria',
    'dash.save': 'Guardar este versículo',
    'dash.saved': 'Guardado',
    'dash.another': 'Otro',
    'dash.musicPlay': 'Escuchar música',
    'dash.musicPause': 'Pausar música',
    'dash.feelHeading': '¿Cómo está tu corazón hoy?',
    'dash.moreFeelings': 'Más sentimientos →',
    'dash.reminder': 'Recordatorio diario',
    'dash.remindAt': 'Recuérdame cada día a las',
    'dash.iosNote': 'Para activar los recordatorios en iPhone, primero agrega HopeVerse a tu pantalla de inicio (Compartir → Agregar a inicio) y ábrelo desde allí.',
    'dash.pushUnsupported': 'Este navegador no admite notificaciones.',
    'dash.pushBlocked': 'Las notificaciones fueron bloqueadas. Puedes volver a activarlas en la configuración de tu navegador o teléfono.',
    'dash.pushNotSupported': 'Este navegador no admite notificaciones.',
    'dash.timesError': 'No pudimos guardar tus horarios. Inténtalo de nuevo.',

    'link.feel.title': 'Cómo me siento',
    'link.feel.desc': 'Elige un sentimiento y recibe un versículo con una breve reflexión.',
    'link.saved.title': 'Versículos guardados',
    'link.saved.desc': 'Todos los versículos que has guardado o resaltado, en un solo lugar.',
    'link.bible.title': 'Biblia',
    'link.bible.desc': 'Lee y busca en toda la Biblia (en inglés) y guarda tus versículos favoritos.',
    'link.send.title': 'Enviar Escritura',
    'link.send.desc': 'Envía una escritura personalizada con música y una foto a alguien que amas (en inglés).',
    'link.candle.title': 'Enciende una vela',
    'link.candle.desc': 'Ora por alguien. Tu vela arde durante 24 horas.',
    'link.prayers.title': 'Peticiones de oración',
    'link.prayers.desc': 'Enciende una vela, crea peticiones de oración y compártelas con tu comunidad (en inglés).',
    'link.rosary.title': 'Rosario',
    'link.rosary.desc': 'Un momento tranquilo y guiado de reflexión (en inglés).',
    'link.help.title': 'Ayuda inmediata',
    'link.help.desc': 'Líneas de crisis y adicciones: gratis, confidenciales, 24/7. Llama con un toque.',

    'sub.active': 'Suscripción activa — escrituras personalizadas ilimitadas. Gracias.',
    'sub.heading': 'Acceso ilimitado',
    'sub.copy': 'La Biblia, el Rosario, el Muro de Oración y el versículo diario son gratis, siempre. Hazte Premium para escrituras personalizadas ilimitadas y un versículo para cada sentimiento. Pruébalo gratis 7 días.',
    'sub.monthly': 'Mensual',
    'sub.annual': 'Anual',
    'sub.badge': 'Ahorra 42%',
    'sub.perYear': '/año',
    'sub.perMonth': '/mes',
    'sub.annualSub': 'solo $5.83 al mes',
    'sub.annualNote': 'Gratis 7 días, luego $69.99 al año. Se renueva automáticamente. Cancela antes de que termine la prueba y no pagas nada.',
    'sub.monthlyNote': 'Gratis 7 días, luego $9.99 al mes. Se renueva automáticamente. Cancela antes de que termine la prueba y no pagas nada.',
    'sub.annualButton': 'Empezar prueba gratis de 7 días',
    'sub.monthlyButton': 'Empezar prueba gratis de 7 días',
    'sub.priceNote': 'El precio mostrado es el actual y puede cambiar en el futuro. Los suscriptores siempre serán avisados con anticipación de cualquier cambio.',
    'sub.restoreAsk': '¿Ya estás suscrito?',
    'sub.restore': 'Restaurar mi suscripción',
    'sub.restoreChecking': 'Revisando tu suscripción\u2026',
    'sub.restoreNotFound': 'No encontramos una suscripción para el correo de esta cuenta. Si pagaste con otro correo, inicia sesión con ese.',
    'sub.restoreTryAgain': 'No pudimos revisarlo ahora. Inténtalo de nuevo en un minuto.',

    'times.add': '+ Agregar una hora',
    'times.addButton': 'Agregar',
    'times.cancel': 'Cancelar',
    'times.limit': 'Puedes tener hasta {max} recordatorios al día.',
    'times.duplicate': 'Ya tienes un recordatorio a las {time}.',
    'times.hour': 'Hora',
    'times.minute': 'Minuto',
    'times.period': 'AM o PM',
    'times.remove': 'Quitar el recordatorio de las {time}',

    'feel.eyebrow': 'Un versículo para este momento',
    'feel.title': '¿Cómo está tu corazón hoy?',
    'feel.crisis': 'Parece que estás cargando algo muy pesado. No tienes que cargarlo solo — hay personas dispuestas a escucharte ahora mismo, gratis y de forma confidencial.',
    'feel.crisisLink': 'Habla con alguien ahora',
    'feel.save': 'Guardar',
    'feel.saved': 'Guardado',
    'feel.another': 'Otro versículo',
    'feel.share': 'Compartir',
    'feel.copied': 'Copiado',
    'feel.writing': 'Escribiendo una reflexión para ti…',
    'feel.elseLabel': '¿Cómo más te sientes?',
    'feel.placeholder': 'O dilo con tus propias palabras…',
    'feel.inputLabel': 'Describe cómo te sientes',
    'feel.find': 'Buscar versículo',
    'feel.left': 'Te queda {n} de 1 sentimiento gratis',
    'feel.limitTitle': 'Ya usaste tu versículo gratis por sentimiento',
    'feel.limitCopy': 'Suscríbete para recibir un versículo y una reflexión para cada sentimiento, cuando quieras \u2014 además de escrituras personalizadas ilimitadas para enviar.',
    'feel.subAnnual': 'Prueba gratis 7 días \u2014 luego $69.99/año',
    'feel.subMonthly': 'O $9.99/mes tras 7 días gratis',
    'feel.subNote': 'Se renueva automáticamente. Cancela antes de que termine la prueba y no pagas nada.',
    'share.footer': 'Compartido desde HopeVerse',

    'saved.eyebrow': 'Tu colección',
    'saved.title': 'Palabras para guardar',
    'saved.loading': 'Reuniendo tus versículos…',
    'saved.error': 'No pudimos cargar tus versículos guardados. Inténtalo de nuevo en un momento.',
    'saved.empty': 'Aún no has guardado nada. Toca ♡ en cualquier versículo para guardarlo aquí.',
    'saved.findOne': 'Buscar un versículo para hoy',
    'saved.remove': 'Quitar',

    'card.for': 'Para {name}',
    'card.from': 'Con cariño, {name}',
    'card.play': 'Toca para escuchar música',
    'card.pause': 'Pausar música',
    'card.cta': 'Recibe tu propio versículo cada día',
    'card.ctaButton': 'Prueba HopeVerse gratis',
    'card.invalid': 'Este enlace parece incompleto. Pide a quien te lo envió que lo comparta de nuevo.',
  },
};

export function translate(lang, key, vars) {
  let str = (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.en[key] || key;
  if (vars) Object.keys(vars).forEach((k) => { str = str.replace(`{${k}}`, vars[k]); });
  return str;
}

const LangContext = createContext({ lang: 'en', setLang: () => {}, t: (k, v) => translate('en', k, v) });

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(initialLang);
  const setLang = useCallback((next) => {
    setLangState(next);
    try { window.localStorage.setItem(LANG_KEY, next); } catch (e) {}
    try { document.documentElement.lang = next; } catch (e) {}
  }, []);
  const t = useCallback((key, vars) => translate(lang, key, vars), [lang]);
  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

export function LangToggle({ className = '' }) {
  const { lang, setLang } = useLang();
  return (
    <span className={`lang-toggle ${className}`} role="group" aria-label="Language / Idioma">
      <button type="button" className={lang === 'en' ? 'active' : ''} aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
      <span aria-hidden="true">&middot;</span>
      <button type="button" className={lang === 'es' ? 'active' : ''} aria-pressed={lang === 'es'} onClick={() => setLang('es')}>ES</button>
    </span>
  );
}

const BOOKS_ES = {
  Genesis: 'Génesis', Exodus: 'Éxodo', Leviticus: 'Levítico', Numbers: 'Números', Deuteronomy: 'Deuteronomio',
  Joshua: 'Josué', Judges: 'Jueces', Ruth: 'Rut', '1 Samuel': '1 Samuel', '2 Samuel': '2 Samuel',
  '1 Kings': '1 Reyes', '2 Kings': '2 Reyes', '1 Chronicles': '1 Crónicas', '2 Chronicles': '2 Crónicas',
  Ezra: 'Esdras', Nehemiah: 'Nehemías', Esther: 'Ester', Job: 'Job', Psalms: 'Salmos', Proverbs: 'Proverbios',
  Ecclesiastes: 'Eclesiastés', 'Song of Solomon': 'Cantares', Isaiah: 'Isaías', Jeremiah: 'Jeremías',
  Lamentations: 'Lamentaciones', Ezekiel: 'Ezequiel', Daniel: 'Daniel', Hosea: 'Oseas', Joel: 'Joel',
  Amos: 'Amós', Obadiah: 'Abdías', Jonah: 'Jonás', Micah: 'Miqueas', Nahum: 'Nahúm', Habakkuk: 'Habacuc',
  Zephaniah: 'Sofonías', Haggai: 'Hageo', Zechariah: 'Zacarías', Malachi: 'Malaquías',
  Matthew: 'Mateo', Mark: 'Marcos', Luke: 'Lucas', John: 'Juan', Acts: 'Hechos', Romans: 'Romanos',
  '1 Corinthians': '1 Corintios', '2 Corinthians': '2 Corintios', Galatians: 'Gálatas', Ephesians: 'Efesios',
  Philippians: 'Filipenses', Colossians: 'Colosenses', '1 Thessalonians': '1 Tesalonicenses',
  '2 Thessalonians': '2 Tesalonicenses', '1 Timothy': '1 Timoteo', '2 Timothy': '2 Timoteo', Titus: 'Tito',
  Philemon: 'Filemón', Hebrews: 'Hebreos', James: 'Santiago', '1 Peter': '1 Pedro', '2 Peter': '2 Pedro',
  '1 John': '1 Juan', '2 John': '2 Juan', '3 John': '3 Juan', Jude: 'Judas', Revelation: 'Apocalipsis',
};

// "Psalms", 23, 1 -> "Psalm 23:1" / "Salmos 23:1"
export function displayRef(book, chapter, verse, lang = 'en') {
  const name = lang === 'es' ? (BOOKS_ES[book] || book) : (book === 'Psalms' ? 'Psalm' : book);
  return `${name} ${chapter}:${verse}`;
}
