/* ============================================================
   ARROW SHOT — main.js (sem bibliotecas externas)
   ============================================================ */
(function(){
  "use strict";

  /* ---------------------------------------------------------
     Links — WhatsApp e agenda num lugar só
  --------------------------------------------------------- */
  var WHATSAPP_NUMBER = "5561998615779";
  var WHATSAPP_MSG = "Olá, quero fazer o diagnóstico da minha empresa.";
  // Link da página de agendamento (Google Agenda). Vazio = botões de agenda ficam escondidos.
  var AGENDA_URL = "";

  var waHref = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(WHATSAPP_MSG);
  document.querySelectorAll(".whatsapp-link").forEach(function(el){ el.setAttribute("href", waHref); });

  if (AGENDA_URL){
    document.querySelectorAll(".agenda-link").forEach(function(el){
      el.setAttribute("href", AGENDA_URL);
      el.hidden = false;
    });
    document.querySelectorAll(".agenda-fallback").forEach(function(el){ el.hidden = true; });
  }

  /* ---------------------------------------------------------
     Header + barra de progresso (1 leitura por quadro)
  --------------------------------------------------------- */
  var header = document.getElementById("header");
  var progressBar = document.getElementById("scroll-progress-bar");
  var ticking = false;
  function onScrollUI(){
    ticking = false;
    var y = window.scrollY || window.pageYOffset;
    header.classList.toggle("scrolled", y > 30);
    var doc = document.documentElement;
    var max = doc.scrollHeight - doc.clientHeight;
    progressBar.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
  }
  window.addEventListener("scroll", function(){
    if (!ticking){ ticking = true; requestAnimationFrame(onScrollUI); }
  }, { passive:true });
  onScrollUI();

  /* ---------------------------------------------------------
     Trilho de seções
  --------------------------------------------------------- */
  var railLinks = Array.prototype.slice.call(document.querySelectorAll(".section-rail a"));
  if (railLinks.length && "IntersectionObserver" in window){
    var railMap = new Map();
    railLinks.forEach(function(a){
      var el = document.querySelector(a.getAttribute("data-target"));
      if (el) railMap.set(el, a);
    });
    var railObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (!entry.isIntersecting) return;
        railLinks.forEach(function(a){ a.classList.remove("active"); });
        railMap.get(entry.target).classList.add("active");
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    railMap.forEach(function(_, el){ railObserver.observe(el); });
  }

  /* ---------------------------------------------------------
     Menu mobile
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
     FAQ
  --------------------------------------------------------- */
  document.querySelectorAll(".faq-item").forEach(function(item){
    var q = item.querySelector(".faq-q");
    var a = item.querySelector(".faq-a");
    q.setAttribute("aria-expanded", "false");
    q.addEventListener("click", function(){
      var isOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item.open").forEach(function(open){
        open.classList.remove("open");
        open.querySelector(".faq-a").style.maxHeight = null;
        open.querySelector(".faq-q").setAttribute("aria-expanded", "false");
      });
      if (!isOpen){
        item.classList.add("open");
        a.style.maxHeight = a.scrollHeight + "px";
        q.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------------------------------------------------------
     Faixa de serviços (loop contínuo)
  --------------------------------------------------------- */
  var marquee = document.getElementById("marquee-track");
  if (marquee) marquee.insertAdjacentHTML("beforeend", marquee.innerHTML);

  /* ---------------------------------------------------------
     Aparecer ao rolar + contadores
  --------------------------------------------------------- */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var revealEls = document.querySelectorAll(".reveal-up");
  var counterEls = document.querySelectorAll("[data-count]");

  function runCounter(el){
    var target = parseFloat(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    if (reduceMotion){ el.textContent = target + suffix; return; }
    var start = null, dur = 1400;
    function step(t){
      if (start === null) start = t;
      var p = Math.min(1, (t - start) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if ("IntersectionObserver" in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        if (entry.target.hasAttribute("data-count")) runCounter(entry.target);
        else entry.target.classList.add("in-view");
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    revealEls.forEach(function(el){ io.observe(el); });
    counterEls.forEach(function(el){ io.observe(el); });
  } else {
    revealEls.forEach(function(el){ el.classList.add("in-view"); });
    counterEls.forEach(runCounter);
  }

  /* ---------------------------------------------------------
     Áudios dos depoimentos — só baixam quando a pessoa dá play
  --------------------------------------------------------- */
  var player = null, current = null;
  function fmt(s){ s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
  function reset(btn){
    if (!btn) return;
    btn.classList.remove("playing");
    btn.querySelector(".tq-bar i").style.transform = "scaleX(0)";
    btn.querySelector(".tq-time").textContent = btn.getAttribute("data-dur");
  }
  document.querySelectorAll(".tq-audio").forEach(function(btn){
    btn.setAttribute("data-dur", btn.querySelector(".tq-time").textContent);
    btn.addEventListener("click", function(){
      if (current === btn){
        if (player.paused){ player.play(); btn.classList.add("playing"); }
        else { player.pause(); btn.classList.remove("playing"); }
        return;
      }
      if (player){ player.pause(); reset(current); }
      player = new Audio(btn.getAttribute("data-src"));
      current = btn;
      btn.classList.add("playing");
      player.addEventListener("timeupdate", function(){
        if (!player.duration) return;
        btn.querySelector(".tq-bar i").style.transform = "scaleX(" + (player.currentTime / player.duration) + ")";
        btn.querySelector(".tq-time").textContent = fmt(player.duration - player.currentTime);
      });
      player.addEventListener("ended", function(){ reset(btn); current = null; });
      player.play();
    });
  });

})();
