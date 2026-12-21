// ---------- Weihnachtsschmuck am Logo ----------
// Muetze und Lichterkette liegen als SVG ueber dem Logobild — im Kopf und in
// der Fusszeile. Das SVG rechnet im Koordinatensystem von assets/img/logo.png
// (1400 x 640), sitzt also bei jeder Logogroesse richtig.
//
// Der Schmuck verschwindet am 7. Jaenner 2027 von selbst. Danach tut dieser
// Block nichts mehr; er kann dann samt dem Abschnitt "WEIHNACHTSSCHMUCK" in
// css/style.css geloescht werden.
(function () {
  const ENDE = new Date(2027, 0, 7);   // 7. Jaenner 2027, 0 Uhr
  if (new Date() >= ENDE) return;

  const DEKO = `<span class="logo-deko" aria-hidden="true"><svg viewBox="-80 -190 1560 840" fill="none">
<defs><filter id="wd-schein" x="-120%" y="-120%" width="340%" height="340%"><feGaussianBlur stdDeviation="26"/></filter>
<linearGradient id="wd-rot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2594d"/><stop offset="1" stop-color="#a62f28"/></linearGradient></defs>
<path class="wd-kabel" d="M268 -116L296 -96L325 -79L354 -63L382 -49L410 -38L439 -29L468 -21L496 -16L524 -13L553 -12L582 -13L610 -16L638 -21L667 -29L696 -38L724 -49L752 -63L781 -79L810 -96L838 -116L838 -116L870 -100L901 -85L933 -73L964 -63L996 -54L1028 -48L1059 -44L1091 -42L1122 -41L1154 -43L1186 -47L1217 -52L1249 -60L1280 -70L1312 -82L1344 -95L1375 -111L1407 -129L1438 -148L1470 -170" stroke="#fbe48b" stroke-opacity=".55" stroke-width="14" stroke-linecap="round"/>
<rect x="439" y="-23" width="26" height="22" rx="7" fill="#efe3bd" opacity=".8"/><rect x="564" y="-11" width="26" height="22" rx="7" fill="#efe3bd" opacity=".8"/><rect x="687" y="-38" width="26" height="22" rx="7" fill="#efe3bd" opacity=".8"/><rect x="937" y="-65" width="26" height="22" rx="7" fill="#efe3bd" opacity=".8"/><rect x="1129" y="-40" width="26" height="22" rx="7" fill="#efe3bd" opacity=".8"/><rect x="1317" y="-87" width="26" height="22" rx="7" fill="#efe3bd" opacity=".8"/>
<g class="wd-licht" style="--wd-t:0.0s"><circle cx="452" cy="37" r="58" fill="#fbe48b" opacity=".3" filter="url(#wd-schein)"/><path d="M429 17 a34 34 0 1 1 46 0 l-23 36 z" fill="#fbe48b"/><circle cx="444" cy="11" r="9" fill="#fffdf4" opacity=".75"/></g><g class="wd-licht" style="--wd-t:0.4s"><circle cx="577" cy="49" r="58" fill="#f0695c" opacity=".3" filter="url(#wd-schein)"/><path d="M554 29 a34 34 0 1 1 46 0 l-23 36 z" fill="#f0695c"/><circle cx="569" cy="23" r="9" fill="#fffdf4" opacity=".75"/></g><g class="wd-licht" style="--wd-t:0.8s"><circle cx="700" cy="22" r="58" fill="#fff3d2" opacity=".3" filter="url(#wd-schein)"/><path d="M677 2 a34 34 0 1 1 46 0 l-23 36 z" fill="#fff3d2"/><circle cx="692" cy="-4" r="9" fill="#fffdf4" opacity=".75"/></g><g class="wd-licht" style="--wd-t:1.3s"><circle cx="950" cy="-5" r="58" fill="#8ed49c" opacity=".3" filter="url(#wd-schein)"/><path d="M927 -25 a34 34 0 1 1 46 0 l-23 36 z" fill="#8ed49c"/><circle cx="942" cy="-31" r="9" fill="#fffdf4" opacity=".75"/></g><g class="wd-licht" style="--wd-t:1.7s"><circle cx="1142" cy="20" r="58" fill="#fbe48b" opacity=".3" filter="url(#wd-schein)"/><path d="M1119 -0 a34 34 0 1 1 46 0 l-23 36 z" fill="#fbe48b"/><circle cx="1134" cy="-6" r="9" fill="#fffdf4" opacity=".75"/></g><g class="wd-licht" style="--wd-t:2.1s"><circle cx="1330" cy="-27" r="58" fill="#f0695c" opacity=".3" filter="url(#wd-schein)"/><path d="M1307 -47 a34 34 0 1 1 46 0 l-23 36 z" fill="#f0695c"/><circle cx="1322" cy="-53" r="9" fill="#fffdf4" opacity=".75"/></g>
<g class="wd-muetze" transform="translate(138 160) rotate(-10) scale(.86)">
<path d="M-150 -44 C-152 -206 -36 -322 176 -300 C120 -230 54 -128 116 -44 Z" fill="url(#wd-rot)"/>
<path d="M-150 -44 C-152 -206 -36 -322 176 -300 C96 -286 -22 -210 -78 -108 C-104 -60 -120 -44 -150 -44 Z" fill="#ffffff" opacity=".13"/>
<rect x="-186" y="-52" width="372" height="104" rx="52" fill="#fdfbf4"/>
<rect x="-186" y="-52" width="372" height="48" rx="24" fill="#ffffff" opacity=".55"/>
<circle cx="196" cy="-302" r="60" fill="#fdfbf4"/>
<circle cx="180" cy="-318" r="26" fill="#ffffff" opacity=".6"/>
</g></svg></span>`;

  document.querySelectorAll("a.logo").forEach((logo, nr) => {
    if (!logo.querySelector(".logo-img") || logo.querySelector(".logo-deko")) return;
    logo.classList.add("ist-weihnachtlich");
    // Eigene Namen je Logo, damit Filter und Farbverlauf nicht doppelt heissen.
    logo.insertAdjacentHTML("beforeend", DEKO.replace(/wd-schein|wd-rot/g, (n) => n + "-" + nr));
  });
})();

// ---------- Warten, bis das Intro durch ist ----------
// Auf der Startseite liegt beim ersten Aufruf je Sitzung der Intro-Vorhang
// ueber der Seite (js/intro.js). Alles, was der Besucher sehen soll statt
// es zu verpassen, haengt sich hier ein und startet erst danach. Laeuft
// kein Intro — also auf allen anderen Seiten und bei jedem weiteren
// Aufruf —, geschieht es sofort.
const nachIntro = (was) => {
  if (!window.INTRO_LAEUFT) { was(); return; }
  document.addEventListener("introfertig", was, { once: true });
};

// ---------- Header scroll state ----------
const header = document.querySelector(".site-header");
const onScroll = () => {
  if (!header) return;
  header.classList.toggle("is-scrolled", window.scrollY > 40);
};
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// ---------- Mobile nav ----------
const navToggle = document.querySelector(".nav-toggle");
const mobileMenu = document.querySelector(".mobile-menu");

