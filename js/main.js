/* =========================================================
   Magical Birthday — interactions
   ========================================================= */

(() => {
  const cfg = window.BIRTHDAY_CONFIG || {};
  const name = cfg.herName || "Friend";

  // ---------- Apply config to DOM ----------
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };

  document.title = `Happy Birthday ${name} ✨`;
  setText("hero-name", name);
  const easterMsg = document.getElementById("easter-message");
  if (easterMsg) {
    easterMsg.textContent = `You found the bonus surprise, ${name} — because you're worth every extra sparkle.`;
  }
  const heroName = document.getElementById("hero-name");
  if (heroName) heroName.dataset.text = name;
  setText("hero-tagline", cfg.heroTagline || "");
  setText("gift-title", cfg.giftMessage?.title || "For You");
  setText("gift-body", cfg.giftMessage?.body || "");
  setText("cake-wish-text", cfg.cakeWish || "Make a wish!");
  setText("letter-greeting", cfg.letter?.greeting || `Dear ${name},`);
  setText("letter-signoff", cfg.letter?.signoff || "With love,");
  setText("letter-signature", cfg.letter?.signature || "✨");
  setText("closing-line", cfg.closingLine || "");
  setText("finale-name", name);
  setText("egg-hint", cfg.easterEggHint || "");

  const letterBody = document.getElementById("letter-body");
  if (letterBody && cfg.letter?.paragraphs) {
    letterBody.innerHTML = cfg.letter.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ---------- Confetti helpers ----------
  const pastel = ["#f9a8d4", "#e9d5ff", "#fda4af", "#c4b5fd", "#fbcfe8", "#fff", "#f5d0fe"];

  function burstConfetti(opts = {}) {
    if (typeof confetti !== "function") return;
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.65 },
      colors: pastel,
      ...opts,
    });
  }

  function cannonConfetti() {
    if (typeof confetti !== "function") return;
    const end = Date.now() + 800;
    (function frame() {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors: pastel,
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors: pastel,
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  }

  // Hero load burst
  window.addEventListener("load", () => {
    setTimeout(() => {
      burstConfetti({ particleCount: 160, spread: 90, origin: { y: 0.4 } });
      setTimeout(() => burstConfetti({ particleCount: 80, spread: 120, startVelocity: 35 }), 250);
    }, 400);
  });

  document.getElementById("finale-confetti")?.addEventListener("click", () => {
    cannonConfetti();
    burstConfetti({ particleCount: 200, spread: 100 });
  });

  // ---------- Glitter cursor trail ----------
  const glitterLayer = document.getElementById("glitter-layer");
  let lastGlitter = 0;

  document.addEventListener("pointermove", (e) => {
    if (!glitterLayer) return;
    const now = performance.now();
    if (now - lastGlitter < 28) return;
    lastGlitter = now;

    const spark = document.createElement("span");
    spark.className = "glitter-spark";
    const size = 4 + Math.random() * 6;
    spark.style.width = `${size}px`;
    spark.style.height = `${size}px`;
    spark.style.left = `${e.clientX + (Math.random() * 10 - 5)}px`;
    spark.style.top = `${e.clientY + (Math.random() * 10 - 5)}px`;
    spark.style.background = `radial-gradient(circle, #fff 0%, ${pastel[Math.floor(Math.random() * pastel.length)]} 45%, transparent 70%)`;
    glitterLayer.appendChild(spark);
    setTimeout(() => spark.remove(), 700);
  });

  // ---------- Falling petals / stars ----------
  const petalsCanvas = document.getElementById("petals-canvas");
  const pCtx = petalsCanvas?.getContext("2d");
  const petals = [];
  const isCompact = window.matchMedia("(max-width: 640px), (pointer: coarse)").matches;
  const petalCount = isCompact ? 22 : 42;

  function resizePetals() {
    if (!petalsCanvas) return;
    petalsCanvas.width = window.innerWidth;
    petalsCanvas.height = window.innerHeight;
  }

  function initPetals() {
    petals.length = 0;
    for (let i = 0; i < petalCount; i++) {
      petals.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: 3 + Math.random() * 7,
        speed: 0.35 + Math.random() * 0.9,
        drift: -0.4 + Math.random() * 0.8,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.04,
        type: Math.random() > 0.45 ? "petal" : "star",
        alpha: 0.35 + Math.random() * 0.45,
        color: pastel[Math.floor(Math.random() * pastel.length)],
      });
    }
  }

  function drawPetals() {
    if (!pCtx || !petalsCanvas) return;
    pCtx.clearRect(0, 0, petalsCanvas.width, petalsCanvas.height);
    for (const p of petals) {
      p.y += p.speed;
      p.x += p.drift + Math.sin(p.y * 0.01) * 0.3;
      p.rot += p.rotSpeed;
      if (p.y > petalsCanvas.height + 20) {
        p.y = -20;
        p.x = Math.random() * petalsCanvas.width;
      }
      pCtx.save();
      pCtx.translate(p.x, p.y);
      pCtx.rotate(p.rot);
      pCtx.globalAlpha = p.alpha;
      pCtx.fillStyle = p.color;
      if (p.type === "petal") {
        pCtx.beginPath();
        pCtx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
        pCtx.fill();
      } else {
        drawStar(pCtx, 0, 0, 5, p.r, p.r * 0.45);
      }
      pCtx.restore();
    }
    requestAnimationFrame(drawPetals);
  }

  function drawStar(ctx, cx, cy, spikes, outer, inner) {
    let rot = (Math.PI / 2) * 3;
    let x = cx;
    let y = cy;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outer);
    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * outer;
      y = cy + Math.sin(rot) * outer;
      ctx.lineTo(x, y);
      rot += step;
      x = cx + Math.cos(rot) * inner;
      y = cy + Math.sin(rot) * inner;
      ctx.lineTo(x, y);
      rot += step;
    }
    ctx.lineTo(cx, cy - outer);
    ctx.closePath();
    ctx.fill();
  }

  resizePetals();
  initPetals();
  drawPetals();
  window.addEventListener("resize", () => {
    resizePetals();
  });

  // ---------- Parallax (mouse + Android/iOS gyro + touch) ----------
  const parallaxLayer = document.getElementById("parallax-layer");
  const floatItems = [];
  const floatEmojis = ["🎈", "✨", "⭐", "🎈", "🌟", "✨", "🎈", "⭐", "💫", "🎈"];

  if (parallaxLayer) {
    const floatCount = isCompact ? 8 : 14;
    for (let i = 0; i < floatCount; i++) {
      const el = document.createElement("div");
      const kind = i % 3 === 0 ? "balloon" : i % 3 === 1 ? "sparkle" : "star";
      el.className = `float-item float-${kind}`;
      const inner = document.createElement("span");
      inner.className = "float-item-inner";
      inner.textContent = floatEmojis[i % floatEmojis.length];
      inner.style.animationDelay = `${-Math.random() * 4}s`;
      el.appendChild(inner);
      el.style.left = `${5 + Math.random() * 90}%`;
      el.style.top = `${5 + Math.random() * 90}%`;
      el.style.opacity = String(0.35 + Math.random() * 0.45);
      parallaxLayer.appendChild(el);
      floatItems.push({
        el,
        depth: 0.02 + Math.random() * 0.06,
      });
    }
  }

  let targetX = 0;
  let targetY = 0;
  let smoothX = 0;
  let smoothY = 0;
  let gyroEnabled = false;
  let baseBeta = null;
  let baseGamma = null;
  let sensorsStarted = false;
  const isAndroid = /Android/i.test(navigator.userAgent || "");

  function clampTilt(v, max = 1) {
    return Math.max(-max, Math.min(max, v));
  }

  function screenAngle() {
    if (screen.orientation && typeof screen.orientation.angle === "number") {
      return screen.orientation.angle;
    }
    return typeof window.orientation === "number" ? window.orientation : 0;
  }

  function setTilt(x, y) {
    targetX = clampTilt(x);
    targetY = clampTilt(y);
  }

  // Desktop mouse fallback
  document.addEventListener("pointermove", (e) => {
    if (gyroEnabled || e.pointerType === "touch") return;
    setTilt(
      (e.clientX / window.innerWidth - 0.5) * 2,
      (e.clientY / window.innerHeight - 0.5) * 2
    );
  });

  // Touch-drag fallback (helps when Android blocks sensors on file://)
  let touchParallax = false;
  let touchStartX = 0;
  let touchStartY = 0;
  let touchBaseX = 0;
  let touchBaseY = 0;

  window.addEventListener(
    "touchstart",
    (e) => {
      if (gyroEnabled || !e.touches[0]) return;
      touchParallax = true;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchBaseX = targetX;
      touchBaseY = targetY;
    },
    { passive: true }
  );

  window.addEventListener(
    "touchmove",
    (e) => {
      if (gyroEnabled || !touchParallax || !e.touches[0]) return;
      const dx = (e.touches[0].clientX - touchStartX) / window.innerWidth;
      const dy = (e.touches[0].clientY - touchStartY) / window.innerHeight;
      setTilt(touchBaseX + dx * 2.4, touchBaseY + dy * 2.4);
    },
    { passive: true }
  );

  window.addEventListener(
    "touchend",
    () => {
      touchParallax = false;
    },
    { passive: true }
  );

  function onDeviceOrientation(e) {
    // Android Chrome is more reliable with DeviceMotion gravity
    if (isAndroid) return;

    let beta = e.beta;
    let gamma = e.gamma;
    if (beta == null || gamma == null) return;

    const angle = screenAngle();
    if (angle === 90) {
      const t = beta;
      beta = -gamma;
      gamma = t;
    } else if (angle === -90 || angle === 270) {
      const t = beta;
      beta = gamma;
      gamma = -t;
    } else if (angle === 180) {
      beta = -beta;
      gamma = -gamma;
    }

    gyroEnabled = true;
    if (baseBeta == null) {
      baseBeta = beta;
      baseGamma = gamma;
    }

    setTilt((gamma - baseGamma) / 12, (beta - baseBeta) / 14);
  }

  // Primary path for Android: gravity from DeviceMotion
  function onDeviceMotion(e) {
    const acc = e.accelerationIncludingGravity;
    if (!acc || acc.x == null || acc.y == null) return;
    if (!isAndroid && gyroEnabled) return;

    let ax = acc.x;
    let ay = acc.y;
    const angle = screenAngle();

    if (angle === 90) {
      const t = ax;
      ax = ay;
      ay = -t;
    } else if (angle === -90 || angle === 270) {
      const t = ax;
      ax = -ay;
      ay = t;
    } else if (angle === 180) {
      ax = -ax;
      ay = -ay;
    }

    gyroEnabled = true;
    setTilt(ax / 4.5, -ay / 4.5);
  }

  function enableGyro() {
    if (sensorsStarted) return;
    sensorsStarted = true;

    const addOrientation = () => {
      window.addEventListener("deviceorientation", onDeviceOrientation, true);
      window.addEventListener("deviceorientationabsolute", onDeviceOrientation, true);
    };

    const addMotion = () => {
      window.addEventListener("devicemotion", onDeviceMotion, true);
    };

    const needsOrientPerm =
      typeof window.DeviceOrientationEvent !== "undefined" &&
      typeof DeviceOrientationEvent.requestPermission === "function";
    const needsMotionPerm =
      typeof window.DeviceMotionEvent !== "undefined" &&
      typeof DeviceMotionEvent.requestPermission === "function";

    if (needsOrientPerm || needsMotionPerm) {
      const tasks = [];
      if (needsOrientPerm) {
        tasks.push(
          DeviceOrientationEvent.requestPermission().then((s) => {
            if (s === "granted") addOrientation();
          })
        );
      } else {
        addOrientation();
      }
      if (needsMotionPerm) {
        tasks.push(
          DeviceMotionEvent.requestPermission().then((s) => {
            if (s === "granted") addMotion();
          })
        );
      } else {
        addMotion();
      }
      Promise.all(tasks.map((p) => p.catch(() => {})));
      return;
    }

    // Android / most browsers — no permission prompt
    if (typeof window.DeviceOrientationEvent !== "undefined") addOrientation();
    if (typeof window.DeviceMotionEvent !== "undefined") addMotion();
  }

  // Must start after a user tap on many Android browsers
  const armGyro = () => enableGyro();
  window.addEventListener("pointerdown", armGyro, { once: true });
  window.addEventListener("touchstart", armGyro, { once: true, passive: true });
  window.addEventListener("click", armGyro, { once: true });

  // Try early start too (works on some Android Chrome builds)
  enableGyro();

  function updateParallax() {
    smoothX += (targetX - smoothX) * 0.14;
    smoothY += (targetY - smoothY) * 0.14;

    for (const item of floatItems) {
      const x = smoothX * item.depth * 1200;
      const y = smoothY * item.depth * 1200;
      item.el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }

    if (parallaxLayer) {
      parallaxLayer.style.transform = `translate3d(${smoothX * 36}px, ${smoothY * 36}px, 0)`;
    }

    const root = document.documentElement;
    root.style.setProperty("--gx1", `${20 + smoothX * 12}%`);
    root.style.setProperty("--gy1", `${10 + smoothY * 10}%`);
    root.style.setProperty("--gx2", `${85 + smoothX * -10}%`);
    root.style.setProperty("--gy2", `${20 + smoothY * 8}%`);
    root.style.setProperty("--gx3", `${50 + smoothX * 8}%`);
    root.style.setProperty("--gy3", `${80 + smoothY * -8}%`);

    requestAnimationFrame(updateParallax);
  }
  updateParallax();

  // ---------- Gift box ----------
  const giftBox = document.getElementById("gift-box");
  const giftReveal = document.getElementById("gift-reveal");

  giftBox?.addEventListener("click", () => {
    if (giftBox.classList.contains("opened")) return;
    giftBox.classList.add("opened");
    if (giftReveal) {
      giftReveal.hidden = false;
    }
    burstConfetti({ particleCount: 100, origin: { y: 0.55 } });
  });

  // ---------- Balloon mini-game ----------
  const balloons = cfg.balloons || [];
  const sky = document.getElementById("balloon-sky");
  const modal = document.getElementById("balloon-modal");
  const modalImg = document.getElementById("balloon-modal-img");
  const colors = [
    "#f9a8d4",
    "#c4b5fd",
    "#fda4af",
    "#a78bfa",
    "#f472b6",
    "#e879f9",
    "#fbcfe8",
    "#d8b4fe",
  ];
  let popped = 0;

  setText("balloon-total", String(balloons.length));
  setText("popped-count", "0");

  balloons.forEach((b, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "game-balloon";
    btn.setAttribute("role", "listitem");
    btn.setAttribute("aria-label", `Balloon ${i + 1}`);
    const color = colors[i % colors.length];
    btn.innerHTML = `
      <div class="balloon-shape" style="--balloon: ${color}; background: radial-gradient(circle at 30% 25%, #fff8, transparent 40%), ${color};"></div>
      <div class="string"></div>
    `;

    btn.addEventListener("click", () => {
      if (btn.classList.contains("popped")) return;
      btn.classList.add("popped");
      popped += 1;
      setText("popped-count", String(popped));
      burstConfetti({
        particleCount: 40,
        spread: 50,
        origin: {
          x: btn.getBoundingClientRect().left / window.innerWidth + 0.03,
          y: btn.getBoundingClientRect().top / window.innerHeight + 0.05,
        },
        startVelocity: 25,
      });

      if (modal && b.image && modalImg) {
        modalImg.src = b.image;
        modalImg.alt = "Memory";
        modalImg.hidden = false;
        modal.hidden = false;
      }

      if (popped === balloons.length) {
        setTimeout(() => burstConfetti({ particleCount: 180, spread: 100 }), 400);
      }
    });

    sky?.appendChild(btn);
  });

  document.getElementById("balloon-modal-close")?.addEventListener("click", () => {
    if (modal) modal.hidden = true;
  });
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) modal.hidden = true;
  });

  // ---------- Polaroid gallery ----------
  const gallery = document.getElementById("polaroid-gallery");
  (cfg.gallery || []).forEach((item) => {
    const card = document.createElement("article");
    card.className = "polaroid";
    card.tabIndex = 0;
    card.innerHTML = `
      <div class="polaroid-inner">
        <div class="polaroid-face">
          <div class="polaroid-front polaroid-text">
            <span>${escapeHtml(item.caption || "✨")}</span>
          </div>
          <div class="polaroid-back polaroid-photo">
            <img src="${escapeAttr(item.src)}" alt="${escapeAttr(item.caption || "Memory")}" loading="lazy" />
          </div>
        </div>
      </div>
      <span class="polaroid-caption">${escapeHtml(item.caption || "")}</span>
    `;
    const flip = () => card.classList.toggle("flipped");
    card.addEventListener("click", flip);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        flip();
      }
    });
    gallery?.appendChild(card);
  });

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, "&#39;");
  }

  // ---------- Reasons flip cards ----------
  const reasonsGrid = document.getElementById("reasons-grid");
  (cfg.reasons || []).forEach((r) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "flip-card";
    btn.setAttribute("aria-label", r.front);
    btn.innerHTML = `
      <div class="flip-card-inner">
        <div class="flip-front">${escapeHtml(r.front)}</div>
        <div class="flip-back">${escapeHtml(r.back)}</div>
      </div>
    `;
    btn.addEventListener("click", () => btn.classList.toggle("is-flipped"));
    reasonsGrid?.appendChild(btn);
  });

  // ---------- Cake candles (click + microphone blow) ----------
  const cakeBtn = document.getElementById("cake-btn");
  const wishBurst = document.getElementById("wish-burst");
  const micEnableBtn = document.getElementById("mic-enable-btn");
  const micStatus = document.getElementById("mic-status");
  const blowMeter = document.getElementById("blow-meter");
  const blowMeterFill = document.getElementById("blow-meter-fill");
  const candleEls = () => [...document.querySelectorAll("#candles .candle")];

  // Stronger blow needed; each successful blow puts out 2 candles
  const BLOW_THRESHOLD = 0.72;
  const HOLD_FRAMES = 18; // ~300ms strong sustained blow
  const CANDLES_PER_BLOW = 2;
  const REARM_LEVEL = 0.35; // must ease off before next blow counts

  let candlesBlown = false;
  let micStream = null;
  let micAudioCtx = null;
  let micAnalyser = null;
  let micData = null;
  let micRaf = null;
  let blowStreak = 0;
  let blowArmed = true; // after a hit, wait until volume drops to re-arm

  function litCandles() {
    return candleEls().filter((c) => !c.classList.contains("out"));
  }

  function finishCake(source = "blow") {
    if (candlesBlown || !cakeBtn) return;
    candlesBlown = true;
    cakeBtn.classList.remove("blowing");
    cakeBtn.classList.add("blown");
    candleEls().forEach((c) => c.classList.add("out"));
    if (wishBurst) wishBurst.hidden = false;
    if (micStatus) {
      micStatus.textContent =
        source === "blow" ? "Wish granted — all candles out! ✨" : "Candles out — make a wish! ✨";
    }
    if (blowMeterFill) blowMeterFill.style.width = "0%";
    burstConfetti({ particleCount: 90, spread: 70, origin: { y: 0.5 } });
    if (typeof confetti === "function") {
      confetti({
        particleCount: 30,
        spread: 40,
        startVelocity: 12,
        gravity: 0.4,
        scalar: 0.7,
        colors: ["#e5e7eb", "#fce7f3", "#ddd6fe"],
        origin: { y: 0.45 },
      });
    }
    stopMicListening(false);
  }

  function blowOutPair(source = "blow") {
    if (candlesBlown || !cakeBtn) return;
    const lit = litCandles();
    if (!lit.length) {
      finishCake(source);
      return;
    }

    const toPutOut = lit.slice(0, CANDLES_PER_BLOW);
    toPutOut.forEach((c) => c.classList.add("out"));

    if (typeof confetti === "function") {
      confetti({
        particleCount: 22,
        spread: 45,
        startVelocity: 14,
        gravity: 0.45,
        scalar: 0.65,
        colors: ["#e5e7eb", "#fce7f3", "#ddd6fe"],
        origin: { y: 0.45 },
      });
    }

    const remaining = litCandles().length;
    if (remaining === 0) {
      finishCake(source);
      return;
    }

    if (micStatus) {
      micStatus.textContent = `Nice blow! ${remaining} candle${remaining === 1 ? "" : "s"} left — blow again 💨`;
    }
    cakeBtn.classList.remove("blowing");
    blowStreak = 0;
    blowArmed = false; // require pause before next 2 go out
  }

  // Click still clears everything (handy fallback)
  cakeBtn?.addEventListener("click", () => finishCake("click"));

  function getBlowLevel() {
    if (!micAnalyser || !micData) return 0;
    micAnalyser.getByteFrequencyData(micData);

    let sum = 0;
    let weighted = 0;
    const start = 2;
    const end = Math.min(micData.length, 48);
    for (let i = start; i < end; i++) {
      const v = micData[i];
      sum += v;
      weighted += v * (i < 8 ? 0.55 : 1.4);
    }
    const avg = sum / (end - start);
    const score = weighted / (end - start);
    // Slightly harder scale so meter needs a stronger blow to fill
    return Math.min(1, Math.max(avg, score) / 145);
  }

  function micListenLoop() {
    if (candlesBlown || !micAnalyser) return;

    const level = getBlowLevel();
    if (blowMeterFill) {
      blowMeterFill.style.width = `${Math.round(level * 100)}%`;
    }

    // Re-arm only after volume drops (one blow = two candles)
    if (!blowArmed) {
      cakeBtn?.classList.remove("blowing");
      if (level < REARM_LEVEL) {
        blowArmed = true;
        blowStreak = 0;
        if (micStatus && micEnableBtn?.classList.contains("listening")) {
          const left = litCandles().length;
          micStatus.textContent = `Ready — blow hard to put out 2 more (${left} lit)`;
        }
      } else if (micStatus) {
        micStatus.textContent = "Ease off, then blow again…";
      }
      micRaf = requestAnimationFrame(micListenLoop);
      return;
    }

    if (level > BLOW_THRESHOLD) {
      blowStreak += 1;
      cakeBtn?.classList.add("blowing");
      if (micStatus && blowStreak < HOLD_FRAMES) {
        micStatus.textContent = "Keep blowing hard… 💨";
      }
    } else {
      blowStreak = Math.max(0, blowStreak - 2);
      cakeBtn?.classList.remove("blowing");
      if (micStatus && micEnableBtn?.classList.contains("listening") && blowStreak === 0) {
        const left = litCandles().length;
        micStatus.textContent = `Blow hard into the mic — 2 candles per blow (${left} lit)`;
      }
    }

    if (blowStreak >= HOLD_FRAMES) {
      blowOutPair("blow");
    }

    if (!candlesBlown) {
      micRaf = requestAnimationFrame(micListenLoop);
    }
  }

  function stopMicListening(updateUi = true) {
    if (micRaf) {
      cancelAnimationFrame(micRaf);
      micRaf = null;
    }
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
    if (micAudioCtx) {
      micAudioCtx.close().catch(() => {});
      micAudioCtx = null;
    }
    micAnalyser = null;
    micData = null;
    blowStreak = 0;
    blowArmed = true;
    cakeBtn?.classList.remove("blowing");
    if (updateUi && micEnableBtn) {
      micEnableBtn.classList.remove("listening");
      micEnableBtn.innerHTML = `<span class="mic-icon" aria-hidden="true">🎤</span> Enable mic to blow`;
      micEnableBtn.disabled = false;
    }
    if (blowMeter) blowMeter.hidden = true;
  }

  async function startMicListening() {
    if (candlesBlown) {
      if (micStatus) micStatus.textContent = "Candles are already out!";
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      if (micStatus) {
        micStatus.textContent = "Mic not supported here — tap the cake instead.";
      }
      return;
    }

    if (!window.isSecureContext) {
      if (micStatus) {
        micStatus.textContent =
          "Mic needs a local server (not file://). Tap the cake, or open via localhost.";
      }
      return;
    }

    try {
      micEnableBtn.disabled = true;
      if (micStatus) micStatus.textContent = "Allow microphone access…";

      micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: true,
        },
        video: false,
      });

      const AC = window.AudioContext || window.webkitAudioContext;
      micAudioCtx = new AC();
      if (micAudioCtx.state === "suspended") await micAudioCtx.resume();

      const source = micAudioCtx.createMediaStreamSource(micStream);
      micAnalyser = micAudioCtx.createAnalyser();
      micAnalyser.fftSize = 256;
      micAnalyser.smoothingTimeConstant = 0.35;
      source.connect(micAnalyser);
      micData = new Uint8Array(micAnalyser.frequencyBinCount);

      micEnableBtn.classList.add("listening");
      micEnableBtn.innerHTML = `<span class="mic-icon" aria-hidden="true">🎤</span> Listening…`;
      micEnableBtn.disabled = false;
      if (blowMeter) blowMeter.hidden = false;
      blowStreak = 0;
      blowArmed = true;
      if (micStatus) {
        micStatus.textContent = `Blow hard — each blow puts out ${CANDLES_PER_BLOW} candles!`;
      }
      micListenLoop();
    } catch (err) {
      micEnableBtn.disabled = false;
      if (micStatus) {
        micStatus.textContent =
          err.name === "NotAllowedError"
            ? "Mic blocked — allow access, or tap the cake."
            : "Couldn’t use mic — tap the cake instead.";
      }
    }
  }

  micEnableBtn?.addEventListener("click", () => {
    if (micEnableBtn.classList.contains("listening")) {
      stopMicListening(true);
      if (micStatus && !candlesBlown) micStatus.textContent = "Mic off. Enable again to blow.";
      return;
    }
    startMicListening();
  });

  const cakeSection = document.getElementById("cake");
  let micAutoPrompted = false;
  if (cakeSection && "IntersectionObserver" in window) {
    const cakeIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !micAutoPrompted && !candlesBlown) {
            micAutoPrompted = true;
            if (micStatus && !micEnableBtn?.classList.contains("listening")) {
              micStatus.textContent = "Enable mic — blow hard; each blow puts out 2 candles 🎂";
            }
          }
        });
      },
      { threshold: 0.4 }
    );
    cakeIo.observe(cakeSection);
  }

  // ---------- Letter ink animation on scroll ----------
  const letterPaper = document.getElementById("letter-paper");
  if (letterPaper && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            letterPaper.classList.add("in-view");
            io.disconnect();
          }
        });
      },
      { threshold: 0.35 }
    );
    io.observe(letterPaper);
  } else {
    letterPaper?.classList.add("in-view");
  }

  // ---------- Dual audio: birthday song + gift note ----------
  const birthdayBtn = document.getElementById("birthday-song-btn");
  const giftNoteBtn = document.getElementById("gift-note-btn");

  const birthdayCfg = cfg.birthdaySong || {
    src: "assets/birthdaysong.mp3",
    loop: false,
  };
  const giftCfg = cfg.giftNote || {
    src: "assets/gift-note.mp3",
    loop: false,
  };

  if (birthdayCfg.label) {
    const el = birthdayBtn?.querySelector(".audio-chip-label");
    if (el) el.textContent = birthdayCfg.label;
  }
  if (giftCfg.label) {
    const el = giftNoteBtn?.querySelector(".audio-chip-label");
    if (el) el.textContent = giftCfg.label;
  }

  let birthdayAudio = null;
  let giftAudio = null;
  let audioCtx = null;
  let melodyPlaying = false;
  let musicTimer = null;

  const melody = [
    [262, 0.4], [262, 0.4], [294, 0.8], [262, 0.8], [349, 0.8], [330, 1.4],
    [262, 0.4], [262, 0.4], [294, 0.8], [262, 0.8], [392, 0.8], [349, 1.4],
    [262, 0.4], [262, 0.4], [523, 0.8], [440, 0.8], [349, 0.8], [330, 0.8], [294, 1.4],
    [466, 0.4], [466, 0.4], [440, 0.8], [349, 0.8], [392, 0.8], [349, 1.6],
  ];

  function playTone(freq, duration, time) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(0.06, time + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(time);
    osc.stop(time + duration + 0.05);
  }

  function scheduleMelody() {
    if (!audioCtx || !melodyPlaying) return;
    const tempo = 0.42;
    let t = audioCtx.currentTime + 0.05;
    for (const [freq, beats] of melody) {
      playTone(freq * 1.01, beats * tempo * 0.9, t);
      playTone(freq * 1.5, beats * tempo * 0.7, t);
      t += beats * tempo;
    }
    const totalMs = (t - audioCtx.currentTime) * 1000;
    musicTimer = setTimeout(() => {
      stopMelody();
    }, totalMs + 400);
  }

  function stopMelody() {
    melodyPlaying = false;
    birthdayBtn?.classList.remove("playing");
    if (musicTimer) clearTimeout(musicTimer);
    if (audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
  }

  function startMelodyFallback() {
    stopGiftNote();
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === "suspended") audioCtx.resume();
    melodyPlaying = true;
    birthdayBtn?.classList.add("playing");
    scheduleMelody();
  }

  function getBirthdayAudio() {
    const src = (birthdayCfg.src || "").trim();
    if (!src) return null;
    if (!birthdayAudio) {
      birthdayAudio = new Audio(src);
      birthdayAudio.loop = false;
      birthdayAudio.preload = "auto";
      birthdayAudio.addEventListener("ended", () => {
        birthdayBtn?.classList.remove("playing");
      });
    }
    return birthdayAudio;
  }

  function getGiftAudio() {
    const src = (giftCfg.src || "").trim();
    if (!src) return null;
    if (!giftAudio) {
      giftAudio = new Audio(src);
      giftAudio.loop = !!giftCfg.loop;
      giftAudio.preload = "auto";
      giftAudio.addEventListener("ended", () => {
        giftNoteBtn?.classList.remove("playing");
      });
    }
    return giftAudio;
  }

  function stopBirthdaySong() {
    stopMelody();
    if (birthdayAudio) {
      birthdayAudio.pause();
      birthdayAudio.currentTime = 0;
    }
    birthdayBtn?.classList.remove("playing");
  }

  function stopGiftNote() {
    if (giftAudio) {
      giftAudio.pause();
      giftAudio.currentTime = 0;
    }
    giftNoteBtn?.classList.remove("playing");
  }

  function startBirthdaySong() {
    stopGiftNote();
    const audio = getBirthdayAudio();
    const AC = window.AudioContext || window.webkitAudioContext;

    // Start melody (Web Audio)
    if (AC) {
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      melodyPlaying = true;
      scheduleMelody();
    }

    // Also play the MP3 at the same time
    if (audio) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
    }

    birthdayBtn?.classList.add("playing");
  }

  function startGiftNote() {
    stopBirthdaySong();
    const audio = getGiftAudio();
    if (!audio) return;
    audio.currentTime = 0;
    audio.play()
      .then(() => giftNoteBtn?.classList.add("playing"))
      .catch(() => {});
  }

  function isBirthdayPlaying() {
    return melodyPlaying || (birthdayAudio && !birthdayAudio.paused);
  }

  function isGiftPlaying() {
    return giftAudio && !giftAudio.paused;
  }

  birthdayBtn?.addEventListener("click", () => {
    if (isBirthdayPlaying()) stopBirthdaySong();
    else startBirthdaySong();
  });

  giftNoteBtn?.addEventListener("click", () => {
    if (isGiftPlaying()) stopGiftNote();
    else startGiftNote();
  });

  // ---------- Sparkles, stars & balloons finale ----------
  const fwCanvas = document.getElementById("sparkle-canvas");
  const fwCtx = fwCanvas?.getContext("2d");
  const finaleParticles = [];
  let finaleActive = false;

  function resizeFw() {
    if (!fwCanvas) return;
    fwCanvas.width = fwCanvas.offsetWidth * devicePixelRatio;
    fwCanvas.height = fwCanvas.offsetHeight * devicePixelRatio;
    fwCtx?.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  }

  function spawnFinaleParticle() {
    if (!fwCanvas) return;
    const w = fwCanvas.offsetWidth;
    const h = fwCanvas.offsetHeight;
    const roll = Math.random();
    const type = roll < 0.4 ? "sparkle" : roll < 0.7 ? "star" : "balloon";
    finaleParticles.push({
      type,
      x: Math.random() * w,
      y: h + 10 + Math.random() * 40,
      vy: -(0.8 + Math.random() * (type === "balloon" ? 1.8 : 2.4)),
      vx: (Math.random() - 0.5) * (type === "balloon" ? 0.6 : 1.2),
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.06,
      life: 1,
      decay: type === "balloon" ? 0.003 + Math.random() * 0.004 : 0.004 + Math.random() * 0.008,
      color: pastel[Math.floor(Math.random() * pastel.length)],
      size: type === "balloon" ? 8 + Math.random() * 10 : 3 + Math.random() * 5,
      twinkle: Math.random() * Math.PI * 2,
    });
  }

  function drawFinaleStar(ctx, x, y, spikes, outer, inner) {
    let rot = (Math.PI / 2) * 3;
    let cx = x;
    let cy = y;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outer);
    for (let i = 0; i < spikes; i++) {
      cx = x + Math.cos(rot) * outer;
      cy = y + Math.sin(rot) * outer;
      ctx.lineTo(cx, cy);
      rot += Math.PI / spikes;
      cx = x + Math.cos(rot) * inner;
      cy = y + Math.sin(rot) * inner;
      ctx.lineTo(cx, cy);
      rot += Math.PI / spikes;
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawFinale() {
    if (!fwCtx || !fwCanvas || !finaleActive) {
      requestAnimationFrame(drawFinale);
      return;
    }
    const w = fwCanvas.offsetWidth;
    const h = fwCanvas.offsetHeight;
    fwCtx.clearRect(0, 0, w, h);

    if (Math.random() < (isCompact ? 0.08 : 0.14)) spawnFinaleParticle();

    for (let i = finaleParticles.length - 1; i >= 0; i--) {
      const p = finaleParticles[i];
      p.x += p.vx + Math.sin(p.twinkle) * 0.15;
      p.y += p.vy;
      p.rot += p.rotSpeed;
      p.twinkle += 0.08;
      p.life -= p.decay;

      fwCtx.save();
      fwCtx.globalAlpha = Math.max(p.life, 0);
      fwCtx.translate(p.x, p.y);
      fwCtx.rotate(p.rot);
      fwCtx.fillStyle = p.color;

      if (p.type === "balloon") {
        fwCtx.beginPath();
        fwCtx.ellipse(0, 0, p.size * 0.7, p.size, 0, 0, Math.PI * 2);
        fwCtx.fill();
        fwCtx.beginPath();
        fwCtx.moveTo(-3, p.size * 0.85);
        fwCtx.lineTo(0, p.size * 1.1);
        fwCtx.lineTo(3, p.size * 0.85);
        fwCtx.fill();
        fwCtx.strokeStyle = "rgba(122, 90, 138, 0.35)";
        fwCtx.beginPath();
        fwCtx.moveTo(0, p.size * 1.1);
        fwCtx.lineTo(0, p.size * 1.8);
        fwCtx.stroke();
      } else if (p.type === "star") {
        drawFinaleStar(fwCtx, 0, 0, 5, p.size, p.size * 0.45);
      } else {
        const glow = p.size * (0.7 + Math.sin(p.twinkle) * 0.35);
        fwCtx.beginPath();
        fwCtx.arc(0, 0, glow, 0, Math.PI * 2);
        fwCtx.fill();
        fwCtx.fillStyle = "#fff";
        fwCtx.globalAlpha = Math.max(p.life * 0.85, 0);
        fwCtx.beginPath();
        fwCtx.arc(0, 0, glow * 0.35, 0, Math.PI * 2);
        fwCtx.fill();
      }

      fwCtx.restore();
      if (p.life <= 0 || p.y < -40) finaleParticles.splice(i, 1);
    }

    requestAnimationFrame(drawFinale);
  }

  resizeFw();
  window.addEventListener("resize", resizeFw);
  drawFinale();

  const finaleSection = document.getElementById("finale");
  if (finaleSection && "IntersectionObserver" in window) {
    const fio = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          finaleActive = entry.isIntersecting;
          if (entry.isIntersecting) {
            burstConfetti({ particleCount: 100, origin: { y: 0.7 } });
          }
        });
      },
      { threshold: 0.35 }
    );
    fio.observe(finaleSection);
  }

  // ---------- Easter egg: type her initials then Enter ----------
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .toLowerCase();
  let typed = "";
  const overlay = document.getElementById("easter-overlay");
  const easterSparkles = document.querySelector(".easter-sparkles");

  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      if (typed === initials && initials.length > 0) {
        triggerEasterEgg();
      }
      typed = "";
      return;
    }
    if (e.key.length === 1 && /[a-zA-Z]/.test(e.key)) {
      typed = (typed + e.key.toLowerCase()).slice(-8);
    }
  });

  // Also: secret triple-click on hero name
  let nameClicks = 0;
  heroName?.addEventListener("click", () => {
    nameClicks += 1;
    if (nameClicks >= 5) {
      nameClicks = 0;
      triggerEasterEgg();
    }
    setTimeout(() => {
      nameClicks = Math.max(0, nameClicks - 1);
    }, 2000);
  });

  function triggerEasterEgg() {
    if (!overlay) return;
    overlay.hidden = false;
    cannonConfetti();
    if (easterSparkles) {
      easterSparkles.innerHTML = "";
      for (let i = 0; i < 24; i++) {
        const s = document.createElement("span");
        s.textContent = ["✨", "⭐", "🎈", "🌟", "💫"][i % 5];
        s.style.left = `${Math.random() * 100}%`;
        s.style.animationDelay = `${Math.random() * 1.2}s`;
        s.style.animationDuration = `${2.5 + Math.random() * 2}s`;
        easterSparkles.appendChild(s);
      }
    }
  }

  document.getElementById("easter-close")?.addEventListener("click", () => {
    if (overlay) overlay.hidden = true;
  });

  // Keyboard: Escape closes modals
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (modal) modal.hidden = true;
      if (overlay) overlay.hidden = true;
    }
  });
})();
