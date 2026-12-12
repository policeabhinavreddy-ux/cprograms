/*
  bluenbeige portfolio interactions.
  This uses browser APIs only: no build step, framework, or JavaScript library.
*/
(() => {
  "use strict";

  // INTRO EDIT ZONE: timings are seconds from the start; copy and colours are in one place.
  const INTRO_TIMING = {
    voidEnd: 4, supernovaAt: 3.6, bloomEnd: 12, collapseText: 14, collapseEnd: 20,
    remnantStart: 20, titleReveal: 25, identityStart: 30, identityLine: 35, invitation: 40, finish: 48,
  };
  const INTRO_CONFIG = {
    copy: { collapse: "Every star starts as a cloud.", remnant: "And some of us are the leftover.", learning: "Still forming. Still curious." },
    colors: { ink: "#0B0C10", violet: "#E8DFD1", rose: "#4A709A", blue: "#5B82A6", gold: "#E8DFD1" },
  };
  const intro = document.querySelector("#nebulaIntro");
  const introCanvas = document.querySelector("#nebulaCanvas");
  const introCtx = introCanvas.getContext("2d", { alpha: false });
  const introLine = document.querySelector("#nebulaLine");
  const introTitle = document.querySelector("#nebulaTitle");
  const introLearning = document.querySelector("#nebulaLearning");
  introLearning.textContent = INTRO_CONFIG.copy.learning;
  const introSkip = document.querySelector("#nebulaSkip");
  const introEnter = document.querySelector("#nebulaEnter");
  const introAudio = document.querySelector("#nebulaAudio");
  const siteSound = document.querySelector("#siteSound");
  const introReplay = document.querySelector("#nebulaReplay");
  const prefersStill = window.matchMedia("(prefers-reduced-motion: reduce)");
  let introW = 0, introH = 0, introDpr = 1, introFrame = 0, introStart = performance.now();
  let introParticles = [], introStars = [], introActive = true, ambient = null, ambientGain = null, ambientFilter = null;

  function resizeIntro() {
    introDpr = Math.min(devicePixelRatio || 1, 1.5); introW = innerWidth; introH = innerHeight;
    introCanvas.width = Math.round(introW * introDpr); introCanvas.height = Math.round(introH * introDpr);
    introCtx.setTransform(introDpr, 0, 0, introDpr, 0, 0);
    const amount = Math.min(520, Math.max(150, Math.round(introW * introH / 2600)));
    introParticles = Array.from({ length: amount }, (_, i) => ({
      angle: Math.random() * Math.PI * 2, radius: Math.random() * Math.max(introW, introH) * .65,
      depth: .18 + Math.random() * .82, size: .35 + Math.random() * 1.7, phase: Math.random() * 6.28,
      speed: (Math.random() * .00014 + .000035) * (i % 2 ? 1 : -1), tone: Math.random(),
    }));
    // A sparse first-star field remains visible while the central star contracts.
    introStars = Array.from({ length: 96 }, () => ({
      x: Math.random() * introW, y: Math.random() * introH, size: .35 + Math.random() * 1.1,
      phase: Math.random() * 6.28, delay: Math.random() * 2.4,
    }));
  }

  function introFrameDraw(now) {
    if (!introActive) return;
    const elapsed = (now - introStart) / 1000;
    const t = prefersStill.matches ? 47 : elapsed;
    const cx = introW * (.5 + Math.sin(elapsed * .035) * .035), cy = introH * (.51 + Math.cos(elapsed * .027) * .03);
    const ctx = introCtx;
    ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = INTRO_CONFIG.colors.ink; ctx.fillRect(0, 0, introW, introH);
    introStars.forEach((star) => {
      const fade = Math.max(0, Math.min(1, (elapsed - star.delay) * .8));
      ctx.globalAlpha = fade * (.22 + (Math.sin(elapsed * .8 + star.phase) + 1) * .1);
      ctx.fillStyle = INTRO_CONFIG.colors.violet;
      ctx.fillRect(star.x, star.y, star.size, star.size);
    });
    ctx.globalAlpha = 1;
    const bloom = Math.max(0, Math.min(1, (t - INTRO_TIMING.voidEnd) / (INTRO_TIMING.bloomEnd - INTRO_TIMING.voidEnd)));
    const burstProgress = Math.max(0, Math.min(1, (t - INTRO_TIMING.supernovaAt) / (INTRO_TIMING.bloomEnd - INTRO_TIMING.supernovaAt)));
    const burstEase = 1 - Math.pow(1 - burstProgress, 3);
    const spread = t < INTRO_TIMING.supernovaAt
      ? .22 - .17 * Math.min(1, t / INTRO_TIMING.supernovaAt)
      : .05 + .95 * burstEase;
    const warp = intro.classList.contains("warping") ? 1 : 0;
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(introW, introH) * (.13 + bloom * .56));
    glow.addColorStop(0, `rgba(255,255,255,${.04 + bloom * .18})`); glow.addColorStop(.3, `rgba(17,17,17,${.03 + bloom * .1})`); glow.addColorStop(1, "rgba(200,109,81,0)");
    ctx.fillStyle = glow; ctx.fillRect(0, 0, introW, introH);
    // The contracting core flashes, then pushes a bright shock front through the dust.
    const flash = Math.max(0, 1 - Math.abs(t - (INTRO_TIMING.supernovaAt + .38)) / .48);
    if (flash > 0) {
      const flare = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(introW, introH) * .62);
      flare.addColorStop(0, `rgba(255,255,255,${flash * .92})`);
      flare.addColorStop(.18, `rgba(255,255,255,${flash * .38})`);
      flare.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = flare; ctx.fillRect(0, 0, introW, introH);
    }
    // Normal alpha blending preserves contrast on the warm, light background.
    ctx.globalCompositeOperation = "source-over";
    introParticles.forEach((p) => {
      const swirl = elapsed * p.speed * 110 + p.angle;
      const r = p.radius * spread * (1 + Math.sin(elapsed * .5 + p.phase) * .045);
      const x = cx + Math.cos(swirl) * r * (1 + bloom * .18), y = cy + Math.sin(swirl * 1.14 + p.phase) * r * .56;
      const pullX = window.pointerX == null ? 0 : (window.pointerX - introW / 2) * .012;
      const pullY = window.pointerY == null ? 0 : (window.pointerY - introH / 2) * .012;
      const alpha = Math.min(.9, .08 + bloom * .28 + Math.max(0, Math.sin(elapsed * .7 + p.phase)) * .42);
      const palette = p.tone < .36 ? INTRO_CONFIG.colors.violet : p.tone < .68 ? INTRO_CONFIG.colors.rose : p.tone < .9 ? INTRO_CONFIG.colors.blue : INTRO_CONFIG.colors.gold;
      ctx.beginPath(); ctx.arc(x + pullX * p.depth, y + pullY * p.depth, p.size * p.depth, 0, Math.PI * 2);
      // Keep each particle as a simple point; the layered radial gradients supply the bloom cheaply.
      ctx.fillStyle = palette; ctx.globalAlpha = alpha; ctx.fill();
    });
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    // Two expanding shock rings mark the supernova; the dust keeps drifting afterward.
    for (let ring = 0; ring < 2; ring += 1) {
      const age = t - INTRO_TIMING.supernovaAt - ring * .42;
      if (age >= 0 && age < 5.4) {
        const wave = age / 5.4;
        ctx.beginPath(); ctx.arc(cx, cy, wave * Math.max(introW, introH) * .8, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,255,255,${(1 - wave) * .55})`; ctx.lineWidth = 1.5 + 7 * (1 - wave); ctx.stroke();
      }
    }
    // Tiny orbit marks gather around the remnant during the identity reveal.
    if (t >= INTRO_TIMING.identityStart) {
      const symbols = ["∞", "⌘", "◌"], orbitR = 70 + Math.min(55, (t - INTRO_TIMING.identityStart) * 4);
      symbols.forEach((s, i) => { ctx.save(); ctx.translate(cx, cy); ctx.rotate(elapsed * .16 + i * 2.1); ctx.fillStyle = INTRO_CONFIG.colors.gold; ctx.font = "21px Cormorant Garamond, serif"; ctx.fillText(s, orbitR, 0); ctx.restore(); });
    }
    // Final light-speed streaks on invitation, capped by the same particle count.
    if (warp) introParticles.forEach((p) => { const a = p.angle + elapsed; const radius = ((p.radius * 1.5 + elapsed * 320) % (Math.max(introW, introH) * .8)); ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius * .5); ctx.lineTo(cx + Math.cos(a) * (radius + 22 + elapsed * 12), cy + Math.sin(a) * (radius + 22 + elapsed * 12) * .5); ctx.strokeStyle = `rgba(255,255,255,${.25 + Math.random() * .35})`; ctx.lineWidth = 1; ctx.stroke(); });
    ctx.globalCompositeOperation = "source-over";
    introFrame = requestAnimationFrame(introFrameDraw);
  }

  let lastIntroLine = "";
  function renderIntroLine(value) {
    if (value === lastIntroLine) return;
    lastIntroLine = value;
    introLine.replaceChildren();
    introLine.setAttribute("aria-label", value);
    [...value].forEach((character, index) => {
      const span = document.createElement("span"); span.className = "nebula-char";
      span.style.setProperty("--char-index", index);
      span.textContent = character === " " ? "\u00a0" : character;
      span.setAttribute("aria-hidden", "true"); introLine.append(span);
    });
  }
  function setIntroBeat(seconds) {
    introSkip.classList.toggle("visible", seconds >= 2);
    const line = seconds >= INTRO_TIMING.remnantStart && seconds < INTRO_TIMING.identityStart ? INTRO_CONFIG.copy.remnant : seconds >= INTRO_TIMING.collapseText && seconds < INTRO_TIMING.collapseEnd ? INTRO_CONFIG.copy.collapse : "";
    if (line !== lastIntroLine) { renderIntroLine(line); introLine.classList.toggle("line-show", Boolean(line)); }
    introTitle.classList.toggle("revealed", seconds >= INTRO_TIMING.titleReveal);
    introLearning.classList.toggle("revealed", seconds >= INTRO_TIMING.identityLine);
    introEnter.classList.toggle("visible", seconds >= INTRO_TIMING.invitation);
    introReplay.classList.toggle("visible", seconds >= INTRO_TIMING.finish);
    if (seconds >= INTRO_TIMING.finish) { introActive = false; cancelAnimationFrame(introFrame); }
  }

  function introClock(now) {
    if (!introActive) return;
    const seconds = (now - introStart) / 1000;
    setIntroBeat(seconds);
    if (seconds < INTRO_TIMING.finish) requestAnimationFrame(introClock);
  }
  function startIntro(staticMode = false) {
    intro.classList.remove("hidden", "warping"); introActive = true; introStart = performance.now();
    introReplay.classList.remove("visible"); introEnter.classList.remove("visible");
    if (staticMode || prefersStill.matches) { setIntroBeat(48); renderIntroLine("Every star starts as a cloud. And some of us are the leftover."); introLine.classList.add("line-show"); intro.classList.add("reduced-intro"); introActive = false; return; }
    intro.classList.remove("reduced-intro"); resizeIntro(); cancelAnimationFrame(introFrame);
    introFrame = requestAnimationFrame(introFrameDraw); requestAnimationFrame(introClock);
  }
  function enterPortfolio() {
    intro.classList.add("warping"); introEnter.disabled = true;
    // If the visitor enabled sound, accent the reveal and keep the sound state consistent.
    if (ambientGain && ambient && introAudio.getAttribute("aria-pressed") === "true") playSupernovaBoom();
    window.setTimeout(() => { intro.classList.add("hidden"); intro.hidden = true; document.querySelector("#beginButton").click(); }, prefersStill.matches ? 20 : 1000);
  }
  introSkip.addEventListener("click", enterPortfolio);
  introEnter.addEventListener("click", enterPortfolio);
  intro.addEventListener("click", (event) => {
    const invitationReady = intro.classList.contains("reduced-intro") || performance.now() - introStart >= INTRO_TIMING.invitation * 1000;
    if (invitationReady && !event.target.closest("button")) enterPortfolio();
  });
  introReplay.addEventListener("click", () => { intro.hidden = false; introEnter.disabled = false; startIntro(); });
  window.addEventListener("resize", resizeIntro, { passive: true });
  window.addEventListener("pointermove", (e) => { window.pointerX = e.clientX; window.pointerY = e.clientY; }, { passive: true });
  function playSupernovaBoom() {
    const now = ambient.currentTime;
    // A descending low tone supplies the sub-bass body of the opening shockwave.
    const boom = ambient.createOscillator(), boomEnvelope = ambient.createGain();
    boom.type = "sine"; boom.frequency.setValueAtTime(120, now); boom.frequency.exponentialRampToValueAtTime(30, now + 2.15);
    boomEnvelope.gain.setValueAtTime(.001, now); boomEnvelope.gain.exponentialRampToValueAtTime(.95, now + .04); boomEnvelope.gain.exponentialRampToValueAtTime(.001, now + 2.35);
    boom.connect(boomEnvelope); boomEnvelope.connect(ambientFilter); boom.start(now); boom.stop(now + 2.4);

    // Filtered, decaying noise adds a soft impact without using a recorded sample.
    const length = Math.floor(ambient.sampleRate * 1.25), buffer = ambient.createBuffer(1, length, ambient.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const noise = ambient.createBufferSource(), noiseFilter = ambient.createBiquadFilter(), noiseEnvelope = ambient.createGain();
    noise.buffer = buffer; noiseFilter.type = "lowpass"; noiseFilter.frequency.value = 150;
    noiseEnvelope.gain.setValueAtTime(.001, now); noiseEnvelope.gain.exponentialRampToValueAtTime(.72, now + .025); noiseEnvelope.gain.exponentialRampToValueAtTime(.001, now + 1.2);
    noise.connect(noiseFilter); noiseFilter.connect(noiseEnvelope); noiseEnvelope.connect(ambientFilter); noise.start(now); noise.stop(now + 1.25);

    // A quiet upper chime and filtered noise add a crystalline, reverb-like tail.
    const chime = ambient.createOscillator(), chimeFilter = ambient.createBiquadFilter(), chimeEnvelope = ambient.createGain();
    chime.type = "sine"; chime.frequency.setValueAtTime(740, now + .08); chime.frequency.exponentialRampToValueAtTime(1180, now + 2.8);
    chimeFilter.type = "highpass"; chimeFilter.frequency.value = 520;
    chimeEnvelope.gain.setValueAtTime(.001, now); chimeEnvelope.gain.linearRampToValueAtTime(.055, now + .22); chimeEnvelope.gain.exponentialRampToValueAtTime(.001, now + 2.9);
    chime.connect(chimeFilter); chimeFilter.connect(chimeEnvelope); chimeEnvelope.connect(ambientGain); chime.start(now); chime.stop(now + 3);
    const delay = ambient.createDelay(.5), echo = ambient.createGain();
    delay.delayTime.value = .19; echo.gain.value = .24;
    chimeEnvelope.connect(delay); delay.connect(echo); echo.connect(delay); delay.connect(ambientGain);
    const sparkleLength = Math.floor(ambient.sampleRate * 3), sparkleBuffer = ambient.createBuffer(1, sparkleLength, ambient.sampleRate);
    const sparkleData = sparkleBuffer.getChannelData(0);
    for (let i = 0; i < sparkleLength; i += 1) sparkleData[i] = (Math.random() * 2 - 1) * (1 - i / sparkleLength);
    const sparkle = ambient.createBufferSource(), sparkleFilter = ambient.createBiquadFilter(), sparkleEnvelope = ambient.createGain();
    sparkle.buffer = sparkleBuffer; sparkleFilter.type = "bandpass"; sparkleFilter.frequency.value = 2450; sparkleFilter.Q.value = .65;
    sparkleEnvelope.gain.setValueAtTime(.001, now); sparkleEnvelope.gain.linearRampToValueAtTime(.065, now + .12); sparkleEnvelope.gain.exponentialRampToValueAtTime(.001, now + 2.9);
    sparkle.connect(sparkleFilter); sparkleFilter.connect(sparkleEnvelope); sparkleEnvelope.connect(delay); sparkle.start(now); sparkle.stop(now + 3.05);
    window.setTimeout(() => { delay.disconnect(); echo.disconnect(); }, 4000);
  }

  function playNavigationWhoosh() {
    if (!ambient || introAudio.getAttribute("aria-pressed") !== "true" || ambient.state !== "running") return;
    const now = ambient.currentTime;
    const sweep = ambient.createOscillator(), band = ambient.createBiquadFilter(), envelope = ambient.createGain();
    sweep.type = "triangle"; sweep.frequency.setValueAtTime(230, now); sweep.frequency.exponentialRampToValueAtTime(82, now + .42);
    band.type = "bandpass"; band.frequency.setValueAtTime(620, now); band.frequency.exponentialRampToValueAtTime(250, now + .42); band.Q.value = .65;
    envelope.gain.setValueAtTime(.001, now); envelope.gain.linearRampToValueAtTime(.07, now + .055); envelope.gain.exponentialRampToValueAtTime(.001, now + .48);
    sweep.connect(band); band.connect(envelope); envelope.connect(ambientGain); sweep.start(now); sweep.stop(now + .5);
  }
  function toggleAmbientSound() {
    if (!ambient) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      ambient = new Audio();
      const master = ambient.createGain(); master.gain.value = 0;
      const limiter = ambient.createDynamicsCompressor();
      limiter.threshold.value = -10; limiter.knee.value = 8; limiter.ratio.value = 5; limiter.attack.value = .015; limiter.release.value = .28;
      master.connect(limiter); limiter.connect(ambient.destination);
      const lowPass = ambient.createBiquadFilter(); lowPass.type = "lowpass"; lowPass.frequency.value = 520; lowPass.Q.value = .55; lowPass.connect(master);
      ambientFilter = lowPass;
      // Original, generated sub-bass and resonant hum; no recorded sample is used.
      [
        { hz: 38, wave: "sine", volume: .42 },
        { hz: 38.4, wave: "sine", volume: .3 },
        { hz: 57, wave: "sine", volume: .24 },
        { hz: 76, wave: "sine", volume: .16 },
        { hz: 114, wave: "triangle", volume: .07 },
      ].forEach((voice) => {
        const oscillator = ambient.createOscillator(), level = ambient.createGain();
        oscillator.type = voice.wave; oscillator.frequency.value = voice.hz; level.gain.value = voice.volume;
        oscillator.connect(level); level.connect(lowPass); oscillator.start();
      });
      // A slow LFO opens and closes the filter to create a breathing, cinematic swell.
      const lfo = ambient.createOscillator(), lfoDepth = ambient.createGain();
      lfo.frequency.value = .075; lfoDepth.gain.value = 190; lfo.connect(lfoDepth); lfoDepth.connect(lowPass.frequency); lfo.start();
      ambientGain = master;
    }
    if (ambient.state === "suspended") ambient.resume();
    const on = introAudio.getAttribute("aria-pressed") !== "true";
    introAudio.setAttribute("aria-pressed", String(on)); introAudio.textContent = on ? "SOUND · ON" : "SOUND · OFF";
    introAudio.setAttribute("aria-label", on ? "Turn sound off" : "Turn sound on");
    if (siteSound) {
      siteSound.setAttribute("aria-pressed", String(on));
      siteSound.setAttribute("aria-label", on ? "Turn sound off" : "Turn sound on");
      siteSound.textContent = on ? "SOUND · ON" : "SOUND · OFF";
    }
    ambientGain.gain.setTargetAtTime(on ? .34 : 0, ambient.currentTime, .7);
    if (on) playSupernovaBoom();
  }
  introAudio.addEventListener("click", toggleAmbientSound);
  siteSound?.addEventListener("click", toggleAmbientSound);
  startIntro();

  // BEGINNER EDIT ZONE: change the short popup notes here to make them your own.
  const details = {
    who: ["A little about me", "I’m a first-year Computer Science and Engineering student at Anurag University. I’m at the start of my journey and enjoying the process of figuring out what I can make."],
    school: ["School years", "Nearly eight years at Keshava Reddy School gave me a strong foundation. Passing the Physics Olympiad in 9th standard strengthened my interest in physics."],
    college: ["Junior college", "At Narayana Junior College, I prepared for AINSAT in 11th standard. The experience taught me to value consistent preparation."],
    university: ["What I’m learning now", "At Anurag University, I’m studying Python, core programming fundamentals, and problem-solving. I want to use these foundations to build real projects from scratch."],
    ssc: ["A school milestone", "I scored 593 out of 600 in SSC at Keshava Reddy School."],
    olympiad: ["Physics Olympiad", "I passed the Physics Olympiad in 9th standard, conducted by the Indian Olympiad Union."],
    ainsat: ["AINSAT", "I took the All India Narayana Scholarship and Aptitude Test in 11th standard."],
    degree: ["Studying Computer Science", "I’m a first-year B.Tech CSE student at Anurag University."],
    languages: ["Learning to code", "I’m learning Python, C, HTML and CSS."],
    quantum: ["A first research paper", "I’m planning my first research paper on a quantum computing topic."],
    project: ["A project-sharing idea", "I’m planning a website where anyone can save and share their projects."],
    future: ["A direction I care about", "I want to become a software developer who also does real research."],
    python: ["Python", "I’m learning Python as part of my first steps in programming."],
    c: ["C", "Learning C helps me understand how programs are structured and how core programming ideas work."],
    html: ["HTML", "I used HTML to build my first website."],
    css: ["CSS", "I’m learning CSS alongside HTML to style the pages I make."],
  };
  const icons = {
    who: "✧", school: "✧", college: "◈", university: "⌘", ssc: "✧", olympiad: "⌬", ainsat: "◈",
    degree: "⌂", languages: "&lt;/&gt;", quantum: "⌬", project: "↗", future: "✳", python: "Py", c: "C", html: "&lt;&gt;", css: "✳",
  };

  const welcome = document.querySelector("#welcome");
  const story = document.querySelector("#story");
  const beginButton = document.querySelector("#beginButton");
  const brandHome = document.querySelector("#brandHome");
  const chapters = [...document.querySelectorAll(".chapter")];
  // Build section counters from the existing eyebrow copy; the original label remains intact.
  chapters.forEach((chapter, index) => {
    const label = chapter.querySelector(".eyebrow");
    if (!label) return;
    const source = label.textContent.trim();
    const split = source.match(/^\d+\s*\/\s*(.*)$/);
    const meta = document.createElement("div");
    meta.className = "section-meta";
    const counter = document.createElement("span");
    counter.className = "section-count";
    counter.textContent = `[ ${String(index + 1).padStart(2, "0")} / ${String(chapters.length).padStart(2, "0")} ]`;
    const title = document.createElement("span");
    title.className = "section-name";
    title.classList.add("section-type-label");
    const sectionTitle = split ? split[1] : source;
    title.dataset.typeText = sectionTitle;
    title.setAttribute("aria-label", sectionTitle);
    title.textContent = "";
    meta.append(counter, title);
    label.replaceWith(meta);
  });

  // Word spans retain the exact text in an aria-label while allowing scroll-linked illumination.
  document.querySelectorAll(".lead:not(.hero-lead), .body-copy:not(.hero-bio), .section-intro, .future-quote > p").forEach((paragraph) => {
    if (!paragraph.textContent.trim()) return;
    const original = paragraph.textContent;
    paragraph.setAttribute("aria-label", original);
    paragraph.classList.add("scrub-copy");
    paragraph.replaceChildren(...original.split(/(\s+)/).map((part) => {
      if (!part || /^\s+$/.test(part)) return document.createTextNode(part);
      const word = document.createElement("span"); word.className = "scrub-word"; word.textContent = part; return word;
    }));
  });

  // Headline word masks animate on entry. Text nodes are wrapped without changing their copy.
  document.querySelectorAll(".display-title, .section-title, .ending-heading, .future-quote h2, .jobs-title, .welcome-center h1").forEach((heading) => {
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    let wordIndex = 0;
    nodes.forEach((node) => {
      if (!node.nodeValue.trim()) return;
      const fragment = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach((part) => {
        if (!part || /^\s+$/.test(part)) { fragment.append(document.createTextNode(part)); return; }
        const mask = document.createElement("span"); mask.className = "headline-mask";
        const word = document.createElement("span"); word.className = "headline-word"; word.textContent = part;
        word.style.setProperty("--word-index", wordIndex++);
        mask.append(word); fragment.append(mask);
      });
      node.replaceWith(fragment);
    });
    heading.classList.add("kinetic-heading");
  });

  const dotsHost = document.querySelector("#progressDots");
  const number = document.querySelector("#chapterNumber");
  const total = document.querySelector("#chapterTotal");
  const dialog = document.querySelector("#detailDialog");
  const dialogTitle = document.querySelector("#dialogTitle");
  const dialogText = document.querySelector("#dialogText");
  const dialogIcon = document.querySelector("#dialogIcon");
  const dialogDeliverables = document.querySelector("#dialogDeliverables");
  const nowCards = [...document.querySelectorAll(".now-card")];
  let expandedNowCard = null;
  let dialogCloseTimer = 0;
  const signature = document.querySelector(".ending");
  const replaySignature = document.querySelector("#replaySignature");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0;

  // Wikimedia Commons portraits accompany the sourced archive quotations.

  // Short attributed quotations keep the archive focused; each source link opens the original context.
  const fieldReferences = {
    jobs: { index:"01", name:"STEVE JOBS", alt:"Steve Jobs beside an Apple Macintosh computer, 1984", image:"https://commons.wikimedia.org/wiki/Special:FilePath/Steve_Jobs_%28Apple_computer%29_%28LOC%29.jpg?width=1500", photoSource:"https://commons.wikimedia.org/wiki/File:Steve_Jobs_(Apple_computer)_(LOC).jpg", quote:"Design is not just what it looks like and feels like. Design is how it works.", quoteBy:"STEVE JOBS · 2003", quoteSource:"https://www.nytimes.com/2003/11/30/magazine/the-guts-of-a-new-machine.html", takeaway:"On my first pages, clarity is part of the engineering—not a final coat of paint." },
    musk: { index:"02", name:"ELON MUSK", alt:"Elon Musk at the Tesla Grand Opening in Menlo Park, 2008", image:"https://commons.wikimedia.org/wiki/Special:FilePath/Elon_Musk_(33377877458).jpg?width=1800", photoSource:"https://commons.wikimedia.org/wiki/File:Elon_Musk_(33377877458).jpg", photoCredit:"PHOTO · DANIEL OBERHAUS / WIKIMEDIA COMMONS · CC BY 2.0 ↗", quote:"If you are trying to break new ground and be really innovative…", quoteBy:"ELON MUSK · AMERICAN PHYSICAL SOCIETY INTERVIEW", quoteSource:"https://www.aps.org/apsnews/2013/10/profiles-in-versatility", takeaway:"While learning C, I want to reason from what the program and memory actually do." },
    altman: { index:"03", name:"SAM ALTMAN", alt:"Sam Altman wearing a Loopt shirt", image:"https://commons.wikimedia.org/wiki/Special:FilePath/Sam_altman_wearing_a_Loopt-Shirt.webp?width=1500", photoSource:"https://commons.wikimedia.org/wiki/File:Sam_altman_wearing_a_Loopt-Shirt.webp", quote:"It’s important to ship early and often.", quoteBy:"SAM ALTMAN · STANFORD eCORNER", quoteSource:"https://ecorner.stanford.edu/wp-content/uploads/sites/2/2024/05/is-developing-ai-worth-the-money-transcript-2.pdf", takeaway:"I can bring a research idea closer to people by making a small thing they can try." },
    zuckerberg: { index:"04", name:"MARK ZUCKERBERG", alt:"Mark Zuckerberg photographed in 2009", image:"https://commons.wikimedia.org/wiki/Special:FilePath/Mark_Zuckerberg.jpg?width=1500", photoSource:"https://commons.wikimedia.org/wiki/File:Mark_Zuckerberg.jpg", quote:"Move fast and break things.", quoteBy:"MARK ZUCKERBERG · FACEBOOK S-1 LETTER", quoteSource:"https://techcrunch.com/2012/02/01/facebook-ipo-letter/", takeaway:"For my project-sharing idea, I want to ship a small version and learn from how it is used." },
    kothari: { index:"05", name:"TANAY KOTHARI", alt:"Tanay Kothari, founder of Wispr Flow", image:"https://cdn.prod.website-files.com/69d6c67cfedbaef7640adffa/69d6c67cfedbaef7640ae5d7_tanay-cut%20%281%29.webp", photoSource:"https://tanaykothari.com/", quote:"My main vision with Wispr Flow is to build Jarvis, straight out of Iron Man.", quoteBy:"TANAY KOTHARI · MONEYCONTROL INTERVIEW", quoteSource:"https://www.moneycontrol.com/news/business/startup/in-search-of-ironman-s-jarvis-why-wisprflow-s-tanay-kothari-wants-voice-to-replace-the-keyboard-13760781.html", takeaway:"His voice-first ambition reminds me to notice friction before deciding what my own project should do." },
    alexander: { index:"06", name:"ALEXANDER THE GREAT", alt:"Alexander the Great depicted in a detail from the Alexander Mosaic", image:"https://commons.wikimedia.org/wiki/Special:FilePath/Alexander_the_Great_cropped.png?width=1500", photoSource:"https://commons.wikimedia.org/wiki/File:Alexander_the_Great_cropped.png", quote:"I would rather excel in my acquaintance with the best things than in power.", quoteBy:"A LETTER ATTRIBUTED TO ALEXANDER · PRESERVED BY PLUTARCH", quoteSource:"https://assets.cambridge.org/97805218/17455/excerpt/9780521817455_excerpt.pdf", takeaway:"Before a research project or future hackathon, I want preparation to make bold attempts more thoughtful." },
  };
  const fieldImage = document.querySelector("#fieldReferenceImage");
  const fieldIndex = document.querySelector("#fieldIndex");
  const fieldName = document.querySelector("#fieldPersonName");
  const fieldQuote = document.querySelector("#fieldQuote");
  const fieldQuoteSource = document.querySelector("#fieldQuoteSource");
  const fieldTakeaway = document.querySelector("#fieldTakeaway");
  const fieldSource = document.querySelector("#fieldSource");
  const fieldPhotoSource = document.querySelector("#fieldPhotoSource");
  const fieldStage = document.querySelector("#archiveViews");
  const fieldCards = [...document.querySelectorAll("[data-person]")];
  const archiveTabs = [...document.querySelectorAll("[data-archive-select]")];
  const archiveViews = [...document.querySelectorAll("[data-archive-view]")];
  const archiveProgressFill = document.querySelector("#archiveProgressFill");
  const archivePeople = [["jobs", "zuckerberg", "kothari"], ["musk", "altman", "alexander"]];

  function replayArchiveMotion() {
    fieldStage.classList.remove("archive-transition");
    void fieldStage.offsetWidth;
    fieldStage.classList.add("archive-transition");
  }

  function showFieldReference(key) {
    const entry = fieldReferences[key];
    if (!entry) return;
    fieldStage.querySelectorAll(".archive-image-ghost").forEach((ghost) => ghost.remove());
    const oldImage = fieldImage.cloneNode(true);
    oldImage.removeAttribute("id");
    oldImage.classList.add("archive-image-ghost");
    oldImage.setAttribute("aria-hidden", "true");
    fieldImage.before(oldImage);
    window.setTimeout(() => oldImage.remove(), 850);
    fieldCards.forEach((card) => {
      const active = card.dataset.person === key;
      card.classList.toggle("is-selected", active);
      card.setAttribute("aria-pressed", String(active));
    });
    fieldImage.src = entry.image;
    fieldImage.alt = entry.alt;
    fieldName.textContent = entry.name;
    fieldIndex.textContent = `${entry.index} — 06`;
    const quoteWords = entry.quote.split(/\s+/);
    const quoteLines = [];
    for (let i = 0; i < quoteWords.length; i += 6) quoteLines.push(quoteWords.slice(i, i + 6).join(" "));
    fieldQuote.setAttribute("aria-label", entry.quote);
    fieldQuote.replaceChildren(...quoteLines.map((line, index) => {
      const mask = document.createElement("span");
      mask.className = "archive-quote-line";
      const wordLine = document.createElement("span");
      wordLine.textContent = `${index === 0 ? "“" : ""}${line}${index === quoteLines.length - 1 ? "”" : ""}`;
      wordLine.style.setProperty("--line-index", index);
      mask.append(wordLine);
      return mask;
    }));
    fieldQuoteSource.textContent = entry.quoteBy;
    fieldTakeaway.textContent = entry.takeaway;
    fieldSource.href = entry.quoteSource;
    fieldSource.hidden = !entry.quoteSource;
    fieldPhotoSource.href = entry.photoSource || "#";
    fieldPhotoSource.textContent = entry.photoCredit || "IMAGE CREDIT ↗";
    fieldPhotoSource.hidden = !entry.photoSource;
    replayArchiveMotion();
  }

  function setArchiveView(index, selectFirst = true) {
    const next = Math.max(0, Math.min(1, Number(index)));
    archiveTabs.forEach((tab, tabIndex) => {
      const active = tabIndex === next;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    archiveViews.forEach((view, viewIndex) => {
      const active = viewIndex === next;
      view.classList.toggle("is-active", active);
      view.setAttribute("aria-hidden", String(!active));
      view.inert = !active;
    });
    archiveProgressFill.style.transform = `scaleX(${next ? 1 : .5})`;
    if (selectFirst) showFieldReference(archivePeople[next][0]);
  }
  archiveTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => setArchiveView(index));
    tab.addEventListener("keydown", (event) => {
      let next = index;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % archiveTabs.length;
      else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + archiveTabs.length) % archiveTabs.length;
      else return;
      event.preventDefault(); setArchiveView(next); archiveTabs[next].focus();
    });
  });
  fieldCards.forEach((card) => card.addEventListener("click", () => {
    const key = card.dataset.person;
    setArchiveView(archivePeople[1].includes(key) ? 1 : 0, false);
    showFieldReference(key);
  }));
  if (window.matchMedia("(hover: hover)").matches) {
    fieldCards.forEach((card) => card.addEventListener("pointerenter", () => showFieldReference(card.dataset.person)));
  }
  showFieldReference("jobs");
  document.querySelectorAll("[data-go-next]").forEach((button) => button.addEventListener("click", () => {
    const parentChapter = button.closest(".chapter");
    showChapter(chapters.indexOf(parentChapter) + 1);
  }));
  const sectionTypeFrames = new WeakMap();
  nowCards.forEach((card) => {
    card.setAttribute("aria-haspopup", "dialog");
    card.setAttribute("aria-expanded", "false");
  });

  function closeDetailDialog() {
    if (!dialog.open) return;
    if (reducedMotion.matches) { dialog.close(); return; }
    dialog.classList.add("is-closing");
    window.clearTimeout(dialogCloseTimer);
    dialogCloseTimer = window.setTimeout(() => {
      dialog.classList.remove("is-closing");
      dialog.close();
    }, 190);
  }

  // Type the current chapter label independently of scrolling; re-entry restarts it cleanly.
  function playSectionType(index, forceRestart = false) {
    const label = chapters[index]?.querySelector(".section-type-label");
    if (!label) return;
    if (label.classList.contains("is-typing") && !forceRestart) return;
    const previousFrame = sectionTypeFrames.get(label);
    if (previousFrame) cancelAnimationFrame(previousFrame);
    const text = label.dataset.typeText;
    label.replaceChildren();
    label.classList.remove("is-typing", "type-finished");
    if (reducedMotion.matches) { label.textContent = text; return; }
    label.classList.add("is-typing");
    const output = document.createTextNode("");
    const cursor = document.createElement("span");
    cursor.className = "type-cursor";
    cursor.setAttribute("aria-hidden", "true");
    label.append(output, cursor);
    let position = 0;
    let lastTick = performance.now();
    const step = (now) => {
      if (now - lastTick >= 32) {
        output.appendData(text[position++]);
        lastTick = now;
        if (position >= text.length) {
          label.classList.remove("is-typing");
          label.classList.add("type-finished");
          cursor.classList.add("cursor-done");
          window.setTimeout(() => cursor.remove(), 700);
          return;
        }
      }
      sectionTypeFrames.set(label, requestAnimationFrame(step));
    };
    sectionTypeFrames.set(label, requestAnimationFrame(step));
  }

  // Set the chapter total from the markup so adding a chapter stays straightforward.
  total.textContent = String(chapters.length).padStart(2, "0");

  // Build accessible progress links for the vertically stacked chapters.
  chapters.forEach((chapter, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "progress-dot";
    dot.dataset.label = chapter.dataset.title;
    dot.setAttribute("aria-label", `Go to chapter ${index + 1}: ${chapter.dataset.title}`);
    if (index === 0) dot.setAttribute("aria-current", "step");
    dot.addEventListener("click", () => showChapter(index));
    dotsHost.append(dot);
    chapter.setAttribute("aria-hidden", "false");
    chapter.removeAttribute("inert");
  });
  const dots = [...dotsHost.querySelectorAll("button")];

  // Scroll to a chapter and keep the counter and progress dots in sync.
  function showChapter(index) {
    if (index < 0 || index >= chapters.length) return;
    playSectionType(index, true);
    enterChapter(index);
    chapters[index].scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "start" });
    chapters[index].focus({ preventScroll: true });
    if (chapters[index] === signature && !signature.classList.contains("signature-drawn")) playSignature();
  }

  function updateChapterIndicator(index) {
    current = index;
    number.textContent = String(index + 1).padStart(2, "0");
    chapters.forEach((chapter, chapterIndex) => chapter.classList.toggle("active", chapterIndex === index));
    dots.forEach((dot, dotIndex) => {
      if (dotIndex === index) dot.setAttribute("aria-current", "step");
      else dot.removeAttribute("aria-current");
    });
  }

  function enterChapter(index) {
    if (index === current) return;
    current = index;
    updateChapterIndicator(index);
    playNavigationWhoosh();
    if (chapters[index].classList.contains("archive-chapter")) replayArchiveMotion();
    if (chapters[index] === signature) playSignature();
    else signature.classList.remove("signature-drawn");
  }

  // A narrow center band avoids rapid chapter changes and the old blink-on-scroll effect.
  const chapterObserver = new IntersectionObserver((entries) => {
    const entering = entries.filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (entering) enterChapter(chapters.indexOf(entering.target));
  }, { rootMargin: "-42% 0px -42% 0px", threshold: .01 });
  chapters.forEach((chapter) => chapterObserver.observe(chapter));

  // A tiny visible edge is enough to start typing; the RAF finishes without more scrolling.
  const sectionTypeObserver = new IntersectionObserver((entries) => {
    if (document.body.classList.contains("is-welcome")) return;
    entries.forEach((entry) => {
      if (entry.isIntersecting) playSectionType(chapters.indexOf(entry.target));
    });
  }, { threshold: .01, rootMargin: "0px" });
  chapters.forEach((chapter) => sectionTypeObserver.observe(chapter));

  // Kinetic headline entrance: GPU-only transforms, with a small per-word stagger.
  const headingObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("headline-shown");
      observer.unobserve(entry.target);
    });
  }, { threshold: .15, rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".kinetic-heading").forEach((heading) => headingObserver.observe(heading));

  // Draw the remaining hand-sketched SVG marginalia as chapters enter view.
  const drawingObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-drawn");
      observer.unobserve(entry.target);
    });
  }, { threshold: .12, rootMargin: "0px 0px -5% 0px" });
  document.querySelectorAll(".marginalia-draw").forEach((element) => drawingObserver.observe(element));

  // Narrative illumination remains tied to scroll; section labels use the independent typewriter above.
  const scrubParagraphs = [...document.querySelectorAll(".scrub-copy:not(.type-callout):not(.ending-quote)")];
  let scrubFrame = 0;
  function updateScrub() {
    scrubFrame = 0;
    const vh = window.innerHeight;
    scrubParagraphs.forEach((paragraph) => {
      const rect = paragraph.getBoundingClientRect();
      const span = Math.max(vh * .55, rect.height);
      const progress = Math.max(0, Math.min(1, (vh * .82 - rect.top) / span));
      const words = paragraph.querySelectorAll(".scrub-word");
      words.forEach((word, index) => {
        const local = Math.max(0, Math.min(1, progress * (words.length + 6) - index));
        const intensity = .22 + local * .78;
        word.style.opacity = intensity.toFixed(3);
        const gray = Math.round(56 + local * 199);
        word.style.color = `rgb(${gray}, ${gray}, ${gray})`;
      });
    });

    // A small, clamped parallax offset adds depth without moving large layers.
  }
  function queueScrub() { if (!scrubFrame) scrubFrame = requestAnimationFrame(updateScrub); }
  window.addEventListener("scroll", queueScrub, { passive: true });
  window.addEventListener("resize", queueScrub, { passive: true });
  queueScrub();

  function playSignature() {
    signature.classList.remove("signature-drawn");
    signature.classList.remove("pulse-replaying");
    // Restart the CSS stroke animation after each visit or replay button click.
    void signature.offsetWidth;
    signature.classList.add("signature-drawn");
    signature.classList.add("pulse-replaying");
    window.setTimeout(() => signature.classList.remove("pulse-replaying"), 1900);
    if (introAudio.getAttribute("aria-pressed") === "true") playSupernovaBoom();
    // Small DOM particles travel outward from the center of the living-world mark.
    const mark = document.querySelector("#bluenbeigeSignature");
    mark.querySelectorAll(".pulse-burst").forEach((particle) => particle.remove());
    if (!reducedMotion.matches) {
      for (let index = 0; index < 18; index += 1) {
        const particle = document.createElement("i");
        const angle = (Math.PI * 2 * index) / 18 + Math.random() * .2;
        const distance = 45 + Math.random() * 70;
        particle.className = "pulse-burst";
        particle.style.setProperty("--tx", `${Math.cos(angle) * distance}px`);
        particle.style.setProperty("--ty", `${Math.sin(angle) * distance}px`);
        particle.style.setProperty("--particle-size", `${2 + Math.random() * 2}px`);
        mark.append(particle);
        particle.addEventListener("animationend", () => particle.remove(), { once: true });
      }
    }
  }

  // The welcome cover reveals the portfolio with a short, soft zoom-through.
  beginButton.addEventListener("click", () => {
    document.body.classList.add("is-entering");
    document.body.classList.remove("is-welcome");
    story.removeAttribute("aria-hidden");
    story.removeAttribute("inert");
    playSectionType(0, true);
    window.setTimeout(() => {
      welcome.hidden = true;
      chapters[0].focus({ preventScroll: true });
    }, reducedMotion.matches ? 20 : 680);
  });

  // The brand returns to the first chapter without taking the visitor out of scroll mode.
  brandHome.addEventListener("click", (event) => {
    event.preventDefault();
    showChapter(0);
  });

  document.querySelectorAll(".next-trigger").forEach((button) => button.addEventListener("click", () => showChapter(current + 1)));
  replaySignature.addEventListener("click", playSignature);

  // Escape closes the detail panel; normal browser keys keep their native scroll behavior.
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && dialog.open) closeDetailDialog();
  });
  dialog.addEventListener("cancel", (event) => { event.preventDefault(); closeDetailDialog(); });

  // Every detail trigger points to a short editable note in the details object above.
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-detail]");
    if (!trigger) return;
    const item = details[trigger.dataset.detail];
    if (!item) return;
    if (trigger.matches(".now-card")) {
      nowCards.forEach((card) => card.setAttribute("aria-expanded", String(card === trigger)));
      expandedNowCard = trigger;
    }
    dialogTitle.textContent = item[0];
    dialogText.textContent = item[1];
    dialogIcon.innerHTML = icons[trigger.dataset.detail] || "✧";
    const deliverables = {
      degree: ["Core CSE coursework", "Foundations for future projects"],
      languages: ["Python and C practice", "HTML and CSS page experiments"],
      quantum: ["Choose a focused quantum topic", "Plan early research and reading"],
      project: ["Save personal projects", "Share work with other learners"],
    }[trigger.dataset.detail];
    dialogDeliverables.replaceChildren();
    dialogDeliverables.hidden = !deliverables;
    (deliverables || []).forEach((text) => { const li = document.createElement("li"); li.textContent = text; dialogDeliverables.append(li); });
    window.clearTimeout(dialogCloseTimer);
    dialog.classList.remove("is-closing");
    if (!dialog.open) dialog.showModal();
  });
  document.querySelector("#dialogClose").addEventListener("click", closeDetailDialog);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeDetailDialog();
  });
  dialog.addEventListener("close", () => {
    dialog.classList.remove("is-closing");
    if (expandedNowCard) expandedNowCard.setAttribute("aria-expanded", "false");
    expandedNowCard = null;
  });

  document.querySelector("#year").textContent = new Date().getFullYear();

  // A small canvas starfield: capped for mobile, device-pixel-ratio, and battery-friendly motion.
  const canvas = document.querySelector("#starfield");
  const ctx = canvas.getContext("2d", { alpha: true });
  const cursorGlow = document.querySelector(".cursor-glow");
  const pointer = { x: innerWidth * .5, y: innerHeight * .5, active: false };
  let stars = [];
  let width = 0;
  let height = 0;
  let frame = 0;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = innerWidth;
    height = innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = reducedMotion.matches ? 22 : Math.min(54, Math.max(22, Math.round(width * height / 26000)));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.15 + .35,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * .0007 + .0002,
      driftX: (Math.random() - .5) * .00065,
      driftY: (Math.random() - .5) * .00045,
    }));
  }

  function drawStars(now) {
    ctx.clearRect(0, 0, width, height);
    stars.forEach((star) => {
      if (!reducedMotion.matches) {
        star.x = (star.x + star.driftX + width) % width;
        star.y = (star.y + star.driftY + height) % height;
      }
      const twinkle = reducedMotion.matches ? .34 : .18 + (Math.sin(now * star.speed + star.phase) + 1) * .16;
      const shiftX = pointer.active ? (pointer.x - width / 2) * .006 : 0;
      const shiftY = pointer.active ? (pointer.y - height / 2) * .006 : 0;
      ctx.beginPath();
      ctx.arc(star.x + shiftX, star.y + shiftY, star.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(244, 241, 234, ${twinkle})`;
      ctx.fill();
    });
    // Reduced-motion mode paints a still sky once instead of running an animation loop.
    if (!reducedMotion.matches) frame = requestAnimationFrame(drawStars);
  }

  window.addEventListener("resize", resizeCanvas, { passive: true });
  window.addEventListener("pointermove", (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
    document.body.classList.add("pointer-ready");
  }, { passive: true });
  window.addEventListener("pointerout", (event) => {
    if (!event.relatedTarget) {
      pointer.active = false;
      document.body.classList.remove("pointer-ready");
    }
  });
  reducedMotion.addEventListener?.("change", () => {
    cancelAnimationFrame(frame);
    resizeCanvas();
    frame = requestAnimationFrame(drawStars);
  });
  resizeCanvas();
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(drawStars);
})();