if (navToggle && mobileMenu) {
  // Die Hoehe regelt das CSS selbst (height:auto + max-height-Uebergang).
  // Kein Messen per JS noetig — dadurch bleibt unten nie Leerraum stehen,
  // auch nicht wenn die Web-Schrift nachlaedt oder eine Gruppe aufklappt.
  const setOpen = (isOpen) => {
    mobileMenu.classList.toggle("is-open", isOpen);
    document.body.classList.toggle("nav-open", isOpen);
    navToggle.classList.toggle("is-active", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
  };

  navToggle.setAttribute("aria-expanded", "false");
  navToggle.addEventListener("click", () => {
    setOpen(!mobileMenu.classList.contains("is-open"));
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("click", (e) => {
    if (!mobileMenu.classList.contains("is-open")) return;
    if (mobileMenu.contains(e.target) || navToggle.contains(e.target)) return;
    setOpen(false);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && mobileMenu.classList.contains("is-open")) setOpen(false);
  });
}

// ---------- Mobile nav collapsible group (Über Uns) ----------
document.querySelectorAll(".mobile-nav-group").forEach((group) => {
  const toggle = group.querySelector(".mobile-nav-toggle");
  const panel = group.querySelector(".mobile-nav-panel");
  if (!toggle || !panel) return;

  toggle.addEventListener("click", () => {
    const isOpen = group.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
    panel.style.maxHeight = isOpen ? panel.scrollHeight + "px" : null;
  });
});

// ---------- Scroll reveal ----------
// Die Objektkarten entstehen erst spaeter durch js/listings.js. Weil
// dieses Skript nun VOR listings.js laeuft (sonst haengt das Menue an der
// Justimmo-Schnittstelle), waeren sie beim ersten Durchgang noch nicht da
// — und ohne Beobachter blieben sie dauerhaft auf opacity: 0 stehen,
// also unsichtbar. Ein MutationObserver nimmt darum alles auf, was
// nachtraeglich hinzukommt.
nachIntro(() => {
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -60px 0px" }
    );

    // Steht ein Element beim Aufnehmen schon im Blickfeld — oder ist der
    // Besucher bereits daran vorbeigescrollt —, wird es sofort gezeigt.
    // Der Beobachter allein genuegt dafuer nicht: er meldet sich nur bei
    // einer Aenderung, und wer die Seite neu laedt und dabei die alte
    // Scrollstellung zurueckbekommt, saehe die Karten sonst nie.
    const zeigen = (el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > -window.innerHeight) {
        el.classList.add("in-view");
        io.unobserve(el);
      }
    };

    const aufnehmen = (wurzel) => {
      if (wurzel.nodeType !== 1) return;
      const alle = wurzel.hasAttribute("data-reveal")
        ? [wurzel, ...wurzel.querySelectorAll("[data-reveal]")]
        : [...wurzel.querySelectorAll("[data-reveal]")];
      alle.forEach((el) => { io.observe(el); zeigen(el); });
    };

    aufnehmen(document.body);
    new MutationObserver((eintraege) => {
      eintraege.forEach((e) => e.addedNodes.forEach(aufnehmen));
    }).observe(document.body, { childList: true, subtree: true });
  } else {
    document.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("in-view"));
  }
});

// ---------- Accordion ----------
document.querySelectorAll(".accordion-item").forEach((item) => {
  const head = item.querySelector(".accordion-head");
  const panel = item.querySelector(".accordion-panel");
  if (!head || !panel) return;

  head.addEventListener("click", () => {
    const isOpen = item.classList.contains("open");

    item.parentElement.querySelectorAll(".accordion-item.open").forEach((openItem) => {
      if (openItem !== item) {
        openItem.classList.remove("open");
        openItem.querySelector(".accordion-panel").style.maxHeight = null;
      }
    });

    item.classList.toggle("open", !isOpen);
    panel.style.maxHeight = !isOpen ? panel.scrollHeight + "px" : null;
  });
});

// ---------- Listing filters ----------
const filterButtons = document.querySelectorAll(".listing-filters button");
const listingCards = document.querySelectorAll("[data-listing-type]");

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const filter = btn.dataset.filter;

    listingCards.forEach((card) => {
      const show = filter === "all" || card.dataset.listingType === filter;
      card.style.display = show ? "" : "none";
    });
  });
});


// ---------- Track sliders (video + testimonials) ----------
function setupTrackSlider(track, gap) {
  const wrap = track.parentElement;
  if (!wrap) return;
  const prevBtns = [...wrap.querySelectorAll('[data-dir="-1"]')];
  const nextBtns = [...wrap.querySelectorAll('[data-dir="1"]')];
  const dots = [...wrap.querySelectorAll(".slider-dot")];

  const findSlide = () => {
    for (const el of track.querySelectorAll("*")) {
      if (getComputedStyle(el).scrollSnapAlign !== "none") return el;
    }
    return track.firstElementChild;
  };

  const slideAmount = () => {
    const slide = findSlide();
    return (slide ? slide.getBoundingClientRect().width : track.clientWidth) + gap;
  };

  const scrollByDir = (dir) => track.scrollBy({ left: dir * slideAmount(), behavior: "smooth" });
  const scrollToIndex = (index) => track.scrollTo({ left: index * slideAmount(), behavior: "smooth" });

  prevBtns.forEach((btn) => btn.addEventListener("click", () => scrollByDir(-1)));
  nextBtns.forEach((btn) => btn.addEventListener("click", () => scrollByDir(1)));

  dots.forEach((dot) => {
    dot.addEventListener("click", () => scrollToIndex(Number(dot.dataset.index)));
  });

  const updateArrows = () => {
    const maxScroll = track.scrollWidth - track.clientWidth - 4;
    const atStart = track.scrollLeft <= 4;
    const atEnd = track.scrollLeft >= maxScroll;
    prevBtns.forEach((btn) => { btn.disabled = atStart; });
    nextBtns.forEach((btn) => { btn.disabled = atEnd; });

    if (dots.length) {
      const activeIndex = Math.round(track.scrollLeft / slideAmount());
      dots.forEach((dot) => dot.classList.toggle("is-active", Number(dot.dataset.index) === activeIndex));
    }
  };
  track.addEventListener("scroll", updateArrows, { passive: true });
  window.addEventListener("resize", updateArrows);
  updateArrows();
}

document.querySelectorAll(".video-slider-track, .testimonial-slider-track, .team-slider-track, .reel-track").forEach((track) => setupTrackSlider(track, 28));


