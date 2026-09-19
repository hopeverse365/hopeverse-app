export const PRAYERS = {
  signOfCross: {
    label: 'Sign of the Cross',
    text: 'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.',
  },
  apostlesCreed: {
    label: "Apostles' Creed",
    text: "I believe in God, the Father almighty, Creator of heaven and earth, and in Jesus Christ, His only Son, our Lord, who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died and was buried; He descended into hell; on the third day He rose again from the dead; He ascended into heaven, and is seated at the right hand of God the Father almighty; from there He will come to judge the living and the dead. I believe in the Holy Spirit, the holy catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.",
  },
  ourFather: {
    label: 'Our Father',
    text: 'Our Father, who art in heaven, hallowed be Thy name; Thy kingdom come; Thy will be done on earth as it is in heaven. Give us this day our daily bread, and forgive us our trespasses as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.',
  },
  hailMary: {
    label: 'Hail Mary',
    text: 'Hail Mary, full of grace, the Lord is with thee. Blessed art thou amongst women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.',
  },
  gloryBe: {
    label: 'Glory Be',
    text: 'Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen.',
  },
  fatima: {
    label: 'Fatima Prayer',
    text: 'O my Jesus, forgive us our sins, save us from the fires of hell, and lead all souls to Heaven, especially those most in need of Thy mercy. Amen.',
  },
  hailHolyQueen: {
    label: 'Hail, Holy Queen',
    text: 'Hail, Holy Queen, Mother of mercy, our life, our sweetness, and our hope. To thee do we cry, poor banished children of Eve. To thee do we send up our sighs, mourning and weeping in this valley of tears. Turn, then, most gracious advocate, thine eyes of mercy toward us, and after this our exile show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary.',
  },
};

export const MYSTERIES = {
  Joyful: {
    days: [1, 6],
    decades: [
      { title: 'The Annunciation', ref: 'Luke 1:38', meditation: 'The angel greets Mary, and she says yes to a plan far bigger than she can see. Ask for the grace to say yes to God today, even in the parts you don’t understand yet.' },
      { title: 'The Visitation', ref: 'Luke 1:41-42', meditation: 'Mary hurries to her cousin Elizabeth, and joy leaps between them before a word is spoken. Ask for the grace to bring Christ with you into every room you enter.' },
      { title: 'The Nativity', ref: 'Luke 2:7', meditation: 'God enters the world quietly, in a manger, without fanfare. Ask for the grace to notice Him in the small, quiet moments of your own day.' },
      { title: 'The Presentation', ref: 'Luke 2:22', meditation: 'Mary and Joseph offer their son back to God in the Temple. Ask for the grace to hold what you love with open hands.' },
      { title: 'The Finding in the Temple', ref: 'Luke 2:46', meditation: 'After three anxious days, Mary and Joseph find Jesus teaching among the elders. Ask for the grace to keep seeking Him, even through seasons that feel like searching.' },
    ],
  },
  Sorrowful: {
    days: [2, 5],
    decades: [
      { title: 'The Agony in the Garden', ref: 'Luke 22:44', meditation: 'Jesus prays alone in the dark, asking that this cup pass from Him, and still surrenders to the Father’s will. Ask for the grace to bring your own fear honestly to God.' },
      { title: 'The Scourging at the Pillar', ref: 'John 19:1', meditation: 'Jesus endures suffering He did not deserve, in silence. Ask for the grace to carry your own hard seasons with quiet trust.' },
      { title: 'The Crowning with Thorns', ref: 'Matthew 27:29', meditation: 'They mock the true King with a crown of thorns. Ask for the grace to recognize Christ even when the world fails to.' },
      { title: 'The Carrying of the Cross', ref: 'John 19:17', meditation: 'Jesus carries the weight of the cross toward Calvary, one slow step at a time. Ask for the grace to keep walking, even when the weight feels like too much.' },
      { title: 'The Crucifixion', ref: 'Luke 23:46', meditation: 'Jesus gives His life completely, entrusting His spirit to the Father. Ask for the grace to trust God with whatever you’re holding onto too tightly.' },
    ],
  },
  Glorious: {
    days: [0, 3],
    decades: [
      { title: 'The Resurrection', ref: 'Matthew 28:6', meditation: 'The tomb is empty. Death does not get the final word. Ask for the grace to hope again in whatever feels dead in your life.' },
      { title: 'The Ascension', ref: 'Acts 1:9', meditation: 'Jesus returns to the Father, and sends His followers out with a mission. Ask for the grace to trust that He is still near, even when you cannot see Him.' },
      { title: 'The Descent of the Holy Spirit', ref: 'Acts 2:4', meditation: 'The Spirit arrives like fire, and fear turns into courage. Ask for the grace to be filled with that same courage today.' },
      { title: 'The Assumption of Mary', ref: 'Tradition', meditation: 'Mary is taken up, body and soul, into the glory she always pointed others toward. Ask for the grace to keep your own eyes fixed on what lasts.' },
      { title: 'The Coronation of Mary', ref: 'Tradition', meditation: 'Mary is honored as Queen, a mother lifted up in love. Ask for the grace to trust her as your mother too.' },
    ],
  },
  Luminous: {
    days: [4],
    decades: [
      { title: 'The Baptism of Jesus', ref: 'Matthew 3:17', meditation: 'A voice from heaven names Jesus as beloved before He has done anything at all. Ask for the grace to remember you are loved the same way.' },
      { title: 'The Wedding at Cana', ref: 'John 2:5', meditation: 'Mary simply says, “Do whatever He tells you.” Ask for the grace to actually do it today, in whatever He’s asking of you.' },
      { title: 'The Proclamation of the Kingdom', ref: 'Mark 1:15', meditation: 'Jesus calls people toward a different way of living, starting now. Ask for the grace to say yes to that invitation again today.' },
      { title: 'The Transfiguration', ref: 'Matthew 17:2', meditation: 'For a moment, Peter, James, and John see Jesus in full glory. Ask for the grace to remember that glory even on ordinary days.' },
      { title: 'The Institution of the Eucharist', ref: 'Luke 22:19', meditation: 'Jesus gives Himself completely, and asks to be remembered this way. Ask for the grace to receive that gift without holding back.' },
    ],
  },
};

export function todaysMystery() {
  const day = new Date().getDay();
  return Object.keys(MYSTERIES).find((name) => MYSTERIES[name].days.includes(day)) || 'Joyful';
}
