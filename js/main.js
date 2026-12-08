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
  // Link da página de agendamento do Bruno (Google Agenda).
  var AGENDA_URL = "https://calendar.app.google/DNascXyV1B3ah8xb8";

  var waHref = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(WHATSAPP_MSG);
  document.querySelectorAll(".whatsapp-link").forEach(function(el){ el.setAttribute("href", waHref); });

  // Sem link de agenda, o botão de agendar abre o WhatsApp já pedindo a reunião.
  var agendaHref = AGENDA_URL || ("https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent("Olá, quero agendar uma reunião de diagnóstico com o Bruno."));
  document.querySelectorAll(".agenda-link").forEach(function(el){ el.setAttribute("href", agendaHref); });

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
     FUNIL — seção presa na tela; a rolagem avança os passos
  --------------------------------------------------------- */
  var processSection = document.querySelector(".process");
  var bandEls = document.querySelectorAll(".funnel-band");
  var labelEls = document.querySelectorAll(".funnel-label");
  var panelEls = document.querySelectorAll(".process-panel");
  var leadEl = document.getElementById("funnel-lead");
  var STEPS = panelEls.length;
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
    if (leadEl) leadEl.classList.toggle("done", i >= bandEls.length);
  }

  if (processSection && panelEls.length){
    var procTicking = false;
    var updateProcess = function(){
      procTicking = false;
      var r = processSection.getBoundingClientRect();
      var vh = window.innerHeight;
      var total = r.height - vh;
      // presa na tela (desktop) usa o trecho preso; sem prender (tablet) usa a passagem pela tela
      var p = total > vh ? -r.top / total : (vh * .7 - r.top) / r.height;
      p = Math.min(1, Math.max(0, p));
      setStep(Math.min(STEPS - 1, Math.floor(p * STEPS)));
      if (leadEl) leadEl.setAttribute("cy", String(2 + Math.min(1, p * STEPS / bandEls.length) * 318));
    };
    window.addEventListener("scroll", function(){
      if (!procTicking){ procTicking = true; requestAnimationFrame(updateProcess); }
    }, { passive:true });
    window.addEventListener("resize", updateProcess);
    updateProcess();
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


  /* ---------------------------------------------------------
     Prints — abrem ampliados na própria página
  --------------------------------------------------------- */
  var lightbox = document.getElementById("lightbox");
  var proofs = Array.prototype.slice.call(document.querySelectorAll(".proof-img"));
  if (lightbox && proofs.length && typeof lightbox.showModal === "function"){
    var lbImg = document.getElementById("lightbox-img");
    var lbCap = document.getElementById("lightbox-cap");
    var lbIndex = 0;
    var showProof = function(i){
      lbIndex = (i + proofs.length) % proofs.length;
      var a = proofs[lbIndex];
      var img = a.querySelector("img");
      var cap = a.parentNode.querySelector("figcaption");
      lbImg.src = a.getAttribute("href");
      lbImg.alt = img ? img.alt : "";
      lbCap.innerHTML = cap ? cap.innerHTML : "";
    };
    proofs.forEach(function(a, i){
      a.addEventListener("click", function(e){
        e.preventDefault();
        showProof(i);
        lightbox.showModal();
        document.documentElement.classList.add("lb-open");
      });
    });
    lightbox.querySelector(".lightbox-close").addEventListener("click", function(){ lightbox.close(); });
    lightbox.querySelector(".lightbox-prev").addEventListener("click", function(){ showProof(lbIndex - 1); });
    lightbox.querySelector(".lightbox-next").addEventListener("click", function(){ showProof(lbIndex + 1); });
    // clicar fora do print fecha
    lightbox.addEventListener("click", function(e){ if (e.target === lightbox) lightbox.close(); });
    lightbox.addEventListener("close", function(){ document.documentElement.classList.remove("lb-open"); });
    lightbox.addEventListener("keydown", function(e){
      if (e.key === "ArrowLeft") showProof(lbIndex - 1);
      if (e.key === "ArrowRight") showProof(lbIndex + 1);
    });
    // deslizar no celular
    var touchX = null;
    lightbox.addEventListener("touchstart", function(e){ touchX = e.touches[0].clientX; }, { passive:true });
    lightbox.addEventListener("touchend", function(e){
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) showProof(lbIndex + (dx < 0 ? 1 : -1));
      touchX = null;
    });
  }

})();