// ---------- Reels: automatisch abspielen, sobald die Sektion sichtbar wird ----------
(function () {
  const reels = [...document.querySelectorAll(".reel-card video")];
  if (!reels.length) return;

  // Browser erlauben automatisches Abspielen nur ohne Ton.
  reels.forEach((v) => {
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
  });

  const schalter = (v) => v.closest(".reel-card").querySelector(".reel-sound");
  const schalterStand = (v, an) => {
    const b = schalter(v);
    if (!b) return;
    b.classList.toggle("is-on", an);
    b.setAttribute("aria-label", an ? "Ton ausschalten" : "Ton einschalten");
  };
  const alleStumm = () => reels.forEach((v) => { v.muted = true; schalterStand(v, false); });

  // Bei reduzierter Bewegung nichts von selbst starten.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    reels.forEach((v) => v.setAttribute("controls", ""));
    return;
  }

  // Das erste Reel soll mit Ton anlaufen (data-ton-auto steht nur auf der
  // Startseite). Ton von selbst lassen Browser nur zu, wenn der Besucher die
  // Seite schon angefasst hat. Also: zuerst mit Ton versuchen; wird es
  // abgelehnt, laeuft das Reel stumm weiter und der Ton kommt beim ersten
  // Klick oder Tastendruck dazu — solange das Reel dann zu sehen ist und
  // niemand den Ton von Hand abgedreht hat.
  const tonVideo = document.querySelector(".reel-card[data-ton-auto] video");
  let tonVonHand = false;

  const imBild = (v) => {
    const r = v.getBoundingClientRect();
    const breite = window.innerWidth || document.documentElement.clientWidth;
    const hoehe = window.innerHeight || document.documentElement.clientHeight;
    return r.bottom > hoehe * 0.1 && r.top < hoehe * 0.9 && r.right > 0 && r.left < breite;
  };

  const tonProbieren = () => {
    if (!tonVideo || tonVonHand || !tonVideo.muted || !imBild(tonVideo)) return;
    alleStumm();
    tonVideo.muted = false;
    const laeuft = tonVideo.play();
    if (!laeuft) { schalterStand(tonVideo, true); return; }
    laeuft.then(() => schalterStand(tonVideo, true)).catch(() => {
      tonVideo.muted = true;
      schalterStand(tonVideo, false);
      tonVideo.play().catch(() => {});
    });
  };

  if (tonVideo) {
    ["pointerdown", "keydown", "touchend"].forEach((art) => {
      window.addEventListener(art, (e) => {
        // Der Ton-Schalter regelt den Ton selbst.
        if (e.target && e.target.closest && e.target.closest(".reel-sound")) return;
        setTimeout(tonProbieren, 0);
      }, true);
    });
  }

  if (!("IntersectionObserver" in window)) {
    reels.forEach((v) => v.play().catch(() => {}));
    tonProbieren();
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const v = entry.target;
        if (entry.isIntersecting) {
          v.play().catch(() => {}); // Scheitert z.B. im Energiesparmodus — kein Grund für einen Fehler.
          if (v === tonVideo) tonProbieren();
        } else {
          v.pause();
        }
      });
    },
    { threshold: 0.4 }
  );
  reels.forEach((v) => io.observe(v));

  // Ton-Schalter: immer nur ein Reel darf hörbar sein. Ab dem ersten Griff
  // zum Schalter entscheidet der Besucher, der Automatik-Ton haelt sich raus.
  document.querySelectorAll(".reel-sound").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".reel-card");
      const video = card && card.querySelector("video");
      if (!video) return;
      tonVonHand = true;
      const anschalten = video.muted;
      alleStumm();
      if (anschalten) {
        video.muted = false;
        schalterStand(video, true);
        video.play().catch(() => {});
      }
    });
  });
})();

// ---------- Generic modal ----------
function openModal(name) {
  const modal = document.querySelector(`[data-modal="${name}"]`);
  if (!modal) return;
  modal.hidden = false;
  document.body.classList.add("modal-open");
}
function closeModal(modal) {
  modal.hidden = true;
  document.body.classList.remove("modal-open");
}
document.querySelectorAll("[data-modal-open]").forEach((btn) => {
  btn.addEventListener("click", () => openModal(btn.dataset.modalOpen));
});
document.querySelectorAll("[data-modal]").forEach((modal) => {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal(modal);
  });
  modal.querySelectorAll("[data-modal-close]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(modal));
  });
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  document.querySelectorAll("[data-modal]:not([hidden])").forEach(closeModal);
});

// ---------- Forms (send via send-mail.php) ----------
document.querySelectorAll("form[data-contact-form]").forEach((form) => {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const status = form.querySelector(".form-status");
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    fetch("send-mail.php", { method: "POST", body: new FormData(form) })
      .then((res) => res.json().catch(() => ({ ok: false })))
      .then((data) => {
        if (!status) return;
        status.classList.remove("error", "success");
        if (data.ok) {
          status.textContent = "Danke! Deine Nachricht wurde erfolgreich gesendet — wir melden uns bei dir.";
          status.classList.add("show", "success");
          form.reset();
        } else {
          status.textContent = "Es gab ein Problem beim Senden. Bitte versuch es erneut oder ruf uns kurz an.";
          status.classList.add("show", "error");
        }
      })
      .catch(() => {
        if (!status) return;
        status.classList.remove("success");
        status.textContent = "Es gab ein Problem beim Senden. Bitte versuch es erneut oder ruf uns kurz an.";
        status.classList.add("show", "error");
      })
      .finally(() => {
        if (submitBtn) submitBtn.disabled = false;
      });
  });
});

// ---------- Link-Vorschau beim Hover (Partner) ----------
// Zeigt beim Überfahren eines Links eine Vorschaukarte, die der Maus leicht folgt.
(function () {
  const triggers = document.querySelectorAll("[data-peek-src]");
  if (!triggers.length) return;

  // Auf Touch-Geräten und bei reduzierter Bewegung: gar nicht erst aufbauen.
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!finePointer.matches || reducedMotion.matches) return;

  const peek = document.createElement("div");
  peek.className = "link-peek";
  peek.innerHTML =
    '<div class="link-peek-frame">' +
    '<img alt="" aria-hidden="true">' +
    "</div>" +
    '<span class="link-peek-label"></span>';
  document.body.appendChild(peek);

  const baseImg = peek.querySelector(".link-peek-frame > img");
  const label = peek.querySelector(".link-peek-label");

  let hideTimer = null;
  let targetX = 0, targetY = 0, currentX = 0, currentY = 0;
  let rafId = null;

  // Sanftes Nachziehen der Karte (Feder-Effekt ohne Bibliothek).
  function animate() {
    currentX += (targetX - currentX) * 0.16;
    currentY += (targetY - currentY) * 0.16;
    peek.style.left = currentX + "px";
    peek.style.top = currentY + "px";
    if (Math.abs(targetX - currentX) > 0.4 || Math.abs(targetY - currentY) > 0.4) {
      rafId = requestAnimationFrame(animate);
    } else {
      rafId = null;
    }
  }

  function position(e, instant) {
    const w = peek.offsetWidth || 232;
    const h = peek.offsetHeight || 175;
    // Über dem Cursor platzieren, am Viewport-Rand einklemmen.
    let x = e.clientX - w / 2;
    let y = e.clientY - h - 18;
    x = Math.max(10, Math.min(x, window.innerWidth - w - 10));
    if (y < 10) y = e.clientY + 24;
    targetX = x;
    targetY = y;
    if (instant) {
      currentX = x;
      currentY = y;
      peek.style.left = x + "px";
      peek.style.top = y + "px";
    } else if (!rafId) {
      rafId = requestAnimationFrame(animate);
    }
  }

  triggers.forEach((trigger) => {
    trigger.addEventListener("mouseenter", (e) => {
      clearTimeout(hideTimer);
      const src = trigger.dataset.peekSrc;
      const text = trigger.dataset.peekLabel || "";
      if (baseImg.getAttribute("src") !== src) {
        baseImg.src = src;
      }
      label.textContent = text;
      position(e, true);
      // Erst im nächsten Frame öffnen, damit die Startposition nicht mitanimiert wird.
      requestAnimationFrame(() => peek.classList.add("is-open"));
    });

    trigger.addEventListener("mousemove", (e) => {
      position(e, false);
    });

    trigger.addEventListener("mouseleave", () => {
      hideTimer = setTimeout(() => peek.classList.remove("is-open"), 90);
    });
  });
})();

