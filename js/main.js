/* ============================================================
   ARROW SHOT — main.js
   ============================================================ */
(function(){
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isTouch = window.matchMedia("(hover:none), (pointer:coarse)").matches;

  gsap.registerPlugin(ScrollTrigger);

  /* ---------------------------------------------------------
     WhatsApp links — single source of truth
  --------------------------------------------------------- */
  var WHATSAPP_NUMBER = "5561998615779";
  var WHATSAPP_MSG = "Olá, quero fazer o diagnóstico da minha empresa.";
  var waHref = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(WHATSAPP_MSG);
  document.querySelectorAll(".whatsapp-link").forEach(function(el){ el.setAttribute("href", waHref); });

  // fade the side rails in after load so they don't compete with the intro
  var socialRail = document.querySelector(".social-rail");
  var sectionRail = document.querySelector(".section-rail");
  if (!reduceMotion){
    if (socialRail) gsap.set(socialRail, { opacity: 0 });
    if (sectionRail) gsap.set(sectionRail, { opacity: 0 });
  }

  /* ---------------------------------------------------------
     Smooth scroll (Lenis) wired into ScrollTrigger
  --------------------------------------------------------- */
  var lenis = null;
  if (!reduceMotion && window.Lenis) {
    lenis = new Lenis({ lerp: 0.16, smoothWheel: true, wheelMultiplier: 1.1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function(time){ lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------------------------------------------------------
     Magnetic buttons
  --------------------------------------------------------- */
  if (!isTouch && !reduceMotion) {
    document.querySelectorAll(".btn").forEach(function(btn){
      var moveX = gsap.quickTo(btn, "x", { duration: .4, ease: "power3.out" });
      var moveY = gsap.quickTo(btn, "y", { duration: .4, ease: "power3.out" });
      btn.addEventListener("mousemove", function(e){
        var r = btn.getBoundingClientRect();
        var relX = e.clientX - (r.left + r.width / 2);
        var relY = e.clientY - (r.top + r.height / 2);
        moveX(relX * .28); moveY(relY * .5);
      });
      btn.addEventListener("mouseleave", function(){ moveX(0); moveY(0); });
    });
  }

  /* ---------------------------------------------------------
     Tilt / spotlight cards
  --------------------------------------------------------- */
  if (!isTouch && !reduceMotion) {
    document.querySelectorAll(".diff-card, .servico-card, .yt-card").forEach(function(card){
      card.addEventListener("mousemove", function(e){
        var r = card.getBoundingClientRect();
        var px = ((e.clientX - r.left) / r.width) * 100;
        var py = ((e.clientY - r.top) / r.height) * 100;
        card.style.setProperty("--mx", px + "%");
        card.style.setProperty("--my", py + "%");
        var rx = ((py - 50) / 50) * -4;
        var ry = ((px - 50) / 50) * 4;
        card.style.transform = "perspective(700px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) translateY(-4px)";
      });
      card.addEventListener("mouseleave", function(){ card.style.transform = ""; });
    });
  }

  /* ---------------------------------------------------------
     Hero spotlight follows cursor
  --------------------------------------------------------- */
  var heroSpotlight = document.getElementById("hero-spotlight");
  var heroTargetWrap = document.getElementById("hero-target-wrap");
  var heroEl = document.querySelector(".hero");
  if (heroEl && !isTouch && !reduceMotion) {
    var targetX = gsap.quickTo(heroTargetWrap, "x", { duration: .6, ease: "power3.out" });
    var targetY = gsap.quickTo(heroTargetWrap, "y", { duration: .6, ease: "power3.out" });
    // cache the rect instead of reading it on every mousemove (a forced
    // layout read on every event was a real jank source) — only refresh
    // it when the layout could actually have changed
    var heroRect = heroEl.getBoundingClientRect();
    window.addEventListener("resize", function(){ heroRect = heroEl.getBoundingClientRect(); });
    window.addEventListener("load", function(){ heroRect = heroEl.getBoundingClientRect(); });
    heroEl.addEventListener("mousemove", function(e){
      var px = (e.clientX - heroRect.left) / heroRect.width;
      var py = (e.clientY - heroRect.top) / heroRect.height;
      if (heroSpotlight){
        heroSpotlight.style.setProperty("--sx", px * 100 + "%");
        heroSpotlight.style.setProperty("--sy", py * 100 + "%");
      }
      if (heroTargetWrap){
        targetX((px - .5) * -28);
        targetY((py - .5) * -22);
      }
    });
  }

  /* ---------------------------------------------------------
     Hero sparkle particles
  --------------------------------------------------------- */
  (function heroParticles(){
    var bg = document.querySelector(".hero-bg");
    if (!bg || reduceMotion) return;
    for (var i = 0; i < 10; i++){
      var p = document.createElement("span");
      p.className = "hero-particle";
      var size = gsap.utils.random(2, 4);
      p.style.width = size + "px";
      p.style.height = size + "px";
      p.style.left = gsap.utils.random(5, 95) + "%";
      p.style.top = gsap.utils.random(10, 90) + "%";
      bg.appendChild(p);
      gsap.to(p, {
        opacity: gsap.utils.random(.25, .7),
        y: gsap.utils.random(-30, 30),
        duration: gsap.utils.random(2.5, 5),
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        delay: gsap.utils.random(0, 3)
      });
    }
  })();

  /* ---------------------------------------------------------
     Hero title — split into words, revealed on intro end
  --------------------------------------------------------- */
  var heroTitle = document.getElementById("hero-title");
  if (heroTitle) {
    heroTitle.querySelectorAll(".line").forEach(function(line){
      var words = line.textContent.trim().split(/\s+/);
      line.innerHTML = "";
      words.forEach(function(word, i){
        var wrap = document.createElement("span");
        wrap.className = "split-word";
        var inner = document.createElement("span");
        inner.textContent = word + (i < words.length - 1 ? " " : "");
        wrap.appendChild(inner);
        line.appendChild(wrap);
      });
    });
  }

  function playHeroIntro(){
    var heroQuote = document.getElementById("hero-quote");
    if (reduceMotion){
      if (heroQuote) heroQuote.classList.add("in-view");
      return;
    }
    if (heroQuote) heroQuote.classList.add("in-view");
    gsap.to("#hero-title .split-word span", {
      y: 0, opacity: 1, duration: 1, ease: "power4.out", stagger: .045, delay: .1
    });
    if (socialRail) gsap.to(socialRail, { opacity: 1, duration: .8, ease: "power2.out", delay: .3 });
    if (sectionRail) gsap.to(sectionRail, { opacity: 1, duration: .8, ease: "power2.out", delay: .3 });
  }

  /* ---------------------------------------------------------
     Header state + scroll progress bar
  --------------------------------------------------------- */
  var header = document.getElementById("header");
  var progressBar = document.getElementById("scroll-progress-bar");

  var railLinks = gsap.utils.toArray(".section-rail a");
  var railTargets = railLinks.map(function(a){ return document.querySelector(a.getAttribute("data-target")); });

  // section-rail active state: IntersectionObserver, not a per-scroll-frame
  // getBoundingClientRect poll (that was forcing a layout recalc on every
  // scroll tick and is what made the page feel heavy)
  if (railLinks.length && "IntersectionObserver" in window){
    var railMap = new Map();
    railTargets.forEach(function(el, i){ if (el) railMap.set(el, railLinks[i]); });
    var railObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (!entry.isIntersecting) return;
        var link = railMap.get(entry.target);
        if (!link) return;
        railLinks.forEach(function(a){ a.classList.remove("active"); });
        link.classList.add("active");
      });
    }, { rootMargin: "-40% 0px -55% 0px", threshold: 0 });
    railTargets.forEach(function(el){ if (el) railObserver.observe(el); });
  }

  function onScrollUI(){
    var y = window.scrollY || window.pageYOffset;
    header.classList.toggle("scrolled", y > 30);
    var doc = document.documentElement;
    var max = doc.scrollHeight - doc.clientHeight;
    var pct = max > 0 ? (y / max) * 100 : 0;
    progressBar.style.width = pct + "%";
  }
  window.addEventListener("scroll", onScrollUI, { passive:true });
  onScrollUI();

  /* ---------------------------------------------------------
     Mobile nav
  --------------------------------------------------------- */
  var navToggle = document.getElementById("nav-toggle");
  var navMobile = document.getElementById("nav-mobile");
  navToggle.addEventListener("click", function(){
    var open = navMobile.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
  navMobile.querySelectorAll("a").forEach(function(a){
    a.addEventListener("click", function(){
      navMobile.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });

  /* ---------------------------------------------------------
     FAQ accordion
  --------------------------------------------------------- */
  document.querySelectorAll(".faq-item").forEach(function(item){
    var q = item.querySelector(".faq-q");
    var a = item.querySelector(".faq-a");
    q.addEventListener("click", function(){
      var isOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item.open").forEach(function(open){
        if (open !== item){
          open.classList.remove("open");
          open.querySelector(".faq-a").style.maxHeight = null;
        }
      });
      if (isOpen){
        item.classList.remove("open");
        a.style.maxHeight = null;
      } else {
        item.classList.add("open");
        a.style.maxHeight = a.scrollHeight + "px";
      }
    });
  });

  /* ---------------------------------------------------------
     Marquee / testimonial track duplication (seamless loop)
  --------------------------------------------------------- */
  ["marquee-track"].forEach(function(id){
    var el = document.getElementById(id);
    if (el) el.insertAdjacentHTML("beforeend", el.innerHTML);
  });

  /* ---------------------------------------------------------
     Scroll reveals — one shared IntersectionObserver instead of
     a GSAP ScrollTrigger per element (46+ of them was real scroll
     jank: every one of those recalculates on scroll/refresh)
  --------------------------------------------------------- */
  var revealEls = document.querySelectorAll(".reveal-up");
  if ("IntersectionObserver" in window){
    var revealObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in-view");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0, rootMargin: "0px 0px -12% 0px" });
    revealEls.forEach(function(el, i){
      el.style.transitionDelay = (i % 4) * 70 + "ms";
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function(el){ el.classList.add("in-view"); });
  }

  /* ---------------------------------------------------------
     Animated counters — same idea, one shared observer
  --------------------------------------------------------- */
  var counterEls = document.querySelectorAll("[data-count]");
  var runCounter = function(el){
    var target = parseFloat(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    var obj = { v: 0 };
    gsap.to(obj, {
      v: target,
      duration: 1.6,
      ease: "power2.out",
      onUpdate: function(){ el.textContent = Math.round(obj.v) + suffix; },
      onComplete: function(){ el.textContent = target + suffix; }
    });
  };
  if ("IntersectionObserver" in window){
    var counterObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (!entry.isIntersecting) return;
        counterObserver.unobserve(entry.target);
        runCounter(entry.target);
      });
    }, { threshold: 0, rootMargin: "0px 0px -10% 0px" });
    counterEls.forEach(function(el){ counterObserver.observe(el); });
  } else {
    counterEls.forEach(runCounter);
  }

  /* ---------------------------------------------------------
     PROCESS — pinned scroll: arrow travels the track,
     each checkpoint wipes a panel clean into view.
  --------------------------------------------------------- */
  var bandEls = gsap.utils.toArray(".funnel-band");
  var labelEls = gsap.utils.toArray(".funnel-label");
  var panelEls = gsap.utils.toArray(".process-panel");
  var leadEl = document.getElementById("funnel-lead");
  var FUNNEL_TOP = 0, FUNNEL_BOTTOM = 320;
  var currentStep = -1;

  function setStep(i){
    if (i === currentStep) return;
    currentStep = i;
    bandEls.forEach(function(el, idx){
      el.classList.toggle("active", idx === i);
      el.classList.toggle("passed", idx < i);
    });
    labelEls.forEach(function(el, idx){ el.classList.toggle("active", idx <= i); });
    panelEls.forEach(function(el, idx){ el.classList.toggle("active", idx === i); });

    if (!reduceMotion){
      var panel = panelEls[i];
      var bits = panel.querySelectorAll(".pp-num, h3, p");
      gsap.fromTo(bits, { y: 22, opacity: 0 }, {
        y: 0, opacity: 1, duration: .6, ease: "power3.out", stagger: .07, delay: .18
      });
      var band = bandEls[i];
      if (band) gsap.fromTo(band, { scale: 1.05 }, { scale: 1, duration: .5, ease: "power2.out", transformOrigin: "50% 50%" });
    }
  }

  var processSection = document.querySelector(".process");
  if (processSection && bandEls.length){
    ScrollTrigger.create({
      trigger: processSection,
      start: "top top",
      end: "bottom bottom",
      onUpdate: function(self){
        var p = self.progress;
        var idx = Math.min(3, Math.floor(p * 4));
        setStep(idx);
        if (leadEl) leadEl.setAttribute("cy", String(FUNNEL_TOP + p * (FUNNEL_BOTTOM - FUNNEL_TOP)));
      },
      onEnter: function(){ setStep(0); if (leadEl) leadEl.setAttribute("cy", String(FUNNEL_TOP)); }
    });
  }

  /* ---------------------------------------------------------
     INTRO — arrow flies, hits the target, impact wipes clean
  --------------------------------------------------------- */
  var introEl = document.getElementById("intro");

  function finishIntro(){
    document.documentElement.classList.remove("no-scroll");
    document.body.classList.remove("no-scroll");
    if (introEl && introEl.parentNode) introEl.parentNode.removeChild(introEl);
    playHeroIntro();
    ScrollTrigger.refresh();
  }

  // build the HUD scope ticks around the target
  (function buildScopeTicks(){
    var group = document.getElementById("scope-ticks");
    if (!group) return;
    var svgNS = "http://www.w3.org/2000/svg";
    for (var i = 0; i < 24; i++){
      var angle = (i / 24) * Math.PI * 2;
      var major = i % 6 === 0;
      var r1 = major ? 150 : 160;
      var r2 = 174;
      var line = document.createElementNS(svgNS, "line");
      line.setAttribute("x1", (Math.cos(angle) * r1).toFixed(1));
      line.setAttribute("y1", (Math.sin(angle) * r1).toFixed(1));
      line.setAttribute("x2", (Math.cos(angle) * r2).toFixed(1));
      line.setAttribute("y2", (Math.sin(angle) * r2).toFixed(1));
      if (major) line.setAttribute("class", "major");
      group.appendChild(line);
    }
  })();

  // split "ARROW" / "SHOT" into individual letters for a staggered reveal
  var introWordEl = document.getElementById("intro-word");
  if (introWordEl){
    introWordEl.querySelectorAll("span").forEach(function(word){
      var letters = word.textContent.split("");
      word.textContent = "";
      letters.forEach(function(ch){
        var s = document.createElement("span");
        s.className = "intro-letter";
        s.textContent = ch;
        word.appendChild(s);
      });
    });
  }

  function spawnImpactParticles(){
    var group = document.getElementById("intro-particles");
    if (!group) return;
    var svgNS = "http://www.w3.org/2000/svg";
    var colors = ["#bfd0ff", "#7c9cff", "#6fe3ff"];
    for (var i = 0; i < 14; i++){
      var angle = -Math.PI / 2 + (Math.random() * 1.4 - .7); // biased backward, away from the arrow
      var dist = 50 + Math.random() * 95;
      var isShard = Math.random() < .55;
      var el;
      if (isShard){
        var w = 3 + Math.random() * 5, h = .9 + Math.random() * 1.3;
        el = document.createElementNS(svgNS, "rect");
        el.setAttribute("x", (-w / 2).toFixed(1));
        el.setAttribute("y", (-h / 2).toFixed(1));
        el.setAttribute("width", w.toFixed(1));
        el.setAttribute("height", h.toFixed(1));
        el.setAttribute("rx", (h / 2).toFixed(1));
      } else {
        el = document.createElementNS(svgNS, "circle");
        el.setAttribute("r", (1 + Math.random() * 2).toFixed(1));
      }
      el.style.fill = colors[i % colors.length];
      el.setAttribute("class", "intro-particle");
      group.appendChild(el);
      gsap.to(el, {
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        rotation: isShard ? gsap.utils.random(-180, 180) : 0,
        opacity: 0,
        duration: .45 + Math.random() * .5,
        ease: "power2.out"
      });
    }
  }

  function revealSiteFromImpact(){
    var targetEl = document.getElementById("target");
    var rect = targetEl ? targetEl.getBoundingClientRect() : null;
    var ix = rect ? Math.round(rect.left + rect.width / 2) : window.innerWidth * .5;
    var iy = rect ? Math.round(rect.top + rect.height / 2) : window.innerHeight * .5;
    gsap.set(introEl, { clipPath: "circle(150vmax at " + ix + "px " + iy + "px)" });
    gsap.to(introEl, {
      clipPath: "circle(0vmax at " + ix + "px " + iy + "px)",
      duration: .95,
      ease: "power3.inOut",
      onComplete: finishIntro
    });
  }

  if (!introEl){
    finishIntro();
  } else if (reduceMotion){
    introEl.style.display = "none";
    finishIntro();
  } else {
    document.documentElement.classList.add("no-scroll");
    document.body.classList.add("no-scroll");

    var tl = gsap.timeline({
      defaults: { ease: "power2.out" },
      onComplete: revealSiteFromImpact
    });

    tl.set("#arrow", { opacity: 1 })
      .set(".intro-scanline", { top: "0%" })
      // HUD boots up: scanline sweep + scope ticks spin into view
      .to(".intro-scanline", { top: "100%", opacity: 1, duration: .5, ease: "power1.in" }, 0)
      .to(".intro-scanline", { opacity: 0, duration: .15 }, .42)
      .to("#scope-ticks", { opacity: 1, duration: .4 }, .18)
      // target rings "calibrate" — drawn on, like a scope locking focus
      .to(".ring", {
        strokeDashoffset: 0, stagger: .09, duration: .5, ease: "power2.inOut"
      }, .1)
      .from(".ring", {
        scale: .5, opacity: 0, transformOrigin: "center", stagger: .09, duration: .5, ease: "power2.out"
      }, .1)
      // arrow launches with a glowing trail
      .to("#arrow-trail", { opacity: 1, duration: .15 }, .42)
      // ballistic arc: x runs straight through, y rises then falls, rotation
      // pitches nose-up on launch and noses back down into the target —
      // three properties moving together read as a real trajectory instead
      // of a flat side-to-side slide
      .to("#arrow", { x: 700, duration: .78, ease: "power2.in" }, .48)
      .to("#arrow", { y: "-=68", duration: .36, ease: "power1.out" }, .48)
      .to("#arrow", { y: "+=68", duration: .42, ease: "power1.in" }, .84)
      .to("#arrow", { rotation: -11, duration: .16, ease: "power1.out" }, .48)
      .to("#arrow", { rotation: 0, duration: .2, ease: "power1.inOut" }, .64)
      .to("#arrow", { rotation: 9, duration: .42, ease: "power1.in" }, .84)
      // speed stretch — a cheap but convincing motion-blur substitute
      .to("#arrow", { scaleX: 1.16, duration: .22, ease: "power1.inOut" }, .55)
      .to("#arrow", { scaleX: 1, duration: .3, ease: "power1.out" }, .95)
      // crosshair locks on right before impact
      .to("#reticle", { opacity: 1, duration: .12 }, 1.05)
      // impact: flash, shockwave, shake, particles
      .to("#arrow-trail", { opacity: 0, duration: .18 }, 1.18)
      .to("#impact-flash", { r: 64, opacity: 1, duration: .16, ease: "power1.out" }, 1.24)
      .to("#impact-flash", { r: 100, opacity: 0, duration: .55, ease: "power1.out" }, 1.39)
      .to("#reticle", { opacity: 0, duration: .3 }, 1.24)
      .to("#target", {
        scale: 1.08, rotation: 2.2, duration: .09, yoyo: true, repeat: 1, transformOrigin: "center", ease: "power1.inOut"
      }, 1.24)
      .to("#intro-svg", { x: "+=7", duration: .045, yoyo: true, repeat: 5, ease: "none" }, 1.24)
      .call(spawnImpactParticles, null, 1.24)
      .to(".ring", { opacity: .35, duration: .3, stagger: .04 }, 1.29)
      .to("#scope-ticks", { opacity: 0, duration: .4 }, 1.29)
      // the dilemma: what's loosed can't be called back — on screen from
      // the start, well before the arrow ever reaches the target
      .to("#intro-quote", { opacity: 1, duration: .6, ease: "power2.out" }, .2)
      .to("#intro-quote", { opacity: 0, duration: .4, ease: "power1.out" }, 2.5)
      // wordmark + skip hint
      .to(".intro-letter", { opacity: 1, y: 0, duration: .5, ease: "power3.out", stagger: .035 }, 2.35)
      .to([".intro-tag", ".intro-skip"], { opacity: 1, duration: .4, stagger: .1 }, 2.75)
      .to({}, { duration: .4 }, 3.25); // hold

    introEl.addEventListener("click", function(){
      tl.progress(1);
    });
  }

})();
