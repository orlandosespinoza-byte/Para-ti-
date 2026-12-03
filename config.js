/**
 * Configuración personalizada para conquistar a Wendy 🎀
 */
window.LOVE_APP_CONFIG = {
  appTitle: "Para Wendy 🎀",

  // Nombres
  recipientName: "Wendy",
  senderName: "Cristian",

  // Portada del sobre
  envelopeTag: "Un detallito especial · Solo para ti 🎀",
  envelopeDate: "Para sacarte una sonrisa hoy",
  sealHint: "Toca el moñito para abrir tu carta",

  // Carta principal (sincera, dulce, para ir conquistándola sin presión)
  letterGreeting: "Hola, Wendy:",
  letterParagraphs: [
    "Quería tener un detalle bonito contigo, algo distinto y muy rosado, solo para recordarte lo increíble que eres.",
    "A veces no hace falta una ocasión especial para decirle a alguien lo bien que cae y lo mucho que ilumina los días. Me encanta tu personalidad, esa forma tan tuya de ser que hace que platicar contigo siempre sea un rato muy bonito.",
    "Entre tu pelo tan lindo y esos ojitos hermosos que tienes, es imposible no admirarte… ojalá este pequeño detalle te saque una sonrisa sincera."
  ],
  letterClosing: "Con mucho cariño,",

  // Tarjetas interactivas ("Cositas lindas que admiro de ti")
  reasonsTitle: "Cositas lindas que admiro de ti",
  reasonsSubtitle: "Toca cada tarjetita para verla 🍓",
  reasons: [
    {
      label: "01 · Tu personalidad",
      text: "Tienes una forma de ser tan auténtica, linda y agradable que hace que cualquiera disfrute muchísimo platicar contigo."
    },
    {
      label: "02 · Tus ojitos hermosos",
      text: "Tus ojos tienen un brillo precioso; tienen algo tan especial que es imposible no fijarse en ellos."
    },
    {
      label: "03 · Tu pelo",
      text: "Tu pelo se te ve hermoso, es de esos detalles tuyos que llaman la atención de inmediato y te hacen ver todavía más linda."
    },
    {
      label: "04 · La vibra que transmites",
      text: "Hablar contigo se siente ligero y bonito; siempre dejas una sensación muy especial aunque sea una plática corta."
    },
    {
      label: "05 · Ganarme tu sonrisa",
      text: "No quiero apresurar nada, solo me encantaría seguir conociéndote y ganarme poquito a poquito una sonrisa tuya, Wendy."
    }
  ],

  // Ilustración kawaii Hello Kitty (sin foto)
  memoryTitle: "Tan dulce como tú",
  photoUrl: "",
  photoCaption: "Toca a Kitty para un mensajito bonito 🎀🌸",
  kittyTapMessages: [
    "🎀 Kitty dice: hoy te ves súper linda, Wendy ✨",
    "🌸 Recordatorio: tus ojitos hermosos son un 100/10 💕",
    "🍓 Ojalá hoy te pasen puras cosas tan bonitas como tú ✨",
    "💌 Alguien por aquí sonríe cada vez que platica contigo 🎀"
  ],

  // Música & Tarjeta Raspa-y-Descubre (Extras interactivos)
  songTitle: "Eres ese algo · Para tus ojitos hermosos",
  scratchPrompt: "Raspa aquí con tu dedo ✨",
  scratchSecretMessage: "Sorpresa secreta: «Ay, pero qué chulos ojitos, corazón…» Ojalá hoy tengas un día tan lindo como tu sonrisa, Wendy 🎀 — Cristian",
  hugMessages: [
    "🫂 ¡Abrazo rosado entregado con muchísimo cariño! 💕",
    "✨ Recordatorio express: vales muchísimo, Wendy 🌸",
    "🎀 Que nada te quite lo linda ni esa vibra tan tuya ✨"
  ],
  cherryPrompt: "La cereza del pastel · Toca la cerecita 🍒",
  cherryWishMessage:
    "🍒 Deseo guardado: Que nunca te falten motivos para sonreír, Wendy… y ojalá poquito a poquito me dejes ser uno de ellos. — Cristian 💕",

  // Cierre con los dos botones
  questionPreTitle: "Antes de cerrar este sobre...",
  questionTitle: "¿Te gustó este pequeño detalle, Wendy?",
  questionSubtitle: "Lo hice con mucha ilusión solo para alegrarte un ratito el día.",
  yesButtonText: "Sí, me gustó este detalle 💌",
  noButtonText: "Tengo que mejorar para sacarte una sonrisa verdad :(",
  noButtonPlayfulMessages: [
    "😿 Prometo esforzarme mucho más para ganarme esa sonrisa tuya 🎀",
    "🍓 Paso a pasito… algún día lograré sacarte la mejor sonrisa, Wendy ✨",
    "🌸 Gracias por tu sinceridad, voy a seguir echándole ganas para sorprenderte 💕"
  ],

  // Pantalla final al pulsar "Sí, me gustó este detalle"
  ticketTitle: "¡Me alegra muchísimo!",
  ticketSubtitle: "Para ti, Wendy 🎀",
  ticketDetail: "Con haberte sacado aunque sea una pequeña sonrisa hoy, ya valió completamente la pena. Gracias por ser tan linda.",
  ticketFooter: "Hecho con muchísimo cariño para ti 🎀",

  // Correo electrónico donde recibirás la notificación silenciosa
  contactEmail: "orlandosespinoza@gmail.com",
  emailSubject: "Respuesta de Wendy sobre tu detalle rosa 🎀",
  emailBody: "¡Hola! Wendy abrió el detalle rosa de Hello Kitty y pulsó: Sí, me gustó este detalle 💌",

  // OPCIÓN A (más confiable desde el primer segundo):
  // Pega aquí tu Access Key gratuita de https://web3forms.com (solo pones tu correo y te da una clave)
  web3formsKey: "",

  // OPCIÓN B (FormSubmit AJAX — requiere abrir la página desde GitHub Pages https://... o servidor http://, NO desde file://)
  silentWebhookUrl: "https://formsubmit.co/ajax/orlandosespinoza@gmail.com",
  formspreeEndpoint: ""
};