/* ============================================================
   ZAHLEN — Scroll-Übergang zur Über-Uns-Section

   Der Abschnitt ist mehrere Bildschirmhöhen hoch; der Innenbereich
   klebt oben fest. Diese zusätzliche Höhe ist die Strecke, über die
   die Animation abläuft — je weiter man scrollt, desto weiter ist
   der Ablauf fortgeschritten (0 bis 1).

   Der Ablauf in zwei Phasen:
     0,00 – 0,22   Überschrift zoomt heran und blendet aus
     0,30 – 1,00   Hintergrund ist Gold, die Zahlen fliegen
                   nacheinander aus der Mitte heraus

   Gerechnet wird nur in requestAnimationFrame, damit das Scrollen
   flüssig bleibt.
   ============================================================ */
(function () {
  const abschnitt = document.querySelector("[data-zahlen]");
  if (!abschnitt) return;

  // Wer Bewegung reduziert haben möchte, bekommt die ruhige Fassung aus dem CSS.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const klebend = abschnitt.querySelector(".zahlen-sticky");
  const titel = abschnitt.querySelector(".zahlen-titel");
  const zahlen = [...abschnitt.querySelectorAll(".zahl")];

  // Die Zahlenphase belegt die Strecke von START bis zum Ende.
  // FENSTER ist, wie lange eine einzelne Zahl unterwegs ist; TAKT der
  // Abstand zwischen zwei Starts. Der Takt ergibt sich aus der Anzahl,
  // damit die letzte Zahl immer genau am Ende ausgeflogen ist —
  // egal, wie viele Zahlen im HTML stehen.
  const START = 0.3;
  const FENSTER = 0.24;
  const TAKT = zahlen.length > 1 ? (1 - START - FENSTER) / (zahlen.length - 1) : 0;

  // Blendet einen Wert innerhalb eines Fensters von 0 auf 1 auf.
  const anteil = (wert, von, bis) => {
    if (bis === von) return 0;
    return Math.min(1, Math.max(0, (wert - von) / (bis - von)));
  };

  // Weich beginnen und enden — wirkt weniger mechanisch als linear.
  const weich = (t) => t * t * (3 - 2 * t);

  let angefordert = false;

  function zeichnen() {
    angefordert = false;

    const oben = abschnitt.offsetTop;
    const strecke = abschnitt.offsetHeight - window.innerHeight;
    if (strecke <= 0) return;

    const p = Math.min(1, Math.max(0, (window.scrollY - oben) / strecke));

    // --- Phase 1: Überschrift zoomt heran und blendet aus ---
    const tp = weich(anteil(p, 0, 0.22));
    titel.style.setProperty("--titel-zoom", (1 + tp * 2.6).toFixed(3));
    titel.style.setProperty("--titel-deckkraft", (1 - anteil(p, 0.08, 0.2)).toFixed(3));

    // --- Phase 2: Hintergrund kippt auf Gold, Zahlen fliegen heraus ---
    // Der Wechsel muss VOR der ersten Zahl liegen — die Zahlen sind
    // schwarz und waeren auf schwarzem Grund unsichtbar.
    klebend.classList.toggle("ist-gold", p >= START - 0.04);

    zahlen.forEach((el, i) => {
      // Jede Zahl startet später als die vorige. Takt und Fensterbreite
      // sind so gewählt, dass die letzte Zahl genau am Ende der Strecke
      // ausgeflogen ist — unabhängig davon, wie viele Zahlen es sind.
      const start = START + i * TAKT;
      const q = weich(anteil(p, start, start + FENSTER));

      el.style.setProperty("--weg", q.toFixed(3));
      el.style.setProperty("--zoom", (0.35 + q * 1.55).toFixed(3));
      // Auf- und wieder abblenden, damit die Zahlen nicht am Rand kleben.
      const sichtbar = Math.min(anteil(q, 0, 0.22), 1 - anteil(q, 0.74, 1));
      el.style.setProperty("--deckkraft", sichtbar.toFixed(3));
    });
  }

  function anfordern() {
    if (angefordert) return;
    angefordert = true;
    requestAnimationFrame(zeichnen);
  }

  window.addEventListener("scroll", anfordern, { passive: true });
  window.addEventListener("resize", anfordern);
  zeichnen();
})();

// ---------- Zahlenband: einmaliges Hochzaehlen ----------
// Die Endwerte stehen im HTML. Nur wenn das Band ins Bild kommt, wird
// kurz von 0 hochgezaehlt — ohne JS oder bei reduzierter Bewegung
// bleibt schlicht der Endwert stehen.
(function () {
  const band = document.querySelector("[data-zahlenband]");
  if (!band) return;

  const felder = [...band.querySelectorAll("strong[data-ziel]")];
  if (!felder.length) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const schreiben = (el, wert) => {
    const nk = Number(el.dataset.nachkomma || 0);
    const zahl = wert.toLocaleString("de-AT", {
      minimumFractionDigits: nk,
      maximumFractionDigits: nk,
    });
    el.textContent = `${el.dataset.praefix || ""}${zahl}${el.dataset.suffix || ""}`;
  };

  function hochzaehlen() {
    const dauer = 1400;
    const start = performance.now();
    function schritt(jetzt) {
      const t = Math.min(1, (jetzt - start) / dauer);
      const e = 1 - Math.pow(1 - t, 3);   // weich auslaufend
      felder.forEach((el) => schreiben(el, Number(el.dataset.ziel) * e));
      if (t < 1) requestAnimationFrame(schritt);
    }
    requestAnimationFrame(schritt);
  }

  const beobachter = new IntersectionObserver((eintraege) => {
    if (!eintraege.some((e) => e.isIntersecting)) return;
    beobachter.disconnect();
    hochzaehlen();
  }, { threshold: 0.4 });
  beobachter.observe(band);
})();

