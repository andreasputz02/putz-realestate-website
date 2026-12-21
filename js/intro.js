/* Intro der Startseite: Ein gelber Punkt ploppt in der Mitte auf, waechst in
   zwei Schueben wie ein Herzschlag, fuellt den Bildschirm, zeigt den
   Schriftzug "putz. REAL ESTATE" und schrumpft dann auf den Satzpunkt im
   Slogan ("vom Markt.") — dabei gibt er die Seite darunter frei. Zusammen
   rund dreieinhalb Sekunden; der erste Schub steht im CSS, damit er schon
   beim ersten Bildaufbau laeuft und nicht erst nach dem Laden dieser Datei.

   Ob ueberhaupt gelaufen wird, entscheidet ein kurzes Skript im Kopf von
   index.html: einmal je Sitzung, nie bei reduzierter Bewegung, nie ohne
   JavaScript. Es setzt window.INTRO_LAEUFT und die Klassen .intro-an und
   .intro-sperre am <html>, damit der Vorhang schon beim ersten Bildaufbau
   liegt und die Seite nicht kurz aufblitzt.

   Am Ende meldet diese Datei "introfertig" an document. Darauf warten die
   Animationen der Startseite in js/script.js, damit sie nicht hinter dem
   Vorhang ablaufen. Das Aussehen steht im Abschnitt "INTRO" von
   css/style.css. */
(() => {
  const wurzel = document.documentElement;
  if (!window.INTRO_LAEUFT) return;

  const intro = document.getElementById("intro");
  const punkt = document.getElementById("intro-punkt");
  const wort = document.getElementById("intro-wort");
  const weiter = document.getElementById("intro-weiter");
  const GROESSE = 40;   // Durchmesser des Punkts bei scale(1), siehe .intro-punkt
  let fertig = false;

  // Aufraeumen: Sperre weg, Bescheid sagen, Vorhang ausblenden. Wird auch
  // beim Ueberspringen und vom Sicherheitsnetz unten aufgerufen.
  const beenden = () => {
    if (fertig) return;
    fertig = true;
    wurzel.classList.remove("intro-sperre");
    window.INTRO_LAEUFT = false;
    document.dispatchEvent(new Event("introfertig"));

    const video = document.querySelector(".hero-video");
    if (video && video.play) video.play().catch(() => {});

    if (!intro) { wurzel.classList.remove("intro-an"); return; }
    intro.style.pointerEvents = "none";
    const weg = () => { intro.remove(); wurzel.classList.remove("intro-an"); };
    if (!intro.animate) { weg(); return; }
    intro.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: "forwards" })
      .finished.then(weg, weg);
  };

  // Der Vorhang darf die Seite unter keinen Umstaenden festhalten.
  setTimeout(beenden, 7000);

  if (!intro || !punkt || !wort || !punkt.animate) { beenden(); return; }
  weiter.addEventListener("click", beenden);

  const spielen = (el, bilder, einstellung) =>
    el.animate(bilder, { fill: "forwards", ...einstellung }).finished.catch(() => {});
  const warten = (ms) => new Promise((r) => setTimeout(r, ms));

  // Wohin schrumpft der Punkt am Ende? Auf den Satzpunkt im Slogan
  // ("vom Markt."). Das Textfeld dieses Zeichens reicht von der Ober- bis
  // zur Unterlaenge der Schrift; der Punkt selbst sitzt unten — seine
  // Mitte liegt rund 27 % der Feldhoehe ueber der Unterkante (in Poppins
  // nachgemessen). Der Intro-Punkt bleibt dabei bewusst etwas groesser
  // als das gesetzte Satzzeichen. Fehlt der Slogan, verschwindet er
  // einfach in der Mitte.
  const ziel = () => {
    const mitte = { x: innerWidth / 2, y: innerHeight / 2, r: 14 };
    const satz = document.querySelector(".hero-title .marke-punkt");
    if (!satz) return mitte;
    const r = satz.getBoundingClientRect();
    if (!r.width || !r.height) return mitte;
    return { x: r.left + r.width / 2, y: r.bottom - r.height * 0.271, r: r.height * 0.1 };
  };

  (async () => {
    const deckung = (Math.hypot(innerWidth, innerHeight) / GROESSE) * 1.08;

    // 1. Das Aufploppen laeuft schon: es steht als Keyframe-Bewegung im CSS
    //    und startet damit beim ersten Bildaufbau, nicht erst wenn diese
    //    Datei geladen ist. Hier wird nur abgewartet, bis es durch ist.
    const plopp = punkt.getAnimations ? punkt.getAnimations()[0] : null;
    if (plopp) await plopp.finished.catch(() => {});
    if (fertig) return;

    // 2. Zwei Schuebe, wie ein Herzschlag.
    await spielen(punkt, [{ transform: "scale(1)" }, { transform: "scale(2.4)" }, { transform: "scale(1.9)" }],
      { duration: 380, easing: "cubic-bezier(.3,1.3,.5,1)" });
    if (fertig) return;
    await spielen(punkt, [{ transform: "scale(1.9)" }, { transform: "scale(4.4)" }, { transform: "scale(3.7)" }],
      { duration: 380, easing: "cubic-bezier(.3,1.3,.5,1)" });
    if (fertig) return;

    // 3. Und dann fuellt er den ganzen Bildschirm.
    await spielen(punkt, [{ transform: "scale(3.7)" }, { transform: `scale(${deckung})` }],
      { duration: 620, easing: "cubic-bezier(.7,0,.2,1)" });
    if (fertig) return;

    // 4. Auf dem Gelb erscheint der Schriftzug.
    await spielen(wort, [{ opacity: 0, transform: "translateY(22px) scale(.96)" }, { opacity: 1, transform: "none" }],
      { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" });
    await warten(260);
    if (fertig) return;

    // 5. Der Punkt schrumpft auf den Satzpunkt im Slogan und gibt dabei
    //    die Seite darunter frei.
    intro.classList.add("ist-offen");
    spielen(wort, [{ opacity: 1 }, { opacity: 0 }], { duration: 200 });
    const z = ziel();
    const dx = z.x - innerWidth / 2;
    const dy = z.y - innerHeight / 2;
    const klein = (z.r * 2) / GROESSE;
    await spielen(punkt, [
      { transform: `translate(0px, 0px) scale(${deckung})` },
      { transform: `translate(${dx * 0.6}px, ${dy * 0.6}px) scale(${klein * 6})`, offset: 0.7 },
      { transform: `translate(${dx}px, ${dy}px) scale(${klein})` },
    ], { duration: 860, easing: "cubic-bezier(.65,0,.25,1)" });

    beenden();
  })();
})();
