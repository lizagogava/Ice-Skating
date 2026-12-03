/* EDGE OF ICE — figure skating scrollytelling (GSAP 3 + ScrollTrigger) */
(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* A failed photo is hidden, so the icy gradient behind it shows instead */
  function initImageFallbacks() {
    $$("img").forEach((img) => {
      img.addEventListener("error", () => { img.style.visibility = "hidden"; });
    });
  }

  function initGSAP() {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return false;
    gsap.registerPlugin(ScrollTrigger);
    document.documentElement.classList.add("js-ready");
    return true;
  }

  function initReadingProgress() {
    const bar = $("#progressBar");
    const pct = $("#percent");
    let ticking = false;
    function update() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = "scaleX(" + p + ")";
      pct.textContent = Math.round(p * 100) + "%";
      ticking = false;
    }
    window.addEventListener("scroll", () => {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
    $("#toTop").addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  function initHeroAnimation() {
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.from("#heroImg", { scale: 1.2, duration: 3, ease: "power2.out" }, 0)
      .from(".hero-content .label", { y: 20, opacity: 0, duration: 0.8 }, 0.3)
      .from(".hero-title span", { y: 80, opacity: 0, duration: 1.1, stagger: 0.18 }, 0.5)
      .from(".hero-content .lead", { y: 30, opacity: 0, duration: 0.9 }, 1.3)
      .from(".hero-content .byline", { y: 20, opacity: 0, duration: 0.8 }, 1.6);

    gsap.to(".hero-media", {
      yPercent: 12, scale: 1.1, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });
    gsap.to(".hero-content", {
      yPercent: -20, opacity: 0, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "70% top", scrub: true }
    });
  }

  /* Scene 02 — pinned storytelling */
  function initStickyStorytelling() {
    const visuals = $$(".visual");
    const steps = $$(".step");
    let current = 0;
    steps.forEach((s, i) => s.classList.toggle("is-active", i === 0));
    const looks = [
      { scale: 1.05, x: 0, b: 1, c: 1 },
      { scale: 1.15, x: -20, b: 0.95, c: 1.1 },
      { scale: 1.25, x: 25, b: 0.85, c: 1.2 },
      { scale: 1.1, x: -10, b: 0.8, c: 1.1 }
    ];

    function activate(i) {
      if (i === current) return;
      const look = looks[i];
      gsap.to(visuals[current], { opacity: 0, duration: 1, ease: "power2.inOut", overwrite: true });
      gsap.fromTo(visuals[i].querySelector("img"),
        { scale: look.scale - 0.12, x: -look.x },
        { scale: look.scale, x: look.x, duration: 2, ease: "power2.out", overwrite: true });
      gsap.fromTo(visuals[i], { opacity: 0 }, { opacity: 1, duration: 1, ease: "power2.inOut", overwrite: true });
      gsap.to(visuals[i], { filter: "brightness(" + look.b + ") contrast(" + look.c + ")", duration: 1 });
      steps.forEach((s, idx) => s.classList.toggle("is-active", idx === i));
      gsap.fromTo(steps[i].children, { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.12, ease: "power3.out" });
      current = i;
    }

    steps.forEach((step, i) => {
      ScrollTrigger.create({
        trigger: step, start: "top 60%", end: "bottom 40%",
        onEnter: () => activate(i), onEnterBack: () => activate(i)
      });
    });
  }

  /* Scene 03 — cinematic sequence */
  function initImageSequences(isDesktop) {
    gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: ".cinematic", start: "top top",
        end: isDesktop ? "+=300%" : "+=180%",
        scrub: 1, pin: ".cine-stage", anticipatePin: 1
      }
    })
      .fromTo(".cine-a img", { scale: 1 }, { scale: 1.5, duration: 3 }, 0)
      .to(".cine-frost", { opacity: 0.9, duration: 1.5 }, 0.5)
      .to(".cine-frost", { xPercent: 8, duration: 3 }, 0.5)
      .to(".cine-dark", { opacity: 0.55, duration: 1.5 }, 1)
      .fromTo(".cap-a", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6 }, 0.6)
      .to(".cap-a", { opacity: 0, y: -20, duration: 0.5 }, 1.8)
      .to(".cine-b", { clipPath: "circle(120% at 50% 60%)", duration: 1.5 }, 2)
      .fromTo(".cine-b img", { scale: 1.3 }, { scale: 1, duration: 1.5 }, 2)
      .to(".cine-dark", { opacity: 0.2, duration: 1 }, 2.4)
      .to(".cine-frost", { opacity: 0, duration: 1 }, 2.4)
      .fromTo(".cap-b", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6 }, 3.2);
  }

  /* Scene 04 — horizontal timeline (desktop/tablet) */
  function initHorizontalTimeline() {
    const track = $("#timelineTrack");
    const bar = $("#timelineBar");
    const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth);

    const tween = gsap.to(track, {
      x: () => -getDistance(),
      ease: "none",
      scrollTrigger: {
        trigger: ".timeline-section", start: "top top",
        end: () => "+=" + getDistance(),
        pin: ".timeline-pin", scrub: 1,
        invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: (self) => { bar.style.transform = "scaleX(" + self.progress + ")"; }
      }
    });

    $$(".t-event").forEach((ev) => {
      ScrollTrigger.create({
        trigger: ev, containerAnimation: tween,
        start: "left 70%", end: "right 30%",
        toggleClass: { targets: ev, className: "is-active" }
      });
    });
  }

  /* Scene 04 — mobile: simple vertical timeline */
  function initMobileTimeline() {
    $$(".t-event").forEach((ev) => {
      ScrollTrigger.create({
        trigger: ev, start: "top 75%", end: "bottom 35%",
        toggleClass: { targets: ev, className: "is-active" }
      });
      gsap.from(ev, { y: 40, opacity: 0, duration: 0.8, scrollTrigger: { trigger: ev, start: "top 90%" } });
    });
  }

  /* Scene 05 — video, with photo fallback */
  function initVideoScene(allowVideo) {
    const video = $("#iceVideo");
    const fallback = $("#videoFallback");
    let videoReady = false;

    if (video && allowVideo) {
      const ready = () => {
        if (!video.duration || !isFinite(video.duration)) return;
        videoReady = true;
        video.pause();
      };
      video.addEventListener("loadedmetadata", ready);
      const fail = () => { videoReady = false; video.style.display = "none"; };
      video.addEventListener("error", fail);
      const src = video.querySelector("source");
      if (src) src.addEventListener("error", fail);
      if (video.readyState >= 1) ready();
    } else if (video) {
      video.style.display = "none";
    }

    ScrollTrigger.create({
      trigger: ".video-section", start: "top top", end: "+=250%",
      pin: ".video-stage", scrub: true, anticipatePin: 1,
      onUpdate: (self) => {
        const p = self.progress;
        if (videoReady) {
          const t = p * video.duration;
          if (Math.abs(video.currentTime - t) > 0.04) video.currentTime = t;
        } else {
          gsap.set(fallback, { scale: 1 + p * 0.35, xPercent: -2 * p });
        }
      }
    });

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: ".video-section", start: "top top", end: "+=250%", scrub: true }
    });
    [".v-1", ".v-2", ".v-3"].forEach((cls, i) => {
      tl.fromTo(cls, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.4 }, i)
        .to(cls, { opacity: 0, y: -40, duration: 0.4 }, i + 0.6);
    });
  }

  /* Scene 06 — interactive SVG map */
  function initInteractiveMap() {
    const data = {
      moscow: { title: "Moscow", text: "Home of Eteri Tutberidze's training group. Here the day begins before sunrise: jumps, edges, repeat." },
      sochi: { title: "Sochi, 2014", text: "The Winter Olympics where a 15-year-old from Eteri's group, Yulia Lipnitskaya, helped Russia win the team event." },
      tbilisi: { title: "Tbilisi", text: "The capital of Georgia. A growing skating community lives here, and Georgian skaters carry its name onto the international ice." },
      beijing: { title: "Beijing, 2022", text: "Anna Shcherbakova won Olympic gold. Georgia's pair, Berulava and Metelkina, also competed at these Games." },
      pyeongchang: { title: "PyeongChang, 2018", text: "Alina Zagitova won Olympic gold, with Evgenia Medvedeva taking silver in one of the most memorable women's events." }
    };
    const markers = $$(".marker");
    const tooltip = $("#mapTooltip");
    const box = $(".map-box");

    function showTip(marker) {
      const m = marker.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      tooltip.textContent = data[marker.dataset.mapLocation].title;
      tooltip.style.left = (m.left - b.left + m.width / 2) + "px";
      tooltip.style.top = (m.top - b.top) + "px";
      tooltip.hidden = false;
    }
    const hideTip = () => { tooltip.hidden = true; };

    function select(marker) {
      const d = data[marker.dataset.mapLocation];
      markers.forEach((m) => m.classList.toggle("is-selected", m === marker));
      $("#panelTitle").textContent = d.title;
      $("#panelText").textContent = d.text;
      if (typeof gsap !== "undefined") gsap.fromTo("#mapPanel", { y: 12, opacity: 0.4 }, { y: 0, opacity: 1, duration: 0.5 });
    }

    markers.forEach((marker) => {
      marker.addEventListener("mouseenter", () => showTip(marker));
      marker.addEventListener("mouseleave", hideTip);
      marker.addEventListener("focus", () => showTip(marker));
      marker.addEventListener("blur", hideTip);
      marker.addEventListener("click", () => select(marker));
      marker.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(marker); }
      });
    });

    if (typeof gsap === "undefined" || reduceMotion) {
      markers.forEach((m) => m.classList.add("is-lit"));
      return;
    }

    $$(".route").forEach((r) => {
      const len = r.getTotalLength();
      r.style.strokeDasharray = len;
      r.style.strokeDashoffset = len;
    });

    const order = ["moscow", "sochi", "tbilisi", "beijing", "pyeongchang"];
    gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: ".map-box", start: "top 75%", end: "bottom 35%", scrub: 1,
        onUpdate: (self) => {
          const count = Math.floor(self.progress * (order.length + 1));
          markers.forEach((m) => m.classList.toggle("is-lit", order.indexOf(m.dataset.mapLocation) < count));
        }
      }
    })
      .to(".r1", { strokeDashoffset: 0, duration: 1 })
      .to(".r2", { strokeDashoffset: 0, duration: 1 })
      .to(".r3", { strokeDashoffset: 0, duration: 1.5 }, 0.2)
      .to(".r4", { strokeDashoffset: 0, duration: 1 });
  }

  /* Scene 07 — before / after comparison */
  function initImageComparison() {
    const range = $("#cmpRange");
    const before = $("#cmpBefore");
    const divider = $("#cmpDivider");
    function setPos(v) {
      before.style.clipPath = "inset(0 " + (100 - v) + "% 0 0)";
      divider.style.left = v + "%";
    }
    range.addEventListener("input", () => setPos(range.value));
    setPos(range.value);

    if (typeof gsap !== "undefined" && !reduceMotion) {
      ScrollTrigger.create({
        trigger: ".compare", start: "top 70%", once: true,
        onEnter: () => {
          const o = { v: 50 };
          const step = () => { range.value = o.v; setPos(o.v); };
          gsap.timeline()
            .to(o, { v: 70, duration: 0.7, ease: "power2.inOut", onUpdate: step })
            .to(o, { v: 30, duration: 1, ease: "power2.inOut", onUpdate: step })
            .to(o, { v: 50, duration: 0.7, ease: "power2.inOut", onUpdate: step });
        }
      });
    }
  }

  /* People sections + legacy */
  function initPeopleAndLegacy() {
    $$(".person").forEach((sec) => {
      gsap.from($$(".person-text > *", sec), {
        y: 40, opacity: 0, duration: 0.9, stagger: 0.12, ease: "power3.out",
        scrollTrigger: { trigger: sec, start: "top 70%" }
      });
      gsap.from($$(".gallery figure", sec), {
        y: 70, opacity: 0, duration: 1, stagger: 0.18, ease: "power3.out",
        scrollTrigger: { trigger: sec, start: "top 65%" }
      });
    });
    gsap.to(".parallax", {
      yPercent: 15, scale: 1.1, ease: "none",
      scrollTrigger: { trigger: ".legacy-hero", start: "top bottom", end: "bottom top", scrub: true }
    });
    gsap.from(".legacy-hero .big-title", {
      y: 60, opacity: 0, duration: 1.2,
      scrollTrigger: { trigger: ".legacy-hero", start: "top 40%" }
    });
    $$(".reveal").forEach((el, i) => {
      gsap.from(el, { y: 60, opacity: 0, duration: 0.9, delay: i * 0.1, scrollTrigger: { trigger: el, start: "top 85%" } });
    });
  }

  /* Chapter navigation */
  function initChapterNavigation() {
    const links = $$(".chapter-nav a");
    links.forEach((a) => {
      a.addEventListener("click", (e) => {
        const target = $(a.getAttribute("href"));
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      });
    });
    if (typeof ScrollTrigger === "undefined") return;
    $$("[data-chapter]").forEach((sec) => {
      if (!sec.id) return;
      ScrollTrigger.create({
        trigger: sec, start: "top 50%", end: "bottom 50%",
        onToggle: (self) => {
          if (!self.isActive) return;
          links.forEach((l) => l.classList.toggle("is-current", l.dataset.chapter === sec.dataset.chapter));
        }
      });
    });
  }

  /* Final scene */
  function initFinalScene() {
    gsap.from(".end-photo", {
      clipPath: "inset(0 0 100% 0)", duration: 1.6, ease: "power3.inOut",
      scrollTrigger: { trigger: ".conclusion", start: "top 65%" }
    });
    gsap.from(".end-text > *", {
      y: 40, opacity: 0, duration: 1, stagger: 0.2,
      scrollTrigger: { trigger: ".conclusion", start: "top 55%" }
    });
  }

  /* Sound toggle (never autoplays) */
  function initSoundToggle() {
    const btn = $("#soundToggle");
    const audio = $("#ambient");
    btn.addEventListener("click", () => {
      if (btn.getAttribute("aria-pressed") === "true") {
        audio.pause();
        btn.setAttribute("aria-pressed", "false");
        btn.textContent = "♪ Off";
      } else {
        audio.volume = 0.4;
        audio.play().then(() => {
          btn.setAttribute("aria-pressed", "true");
          btn.textContent = "♪ On";
        }).catch(() => { btn.textContent = "♪ N/A"; });
      }
    });
  }

  /* Refresh pin positions after photos finish loading */
  function refreshOnImages() {
    let t;
    const refresh = () => { clearTimeout(t); t = setTimeout(() => ScrollTrigger.refresh(), 200); };
    $$("img").forEach((img) => img.addEventListener("load", refresh));
    window.addEventListener("load", refresh);
  }

  function boot() {
    initImageFallbacks();
    initReadingProgress();
    initSoundToggle();

    if (!initGSAP()) {
      initInteractiveMap();
      initImageComparison();
      initChapterNavigation();
      return;
    }

    initHeroAnimation();
    initChapterNavigation();
    initInteractiveMap();
    initImageComparison();

    if (reduceMotion) {
      $$(".step").forEach((s) => s.classList.add("is-active"));
      $$(".t-event").forEach((e) => e.classList.add("is-active"));
      return;
    }

    const mm = gsap.matchMedia();
    mm.add("(min-width: 701px)", () => {
      const isDesktop = window.matchMedia("(min-width: 1101px)").matches;
      initStickyStorytelling();
      initImageSequences(isDesktop);
      initHorizontalTimeline();
      initVideoScene(true);
      initPeopleAndLegacy();
      initFinalScene();
    });
    mm.add("(max-width: 700px)", () => {
      initStickyStorytelling();
      initImageSequences(false);
      initMobileTimeline();
      initVideoScene(false);
      initPeopleAndLegacy();
      initFinalScene();
    });

    refreshOnImages();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();