// ---------- Wandernder Lichtimpuls auf einzelnen Woertern ----------
// Einmal pro Seitenaufruf, sobald das Wort im Bild ist. Fuer den
// Verlauf von links nach rechts wird das Wort in Buchstaben zerlegt
// und jeder bekommt denselben Puls mit ein wenig Versatz.
// Ohne JavaScript bleibt das Wort unveraendert stehen.
nachIntro(function () {
  const VERSATZ = 0.075;   // Sekunden je Buchstabe

  document.querySelectorAll("[data-leuchtwort]").forEach((wort) => {
    const span = wort.querySelector("span");
    if (!span) return;

    const text = span.textContent;
    span.textContent = "";
    [...text].forEach((zeichen, i) => {
      const b = document.createElement("i");
      b.className = "buchstabe";
      b.textContent = zeichen;
      b.style.setProperty("--versatz", (i * VERSATZ).toFixed(3) + "s");
      span.appendChild(b);
    });

    const beobachter = new IntersectionObserver((eintraege) => {
      if (!eintraege.some((e) => e.isIntersecting)) return;
      beobachter.disconnect();
      wort.classList.add("ist-markiert");
    }, { threshold: 0.6 });

    beobachter.observe(wort);
  });
});


// ---------- Diagramme auf den Ortsseiten ----------
// Gezeichnet wird aus der Tabelle daneben, nicht aus einer eigenen
// Datenliste: so stehen die Zahlen genau einmal im Dokument, sind
// ohne JavaScript lesbar und fuer Suchmaschinen auswertbar.
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const el = (name, attr) => {
    const k = document.createElementNS(NS, name);
    for (const [a, v] of Object.entries(attr)) k.setAttribute(a, v);
    return k;
  };
  const zahl = (t) => Number(String(t).replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", "."));

  function tabelleLesen(figur) {
    const zeilen = [...figur.querySelectorAll("tbody tr")];
    return zeilen.map((tr) => ({
      name: tr.querySelector("th").textContent.trim(),
      werte: [...tr.querySelectorAll("td")].map((td) => zahl(td.textContent)),
    }));
  }

  // ---- Liniendiagramm: ein Wert je Zeile ----
  document.querySelectorAll("[data-linienchart]").forEach((flaeche) => {
    const daten = tabelleLesen(flaeche.closest("figure"));
    if (daten.length < 2) return;
    const farbe = flaeche.dataset.farbe || "#fce48c";
    const einheit = flaeche.dataset.einheit || "";

    const B = 600, H = 260, links = 54, rechts = 12, oben = 18, unten = 32;
    const werte = daten.map((d) => d.werte[0]);
    const max = Math.max(...werte), min = Math.min(...werte);
    // Achse bei null beginnen zu lassen wuerde die Aenderung platt
    // druecken; stattdessen etwas Luft unter dem kleinsten Wert.
    const untenWert = min - (max - min) * 0.18;
    const x = (i) => links + (i * (B - links - rechts)) / (daten.length - 1);
    const y = (v) => oben + (1 - (v - untenWert) / (max - untenWert)) * (H - oben - unten);

    const svg = el("svg", { viewBox: `0 0 ${B} ${H}`, role: "img",
      "aria-label": flaeche.closest("figure").querySelector("figcaption p").textContent });

    [0, 0.5, 1].forEach((t) => {
      const wert = untenWert + t * (max - untenWert);
      svg.appendChild(el("line", { x1: links, x2: B - rechts, y1: y(wert), y2: y(wert),
        stroke: "rgba(255,255,255,0.1)", "stroke-width": 1 }));
      const b = el("text", { x: links - 10, y: y(wert) + 4, "text-anchor": "end",
        fill: "rgba(255,255,255,0.45)", "font-size": 11 });
      b.textContent = Math.round(wert).toLocaleString("de-AT") + " " + einheit;
      svg.appendChild(b);
    });

    const punkte = werte.map((v, i) => `${x(i)},${y(v)}`).join(" ");
    svg.appendChild(el("polygon", { points: `${links},${y(untenWert)} ${punkte} ${B - rechts},${y(untenWert)}`,
      fill: farbe, "fill-opacity": 0.1 }));
    const linie = el("polyline", { points: punkte, fill: "none", stroke: farbe,
      "stroke-width": 2.5, "stroke-linejoin": "round", "stroke-linecap": "round" });
    svg.appendChild(linie);

    werte.forEach((v, i) => {
      svg.appendChild(el("circle", { cx: x(i), cy: y(v), r: 3, fill: farbe }));
      // Nicht jedes Jahr beschriften, sonst ueberlappen die Zahlen.
      if (i === 0 || i === werte.length - 1 || i % 3 === 0) {
        const b = el("text", { x: x(i), y: H - 10, "text-anchor": "middle",
          fill: "rgba(255,255,255,0.45)", "font-size": 11 });
        b.textContent = daten[i].name;
        svg.appendChild(b);
      }
    });

    flaeche.appendChild(svg);

    // Die Linie zeichnet sich beim Sichtbarwerden einmal auf.
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const laenge = linie.getTotalLength();
      linie.style.strokeDasharray = laenge;
      linie.style.strokeDashoffset = laenge;
      new IntersectionObserver((e, o) => {
        if (!e.some((x) => x.isIntersecting)) return;
        o.disconnect();
        linie.style.transition = "stroke-dashoffset 1.4s cubic-bezier(0.4,0,0.2,1)";
        linie.style.strokeDashoffset = 0;
      }, { threshold: 0.3 }).observe(flaeche);
    }
  });

  // ---- Spannendiagramm: von-bis je Zeile ----
  document.querySelectorAll("[data-spannenchart]").forEach((flaeche) => {
    const daten = tabelleLesen(flaeche.closest("figure"));
    if (!daten.length) return;
    const farbe = flaeche.dataset.farbe || "#fce48c";
    const einheit = flaeche.dataset.einheit || "";

    // Links Platz fuer den laengsten Gemeindenamen, rechts eine feste
    // Spalte fuer die Preisangabe — sonst wird beides abgeschnitten,
    // sobald ein Balken bis ans Ende reicht.
    const B = 600, links = 190, rechts = 86, hoeheZeile = 46, oben = 10;
    const H = oben + daten.length * hoeheZeile + 24;
    const max = Math.max(...daten.map((d) => d.werte[1]));
    const x = (v) => links + (v / max) * (B - links - rechts);

    const svg = el("svg", { viewBox: `0 0 ${B} ${H}`, role: "img",
      "aria-label": flaeche.closest("figure").querySelector("figcaption p").textContent });

    daten.forEach((d, i) => {
      const yy = oben + i * hoeheZeile + hoeheZeile / 2;
      const b = el("text", { x: links - 12, y: yy + 4, "text-anchor": "end",
        fill: "rgba(255,255,255,0.72)", "font-size": 12.5 });
      b.textContent = d.name;
      svg.appendChild(b);

      svg.appendChild(el("line", { x1: links, x2: B - rechts, y1: yy, y2: yy,
        stroke: "rgba(255,255,255,0.08)", "stroke-width": 1 }));
      svg.appendChild(el("line", { x1: x(d.werte[0]), x2: x(d.werte[1]), y1: yy, y2: yy,
        stroke: farbe, "stroke-width": 7, "stroke-linecap": "round", opacity: 0.85 }));

      const t = el("text", { x: B - rechts + 10, y: yy + 4, fill: "rgba(255,255,255,0.5)", "font-size": 11 });
      t.textContent = `${d.werte[0]}–${d.werte[1]} ${einheit}`;
      svg.appendChild(t);
    });

    flaeche.appendChild(svg);
  });
})();

