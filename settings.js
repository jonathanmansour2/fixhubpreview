/* =====================================================================
   FIX HUB SETTINGS: the one file to edit for banners, prizes and offers.
   Prices live in _build/prices.csv and are added when the site is built.
   ===================================================================== */
window.FIXHUB = {

  /* ---- HOLIDAY BANNERS ----
     The site picks the first banner whose dates include today (Pacific time).
     Dates are month-day and repeat every year. "always" shows the rest of the time.
     art: snow, heart, star, burst, pumpkin, pencil, tag, wrench */
  banners: [
    { id: "christmas", name: "Christmas", from: "12-01", to: "12-26", art: "snow", color: "#b3161c", color2: "#7f0d12",
      title: "Cracked screen before Christmas?",
      text: "Walk in, or we'll come to you. Take $15 off screen and battery replacements with code FIX15." },
    { id: "new-year", name: "New Year", from: "12-27", to: "01-10", art: "burst", color: "#1d2230", color2: "#0c0f17",
      title: "New year, same phone, fixed like new",
      text: "Start the year with a working screen. Take $15 off screen and battery replacements with code FIX15." },
    { id: "valentines", name: "Valentine's Day", from: "02-01", to: "02-14", art: "heart", color: "#c2184b", color2: "#8c0f35",
      title: "Show your phone some love",
      text: "Take $15 off screen and battery replacements with code FIX15." },
    { id: "memorial-day", name: "Memorial Day", from: "05-20", to: "05-31", art: "star", color: "#1f3a78", color2: "#13254f",
      title: "Get it fixed before the long weekend",
      text: "Take $15 off screen and battery replacements with code FIX15." },
    { id: "july-4", name: "4th of July", from: "06-25", to: "07-05", art: "burst", color: "#1f3a78", color2: "#a3171c",
      title: "Don't miss the fireworks with a broken camera",
      text: "Take $15 off screen and battery replacements with code FIX15." },
    { id: "back-to-school", name: "Back to School", from: "07-25", to: "08-24", art: "pencil", color: "#b3161c", color2: "#5d1014",
      title: "Back to school, back to working",
      text: "Phones, tablets and laptops fixed fast. Take $15 off screen and battery replacements with code FIX15." },
    { id: "labor-day", name: "Labor Day", from: "08-25", to: "09-07", art: "star", color: "#a3171c", color2: "#1f3a78",
      title: "Take the day off. We'll fix your phone.",
      text: "We come to your home or office. Take $15 off screen and battery replacements with code FIX15." },
    { id: "halloween", name: "Halloween", from: "10-15", to: "10-31", art: "pumpkin", color: "#c2500c", color2: "#2a1420",
      title: "A cracked screen is scary enough",
      text: "Take $15 off screen and battery replacements with code FIX15." },
    { id: "black-friday", name: "Black Friday", from: "11-20", to: "11-30", art: "tag", color: "#15171c", color2: "#000000",
      title: "Skip the new phone. Fix the one you have.",
      text: "Take $15 off screen and battery replacements with code FIX15." },
    { id: "everyday", name: "Everyday (no holiday)", always: true, art: "wrench", color: "#c01f24", color2: "#8a1216",
      title: "$15 off screen and battery replacements",
      text: "Use code FIX15 in the shop, or when you book a repair online." }
  ],

  /* ---- SPIN THE WHEEL ----
     live: false keeps the wheel off the real site until the owner approves the prizes.
     chance: how likely each prize is compared with the others. */
  wheel: {
    live: false,
    delaySeconds: 12,
    prizes: [
      { label: "$5 off",            code: "SPIN5",   chance: 30 },
      { label: "10% off accessories", code: "GEAR10", chance: 25 },
      { label: "$10 off",           code: "SPIN10",  chance: 20 },
      { label: "$5 off battery",    code: "POWER5",  chance: 15 },
      { label: "$15 off",           code: "SPIN15",  chance: 7 },
      { label: "Free screen protector", code: "SHIELD", chance: 3 }
    ]
  }
};