// ---------- Verkaufte Objekte: zwei Reihen, Rest auf Knopfdruck ----------
// Wie viele Karten in zwei Reihen passen, haengt von der Fensterbreite
// ab — das entscheidet das CSS. Hier wird nur geprueft, ob ueberhaupt
// etwas verborgen ist, und der Knopf entsprechend ein- oder ausgeblendet.
(function () {
  document.querySelectorAll(".verkauft-raster").forEach((raster) => {
    const bereich = raster.parentElement;
    const huelle = bereich.querySelector("[data-verkauft-mehr]");
    if (!huelle) return;
    const knopf = huelle.querySelector("button");

    raster.classList.add("ist-gekuerzt");

    const pruefen = () => {
      if (!raster.classList.contains("ist-gekuerzt")) return;
      const verborgen = [...raster.children].some((k) => k.offsetParent === null);
      huelle.hidden = !verborgen;
    };

    knopf.addEventListener("click", () => {
      raster.classList.remove("ist-gekuerzt");
      huelle.hidden = true;
    });

    pruefen();
    // Beim Drehen des Telefons aendert sich die Spaltenzahl.
    window.addEventListener("resize", pruefen, { passive: true });
  });
})();

// ---------- Sechs Schritte: stapeln nur, wenn die Karte hineinpasst ----------
// Eine klebende Karte scrollt nicht mit. Ist sie hoeher als das
// Fenster, bleibt ihr unteres Ende — und damit das Bild — dauerhaft
// unerreichbar. Statt das per Bildschirmbreite zu raten, wird hier
// gemessen und der Stapel notfalls aufgeloest.
(function () {
  const stapel = document.querySelector(".steps-bild");
  if (!stapel) return;

  const karten = [...stapel.querySelectorAll(".step-row")];
  if (!karten.length) return;

  function pruefen() {
    // Zum Messen immer erst den Normalzustand herstellen.
    stapel.classList.remove("kein-stapel");
    const hoechste = Math.max(...karten.map((k) => k.offsetHeight));
    const abstand = Math.max(...karten.map((k) => parseFloat(getComputedStyle(k).top) || 0));
    // Etwas Luft lassen, damit die Karte nicht buendig am Rand klebt.
    if (hoechste + abstand + 10 > window.innerHeight) {
      stapel.classList.add("kein-stapel");
    }
  }

  pruefen();
  let warten;
  window.addEventListener("resize", () => {
    clearTimeout(warten);
    warten = setTimeout(pruefen, 150);
  }, { passive: true });
})();

// ---------- Hintergrundvideos: erst Standbild, Video nach dem Laden ----------
// Die Filme im Aufmacher (Startseite, Ortsseiten) luden frueher sofort ganz
// mit und standen dem Aufbau der Seite im Weg. Jetzt steht zuerst das
// Standbild; das Video startet, sobald die Seite fertig ist.
//
// Zwei Dinge machen das am Handy schwierig:
//
// 1. Safari und Chrome lassen das Abspielen ohne Zutun nur unter Bedingungen
//    zu, im Energiesparmodus gar nicht. Deshalb wird es mehrfach versucht,
//    und wenn es nicht klappt, blenden wir das Video aus — darunter liegt
//    ueberall dasselbe Standbild. Sonst legt der Browser seine eigene
//    Abspieltaste darueber.
// 2. Ein Handy kann meist nur einen Film fluessig dekodieren. Laufen zwei
//    gleichzeitig, bleibt einer stehen. Deshalb laeuft immer nur das
//    oberste Video, das gerade im Bild ist; alle anderen stehen still.
//
// Bei Datensparmodus, sehr langsamer Verbindung oder reduzierter Bewegung
// wird nichts geladen.
(function () {
  const videos = [...document.querySelectorAll("video[data-hintergrund-video]")];
  if (!videos.length) return;

  // Ein ruhendes Video wird ausgeblendet, das Standbild bleibt stehen.
  const standbild = (v, ruht) => v.classList.toggle("kein-autostart", ruht);

  // Von Anfang an ausgeblendet: Sichtbar wird ein Video erst, wenn es
  // wirklich laeuft. Sonst zeigt der Browser in der Zwischenzeit seine
  // eigene Abspieltaste auf dem Standbild.
  videos.forEach((v) => standbild(v, true));

  const netz = navigator.connection;
  const sparen = !!(netz && (netz.saveData || /(^|-)2g$/.test(netz.effectiveType || "")));
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || sparen) {
    videos.forEach((v) => { try { v.pause(); } catch (e) {} standbild(v, true); });
    return;
  }

  // Ist das Video im Bild? Wird bei jeder Pruefung frisch gemessen, damit
  // nichts stehen bleibt, falls ein Browser den Beobachter verschluckt.
  const imBild = (v) => {
    const r = v.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    const fenster = window.innerHeight || document.documentElement.clientHeight;
    const drin = Math.min(r.bottom, fenster) - Math.max(r.top, 0);
    return drin > Math.min(r.height, fenster) * 0.15;
  };

  const anhalten = (v) => {
    if (!v.paused) { try { v.pause(); } catch (e) {} }
    standbild(v, true);
  };

  const anstossen = (v) => {
    if (!v.isConnected) return;
    v.muted = true;                 // ohne Ton — sonst verweigert jeder Browser
    v.setAttribute("muted", "");
    if (v.preload !== "auto") v.preload = "auto";
    if (!v.paused && !v.ended) return;
    const versuch = v.play();
    if (versuch && versuch.catch) versuch.catch(() => standbild(v, true));
  };

  // Weit weg heisst: mehr als einen halben Bildschirm ueber oder unter dem
  // Fenster. Nur dann halten wir ein Video an, ohne dass ein anderes dran ist.
  const weitWeg = (v) => {
    const r = v.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    const fenster = window.innerHeight || document.documentElement.clientHeight;
    return r.bottom < -fenster * 0.5 || r.top > fenster * 1.5;
  };

  // Genau ein Film laeuft: der erste, der gerade im Bild ist. Laesst sich
  // gerade keiner messen — etwa weil der Seitenaufbau noch laeuft —, halten
  // wir nichts an. Sonst wuerde ein gerade gestartetes Video wieder stehen,
  // und manche Browser lassen es danach nicht mehr von allein anlaufen.
  const nachziehen = () => {
    videos.forEach((v) => { if (weitWeg(v)) anhalten(v); });
    const dran = videos.find(imBild);
    if (!dran) return;
    videos.forEach((v) => { if (v !== dran) anhalten(v); });
    anstossen(dran);
  };

  videos.forEach((v) => {
    v.addEventListener("playing", () => standbild(v, false));
    v.addEventListener("pause", () => standbild(v, true));
  });

  if ("IntersectionObserver" in window) {
    const beobachter = new IntersectionObserver(() => nachziehen(), { threshold: [0, 0.15, 0.5] });
    videos.forEach((v) => beobachter.observe(v));
  }

  // Beim Scrollen hoechstens einmal pro Bild nachsehen.
  let geplant = false;
  window.addEventListener("scroll", () => {
    if (geplant) return;
    geplant = true;
    requestAnimationFrame(() => { geplant = false; nachziehen(); });
  }, { passive: true });

  const spaeter = () => ("requestIdleCallback" in window
    ? window.requestIdleCallback(nachziehen, { timeout: 2000 })
    : setTimeout(nachziehen, 300));

  if (document.readyState === "complete") spaeter();
  else window.addEventListener("load", spaeter, { once: true });

  // Die erste Beruehrung zaehlt als Zutun des Besuchers — danach erlaubt
  // auch Safari das Abspielen.
  ["pointerdown", "touchstart", "keydown"].forEach((art) =>
    window.addEventListener(art, nachziehen, { once: true, passive: true }));

  // Kommt jemand aus einem anderen Tab zurueck, steht das Video sonst still.
  document.addEventListener("visibilitychange", () => { if (!document.hidden) nachziehen(); });

  // Waechter: Ein haengendes Video meldet sich nicht als pausiert, es bleibt
  // einfach stehen. Deshalb wird alle anderthalb Sekunden geprueft, ob die
  // Laufzeit wirklich weiterlaeuft.
  const stand = new WeakMap();
  setInterval(() => {
    if (document.hidden) return;
    videos.forEach((v) => {
      const laeuft = !v.paused && !v.ended;
      const vorher = stand.get(v);
      stand.set(v, v.currentTime);
      const haengt = laeuft && vorher !== undefined && Math.abs(v.currentTime - vorher) < 0.01;
      standbild(v, !laeuft || haengt);
    });
    nachziehen();   // faengt jeden Fall ab, den die Beobachter verpasst haben
  }, 1500);
})();

// ---------- Kundenvideos: erst Standbild, dann Steuerleiste ----------
// Mit dem Attribut "controls" zeigt der Browser im Standbild dauerhaft
// eine dunkle Leiste ueber dem unteren Bildrand. Deshalb startet das
// Video ohne, und die Leiste kommt erst beim Abspielen dazu.
document.querySelectorAll(".video-abspielen").forEach((knopf) => {
  const video = knopf.parentElement.querySelector("video");
  if (!video) return;

  knopf.addEventListener("click", () => {
    video.controls = true;
    knopf.hidden = true;
    video.play();
  });

  // Wird anderswo pausiert und zurueckgespult, darf der Knopf zurueck.
  video.addEventListener("ended", () => {
    video.controls = false;
    video.currentTime = 0;
    knopf.hidden = false;
  });
});

// Kurz bevor ein Kundenvideo ins Bild kommt, schon den Dateikopf holen
// (wenige hundert KB). Beim Klick muss dann nicht erst gewartet werden,
// bis der Browser weiss, wie lang das Video ist und wo es beginnt.
if ("IntersectionObserver" in window) {
  const vorladen = new IntersectionObserver((eintraege) => {
    eintraege.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      vorladen.unobserve(target);
      if (target.preload !== "none" || !target.paused) return;
      target.preload = "metadata";
      target.load();
    });
  }, { rootMargin: "400px 0px" });
  document.querySelectorAll('.video-feature-player video[preload="none"]').forEach((v) => vorladen.observe(v));
}

/* ============================================================
   Einwilligung für externe Inhalte

   Die Seite selbst setzt keine Cookies. Erlaubnispflichtig sind nur
   Inhalte fremder Anbieter, die beim Laden die Adresse des Besuchers
   übertragen: die Kartenausschnitte der Standorte (Google), die
   Umgebungskarte auf den Objektseiten (OpenFreeMap) und Videos.

   Solche Einbettungen stehen im Quelltext mit data-extern-src statt
   src. Erst nach der Zustimmung wird daraus ein echtes src.

   Andere Skripte fragen über window.putzExtern.erlaubt() nach und
   horchen auf das Ereignis "putz-extern", wenn sich die Antwort
   ändert.
   ============================================================ */
(function () {
  const SCHLUESSEL = "putz-externe-inhalte";

  const lesen = () => {
    try { return localStorage.getItem(SCHLUESSEL); } catch (e) { return null; }
  };
  const schreiben = (wert) => {
    try { localStorage.setItem(SCHLUESSEL, wert); } catch (e) { /* private Fenster */ }
  };

  const erlaubt = () => lesen() === "ja";

  // Aus data-extern-src wird src — für alles, was noch wartet.
  function einbettungenLaden(wurzel) {
    (wurzel || document).querySelectorAll("[data-extern-src]").forEach((el) => {
      el.src = el.dataset.externSrc;
      el.removeAttribute("data-extern-src");
      const platz = el.parentElement && el.parentElement.querySelector(".extern-platzhalter");
      if (platz) platz.remove();
      el.hidden = false;
    });
  }

  function setzen(wert) {
    schreiben(wert);
    if (wert === "ja") einbettungenLaden();
    document.dispatchEvent(new CustomEvent("putz-extern", { detail: { erlaubt: wert === "ja" } }));
  }

  window.putzExtern = {
    erlaubt,
    setzen,
    laden: einbettungenLaden,
    fragen: () => bannerZeigen(true),
    // Fuer Inhalte, die erst spaeter entstehen — etwa das Video auf der
    // Objektseite: entweder gleich laden oder einen Platzhalter davor.
    pruefen: (wurzel) => (erlaubt() ? einbettungenLaden(wurzel) : platzhalterSetzen(wurzel)),
  };

  let banner = null;

  function bannerZeigen(erneut) {
    if (banner) { banner.hidden = false; return; }
    banner = document.createElement("div");
    banner.className = "einwilligung";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-label", "Externe Inhalte");
    banner.innerHTML =
      '<h2>Wir verwenden Cookies</h2>' +
      '<p>Wir verwenden Cookies und ähnliche Technologien, um Karten und Videos ' +
      'anzuzeigen und deine Auswahl zu speichern. ' +
      '<a href="datenschutz#externe-inhalte">Mehr erfahren</a></p>' +
      '<div class="einwilligung-knoepfe">' +
      '<button type="button" class="btn btn-outline" data-extern-ja>Alle akzeptieren</button>' +
      '<button type="button" class="btn btn-outline" data-extern-nein>Nur Notwendiges</button>' +
      '</div>';
    document.body.appendChild(banner);

    banner.querySelector("[data-extern-ja]").addEventListener("click", () => {
      setzen("ja"); banner.remove(); banner = null;
    });
    banner.querySelector("[data-extern-nein]").addEventListener("click", () => {
      setzen("nein"); banner.remove(); banner = null;
    });
  }

  // Für jede wartende Einbettung einen Platzhalter mit eigenem Knopf:
  // Wer allgemein abgelehnt hat, soll eine einzelne Karte trotzdem
  // bewusst öffnen können.
  function platzhalterSetzen(wurzel) {
    (wurzel || document).querySelectorAll("[data-extern-src]").forEach((el) => {
      if (el.parentElement.querySelector(".extern-platzhalter")) return;
      // Hoehe vor dem Ausblenden messen: der Platzhalter soll genau so viel
      // Platz einnehmen wie spaeter die Karte. Sonst springt beim Zustimmen
      // die ganze Seite nach unten — das wirkt wie ein Neuladen.
      const hoehe = el.offsetHeight;
      el.hidden = true;
      const p = document.createElement("div");
      p.className = "extern-platzhalter";
      if (hoehe) p.style.height = hoehe + "px";
      p.innerHTML =
        '<span>' + (el.dataset.externName || "Externer Inhalt") +
        ' — wird erst auf Klick von einem anderen Anbieter geladen.</span>' +
        '<button type="button" class="btn btn-outline">Jetzt laden</button>';
      p.querySelector("button").addEventListener("click", () => {
        el.src = el.dataset.externSrc;
        el.removeAttribute("data-extern-src");
        el.hidden = false;
        p.remove();
      });
      el.parentElement.insertBefore(p, el);
    });
  }

  if (erlaubt()) {
    einbettungenLaden();
  } else {
    platzhalterSetzen();
    if (lesen() === null) bannerZeigen(false);
  }

  // Fußzeilen-Link zum Ändern der Entscheidung
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-einwilligung-aendern]");
    if (!a) return;
    e.preventDefault();
    bannerZeigen(true);
  });
})();

/* ============================================================
   Bewertungs-Assistent auf den Ortsseiten

   Ein einziges Formular in vier Schritten: Art der Immobilie,
   Eckdaten, Lage, Kontakt. Abgeschickt wird es wie jedes andere
   Formular ueber send-mail.php (data-contact-form weiter oben).
   Felder, die zur gewaehlten Art nicht passen — etwa die Grundflaeche
   bei einer Wohnung —, werden deaktiviert und damit weder geprueft
   noch mitgeschickt. Ohne Skript stehen alle Schritte untereinander.
   ============================================================ */
(function () {
  document.querySelectorAll("form[data-assistent]").forEach((form) => {
    const schritte = [...form.querySelectorAll("[data-schritt]")];
    if (!schritte.length) return;
    const anzeige = form.querySelector("[data-schritt-anzeige]");
    const balken = form.querySelector("[data-schritt-balken]");
    let aktuell = 0;
    form.classList.add("ist-aktiv");

    function zeigen(i, vomNutzer) {
      aktuell = Math.max(0, Math.min(i, schritte.length - 1));
      schritte.forEach((s, k) => { s.hidden = k !== aktuell; });
      if (anzeige) anzeige.textContent = "Schritt " + (aktuell + 1) + " von " + schritte.length;
      if (balken) balken.style.width = ((aktuell + 1) / schritte.length) * 100 + "%";
      if (!vomNutzer) return;
      // Beim Weiterblaettern oben am Formular bleiben und den Fokus mitnehmen.
      const oben = form.getBoundingClientRect().top;
      if (oben < 80) window.scrollBy({ top: oben - 100, behavior: "smooth" });
      const ziel = schritte[aktuell].querySelector("input:not([disabled]):not([type=radio]), legend");
      if (ziel) { if (ziel.tagName === "LEGEND") ziel.setAttribute("tabindex", "-1"); ziel.focus({ preventScroll: true }); }
    }

    function artAnpassen(art) {
      form.querySelectorAll("[data-nur-fuer]").forEach((feld) => {
        const passt = feld.dataset.nurFuer.split(" ").includes(art);
        feld.hidden = !passt;
        feld.querySelectorAll("input, select").forEach((el) => { el.disabled = !passt; });
      });
    }

    function gueltig(i) {
      for (const el of schritte[i].querySelectorAll("input, select, textarea")) {
        if (el.disabled) continue;
        if (!el.checkValidity()) { el.reportValidity(); return false; }
      }
      return true;
    }

    form.querySelectorAll("input[data-art-wahl]").forEach((radio) => {
      radio.addEventListener("change", () => artAnpassen(radio.value));
      // Klick oder Tippen waehlt und blaettert weiter; Pfeiltasten waehlen nur.
      radio.addEventListener("click", () => { artAnpassen(radio.value); zeigen(1, true); });
    });
    form.querySelectorAll("[data-weiter]").forEach((b) =>
      b.addEventListener("click", () => { if (gueltig(aktuell)) zeigen(aktuell + 1, true); }));
    form.querySelectorAll("[data-zurueck]").forEach((b) =>
      b.addEventListener("click", () => zeigen(aktuell - 1, true)));
    // Nach erfolgreichem Absenden setzt der Formularversand zurueck — dann
    // wieder bei Schritt 1 beginnen, die Erfolgsmeldung bleibt stehen.
    form.addEventListener("reset", () => setTimeout(() => {
      form.querySelectorAll("[data-nur-fuer]").forEach((f) => { f.hidden = false; f.querySelectorAll("input").forEach((el) => { el.disabled = false; }); });
      zeigen(0, false);
    }, 0));

    zeigen(0, false);
  });
})();

// ---------- Eigentuemerfragen im Makler-Abschnitt ----------
// Eine Frage nach der anderen, alle 5 Sekunden. Beim Ueberfahren haelt der
// Wechsel an; ist das Fenster im Hintergrund, laeuft er nicht weiter. Bei
// reduzierter Bewegung stehen alle Fragen ruhig untereinander.
(function () {
  document.querySelectorAll("[data-fragen-karussell]").forEach((box) => {
    const fragen = [...box.querySelectorAll("li")];
    if (fragen.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    box.classList.add("laeuft");
    let i = 0, angehalten = false;
    fragen.forEach((f, k) => f.classList.toggle("ist-aktiv", k === 0));
    box.addEventListener("mouseenter", () => { angehalten = true; });
    box.addEventListener("mouseleave", () => { angehalten = false; });
    setInterval(() => {
      if (angehalten || document.hidden) return;
      fragen[i].classList.remove("ist-aktiv");
      i = (i + 1) % fragen.length;
      fragen[i].classList.add("ist-aktiv");
    }, 5000);
  });
})();
