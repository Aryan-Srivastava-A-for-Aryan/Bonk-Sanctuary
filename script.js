const THEME_KEY = "bonkTheme";
const XP_KEY = "bonkXp";
const HERO_KEY = "bonkHero";
const MODE_KEY = "bonkMode";

const HEROES = [
  { id: "ozzy", name: "Ozzy (Golem)", body: "#7cc47f", eye: "#39d9f0", accent: "#4ca66b" },
  { id: "pip",  name: "Pip (Acorn)",  body: "#d69e66", eye: "#4ca66b", accent: "#7c5230" },
  { id: "buck", name: "Buck (Panda)", body: "#e57a44", eye: "#ffe082", accent: "#1e2421" },
  { id: "kiki", name: "Kiki (Cat)",   body: "#f2b880", eye: "#74a9e8", accent: "#525866" }
];

const PACE_MODES = {
  slow:   { label: "Slow Run", speedMult: 0.78, spawnMult: 1.35, xpMult: 0.85, hpMult: 1.15 },
  normal: { label: "Normal",   speedMult: 1.0,  spawnMult: 1.0,  xpMult: 1.0,  hpMult: 1.0 },
  fast:   { label: "Fast Run", speedMult: 1.42, spawnMult: 0.62, xpMult: 1.35, hpMult: 0.9 }
};

const QUESTS = [
  { id: 1, title: "Sprout Guard",     goal: 500,  desc: "Reach 500 XP defending the sanctuary." },
  { id: 2, title: "Sticker Brawler",  goal: 1000, desc: "Survive longer waves to hit 1,000 XP." },
  { id: 3, title: "Blade Collector",  goal: 2000, desc: "Swap weapons with E and reach 2,000 XP." },
  { id: 4, title: "Sanctuary Legend", goal: 4500, desc: "Master the arena and hit 4,500 XP." }
];

const WEAPONS = [
  { name: "Twig Blade",    tier: "common",    tag: "C", stars: 1, dmg: 25,  range: 110, color: "#c29b6b" },
  { name: "Moss Edge",     tier: "uncommon",  tag: "U", stars: 2, dmg: 40,  range: 128, color: "#43c58a" },
  { name: "Dew Rapier",    tier: "rare",      tag: "R", stars: 3, dmg: 60,  range: 146, color: "#5ec2ff" },
  { name: "Berry Cleaver", tier: "epic",      tag: "E", stars: 4, dmg: 90,  range: 166, color: "#b66dff" },
  { name: "Sun Mallet",    tier: "legendary", tag: "L", stars: 5, dmg: 140, range: 190, color: "#ffbe2e" }
];

function getTheme() {
  return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(THEME_KEY, theme);
  const btn = document.getElementById("themeBtn");
  if (btn) {
    const isLobby = document.body.dataset.page === "lobby";
    btn.textContent = theme === "dark"
      ? (isLobby ? "☀️ Light Mode" : "☀️ Light")
      : (isLobby ? "🌙 Dark Mode" : "🌙 Dark");
  }
}

function getMode() {
  const saved = localStorage.getItem(MODE_KEY);
  return PACE_MODES[saved] ? saved : "normal";
}

function readXp() {
  const n = parseInt(localStorage.getItem(XP_KEY) || "0", 10);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function getLevel(xp) {
  if (xp >= 4500) return { lvl: 6, min: 4500, max: 0,    name: "Legend" };
  if (xp >= 3000) return { lvl: 5, min: 3000, max: 4500, name: "Master" };
  if (xp >= 2000) return { lvl: 4, min: 2000, max: 3000, name: "Pro" };
  if (xp >= 1000) return { lvl: 3, min: 1000, max: 2000, name: "Veteran" };
  if (xp >= 500)  return { lvl: 2, min: 500,  max: 1000, name: "Rookie" };
  return { lvl: 1, min: 0, max: 500, name: "Beginner" };
}

function bindThemeToggle() {
  const btn = document.getElementById("themeBtn");
  if (!btn) return;
  btn.addEventListener("click", () => {
    applyTheme(getTheme() === "dark" ? "light" : "dark");
  });
}

function initLobby() {
  let selectedHero = localStorage.getItem(HERO_KEY) || "ozzy";
  let selectedQuest = 1;

  function heroSvg(hero) {
    return `
      <svg width="112" height="112" viewBox="0 0 120 120" aria-label="${hero.name}">
        <circle cx="60" cy="64" r="42" fill="${hero.body}" stroke="#1e2421" stroke-width="5"/>
        <circle cx="60" cy="64" r="47" fill="none" stroke="#ffffff" stroke-width="4" opacity="0.92"/>
        <rect x="34" y="48" width="52" height="28" rx="12" fill="#1e2421"/>
        <circle cx="48" cy="62" r="6" fill="${hero.eye}"/>
        <circle cx="72" cy="62" r="6" fill="${hero.eye}"/>
        <path d="M52 22 Q60 6 70 22" fill="${hero.accent}" stroke="#1e2421" stroke-width="4"/>
      </svg>`;
  }

  function renderHeroes() {
    const picker = document.getElementById("heroPicker");
    picker.innerHTML = "";
    HEROES.forEach((h) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hero-btn" + (h.id === selectedHero ? " active" : "");
      btn.textContent = h.name;
      btn.addEventListener("click", () => {
        selectedHero = h.id;
        localStorage.setItem(HERO_KEY, h.id);
        renderHeroes();
      });
      picker.appendChild(btn);
    });
    const current = HEROES.find((h) => h.id === selectedHero) || HEROES[0];
    document.getElementById("heroPreview").innerHTML = heroSvg(current);
  }

  function renderModes() {
    const current = getMode();
    document.querySelectorAll("#modePicker .mode-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === current);
    });
  }

  const modePicker = document.getElementById("modePicker");
  if (modePicker) {
    modePicker.addEventListener("click", (e) => {
      const btn = e.target.closest(".mode-btn");
      if (!btn || !PACE_MODES[btn.dataset.mode]) return;
      localStorage.setItem(MODE_KEY, btn.dataset.mode);
      renderModes();
    });
  }

  function renderQuestDetail(xp) {
    const q = QUESTS.find((item) => item.id === selectedQuest) || QUESTS[0];
    const left = Math.max(0, q.goal - xp);
    document.getElementById("qDetail").innerHTML =
      `<b>Q${q.id}: ${q.title}</b><br>${q.desc}<br>` +
      (left === 0 ? "<b>Completed!</b>" : `XP left: <b>${left} XP</b>`);
  }

  function renderHud() {
    const xp = readXp();
    const info = getLevel(xp);
    document.getElementById("rankPill").textContent = `LVL ${info.lvl} • ${info.name}`;
    document.getElementById("lvlLabel").textContent = `LVL ${info.lvl} ${info.name}`;

    const fill = document.getElementById("xpFill");
    const label = document.getElementById("xpLabel");
    if (info.max === 0) {
      fill.style.width = "100%";
      label.textContent = `${xp} XP (MAX)`;
    } else {
      const pct = Math.max(0, Math.min(100, ((xp - info.min) / (info.max - info.min)) * 100));
      fill.style.width = pct + "%";
      label.textContent = `${xp} / ${info.max} XP`;
    }

    let done = 0;
    let currentId = 1;
    const list = document.getElementById("qList");
    list.innerHTML = "";

    QUESTS.forEach((q) => {
      const completed = xp >= q.goal;
      if (completed) { done++; currentId = q.id + 1; }
      const row = document.createElement("div");
      row.className = "quest-row " + (completed ? "done" : q.id === currentId ? "" : "locked");
      row.innerHTML = `<span>Q${q.id}: ${q.title}</span><span>${completed ? "DONE" : q.goal + " XP"}</span>`;
      row.addEventListener("click", () => {
        selectedQuest = q.id;
        renderQuestDetail(xp);
      });
      list.appendChild(row);
    });

    document.getElementById("qCount").textContent = `${done} / ${QUESTS.length}`;
    renderQuestDetail(xp);
  }

  document.getElementById("playBtn").addEventListener("click", () => {
    localStorage.setItem(HERO_KEY, selectedHero);
    window.location.assign("./game.html");
  });

  document.getElementById("resetBtn").addEventListener("click", () => {
    localStorage.setItem(XP_KEY, "0");
    selectedQuest = 1;
    renderHud();
  });

  window.addEventListener("focus", () => {
    applyTheme(getTheme());
    renderModes();
    renderHud();
  });

  renderHeroes();
  renderModes();
  renderHud();
}

function initGame() {
  const canvas = document.getElementById("c");
  const ctx = canvas.getContext("2d");

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  const heroKey = localStorage.getItem(HERO_KEY) || "ozzy";
  const heroStyle = HEROES.find((h) => h.id === heroKey) || HEROES[0];
  const pace = PACE_MODES[getMode()] || PACE_MODES.normal;

  let sfxOn = true;
  let audioCtx = null;
  function beep(freq, dur, type = "triangle", gain = 0.06) {
    if (!sfxOn) return;
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.value = gain;
    o.connect(g);
    g.connect(audioCtx.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.stop(audioCtx.currentTime + dur);
  }

  const MAX_DASH_COOLDOWN = 1.1;
  const dashMeterEl = document.getElementById("dashMeter");
  const dashFillEl = document.getElementById("dashFill");
  const dashStatusEl = document.getElementById("dashStatus");

  let xp = readXp();
  const maxHp = Math.round(150 * pace.hpMult);
  let hp = maxHp;
  let px = window.innerWidth / 2;
  let py = window.innerHeight / 2;
  let vx = 0;
  let vy = 0;
  let lean = 0;
  let weapon = WEAPONS[0];
  let slashTimer = 0;
  let atkCooldown = 0;
  let dashTimer = 0;
  let dashCooldown = 0;
  let shake = 0;
  let spawnTimer = 0;
  let dropTimer = 4;
  let difficulty = 0;
  let enemies = [];
  let drops = [];
  let popups = [];
  let keys = {};
  let gameOver = false;
  let touchMove = { x: 0, y: 0 };

  function syncDashMeter() {
    if (!dashMeterEl || !dashFillEl || !dashStatusEl) return;
    const ready = dashCooldown <= 0;
    const ratio = ready ? 1 : Math.max(0, Math.min(1, 1 - dashCooldown / MAX_DASH_COOLDOWN));

    dashFillEl.style.width = `${ratio * 100}%`;
    dashMeterEl.classList.toggle("ready", ready);

    if (dashTimer > 0) {
      dashStatusEl.textContent = "ZOOM!";
    } else if (ready) {
      dashStatusEl.textContent = "READY";
    } else {
      dashStatusEl.textContent = `${dashCooldown.toFixed(1)}s`;
    }
  }

  function syncHud() {
    localStorage.setItem(XP_KEY, String(xp));
    const info = getLevel(xp);
    document.getElementById("lvlText").textContent = `LVL ${info.lvl} ${info.name} • ${pace.label} (${xp} XP)`;
    document.getElementById("hpText").textContent = `HP: ${Math.max(0, Math.ceil(hp))} / ${maxHp}`;

    const hudEl = document.querySelector(".hud");
    if (hudEl) {
      hudEl.className = `hud surface rarity-${weapon.tier}`;
    }
    document.getElementById("wpnText").textContent =
      `${weapon.name} (${weapon.tag} • ${weapon.dmg} DMG)`;

    const pct = info.max === 0 ? 100 : Math.max(0, Math.min(100, ((xp - info.min) / (info.max - info.min)) * 100));
    document.getElementById("xpFill").style.width = pct + "%";
  }

  function addPopup(x, y, text, color) {
    popups.push({ x, y, text, color, life: 0.7 });
  }

  function attack() {
    if (gameOver || atkCooldown > 0) return;
    atkCooldown = 0.26;
    slashTimer = 0.14;
    shake = Math.max(shake, 4);
    beep(340, 0.08, "square", 0.04);

    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (Math.hypot(e.x - px, e.y - py) <= weapon.range) {
        e.hp -= weapon.dmg;
        e.flash = 0.12;
        addPopup(e.x, e.y - 20, `-${weapon.dmg}`, "#ff6b6b");
        if (e.hp <= 0) {
          const gained = Math.max(1, Math.round(e.xp * pace.xpMult));
          xp += gained;
          addPopup(e.x, e.y - 34, `+${gained} XP`, "#43c58a");
          beep(620, 0.11, "triangle", 0.06);
          enemies.splice(i, 1);
          syncHud();
        }
      }
    }
  }

  function dash() {
    if (gameOver || dashCooldown > 0) return;
    dashTimer = 0.16;
    dashCooldown = MAX_DASH_COOLDOWN;
    beep(520, 0.07, "sine", 0.05);
  }

  function pickup() {
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      if (Math.hypot(d.x - px, d.y - py) <= 85) {
        weapon = d.weapon;
        addPopup(px, py - 38, weapon.name, "#5ec2ff");
        beep(780, 0.12, "triangle", 0.06);
        drops.splice(i, 1);
        syncHud();
      }
    }
  }

  function spawnEnemy() {
    const r = Math.random();
    let tier = { hp: 30, speed: 78, xp: 15, radius: 22, color: "#68c97b", face: "•‿•" };
    if (r > 0.85) tier = { hp: 110, speed: 120, xp: 75, radius: 32, color: "#f39c42", face: "ಠ_ಠ" };
    else if (r > 0.55) tier = { hp: 65, speed: 102, xp: 35, radius: 26, color: "#a57be8", face: "Ò_Ó" };

    const side = Math.floor(Math.random() * 4);
    const w = window.innerWidth;
    const h = window.innerHeight;
    let x = Math.random() * w;
    let y = Math.random() * h;
    if (side === 0) y = -40;
    if (side === 1) x = w + 40;
    if (side === 2) y = h + 40;
    if (side === 3) x = -40;

    enemies.push({ x, y, ...tier, flash: 0 });
  }

  function spawnDrop() {
    if (drops.length >= 2) return;
    const wpn = WEAPONS[Math.floor(Math.random() * WEAPONS.length)];
    drops.push({
      x: 90 + Math.random() * Math.max(120, window.innerWidth - 180),
      y: 90 + Math.random() * Math.max(120, window.innerHeight - 180),
      weapon: wpn
    });
  }

  function drawStickerCircle(x, y, r, fill, flash = 0) {
    const styles = getComputedStyle(document.documentElement);
    const ink = styles.getPropertyValue("--ink").trim() || "#1e2421";
    const outline = styles.getPropertyValue("--sticker-outline").trim() || "#ffffff";
    const shadow = styles.getPropertyValue("--arena-shadow").trim() || "rgba(0,0,0,0.2)";

    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = shadow;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.85, r * 0.9, r * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = 7;
    ctx.strokeStyle = outline;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 3.5;
    ctx.strokeStyle = ink;
    ctx.fillStyle = flash > 0 ? "#ffffff" : fill;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (!gameOver) {
      atkCooldown = Math.max(0, atkCooldown - dt);
      dashCooldown = Math.max(0, dashCooldown - dt);
      dashTimer = Math.max(0, dashTimer - dt);
      slashTimer = Math.max(0, slashTimer - dt);
      shake = Math.max(0, shake - dt * 28);
      difficulty += dt;
      syncDashMeter();

      let ix = touchMove.x + (keys["d"] || keys["arrowright"] ? 1 : 0) - (keys["a"] || keys["arrowleft"] ? 1 : 0);
      let iy = touchMove.y + (keys["s"] || keys["arrowdown"] ? 1 : 0) - (keys["w"] || keys["arrowup"] ? 1 : 0);
      const mag = Math.hypot(ix, iy);
      if (mag > 1) { ix /= mag; iy /= mag; }

      const spd = (dashTimer > 0 ? 640 : 280) * pace.speedMult;
      vx += (ix * spd - vx) * Math.min(1, dt * 14);
      vy += (iy * spd - vy) * Math.min(1, dt * 14);
      px = Math.max(36, Math.min(window.innerWidth - 36, px + vx * dt));
      py = Math.max(36, Math.min(window.innerHeight - 36, py + vy * dt));
      lean += ((vx / 320) * 0.18 - lean) * Math.min(1, dt * 12);

      spawnTimer -= dt;
      const interval = Math.max(0.32, (2.0 - difficulty * 0.025) * pace.spawnMult);
      if (spawnTimer <= 0) { spawnEnemy(); spawnTimer = interval; }

      dropTimer -= dt;
      if (dropTimer <= 0) { spawnDrop(); dropTimer = 7; }

      for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        e.flash = Math.max(0, e.flash - dt);
        const dx = px - e.x;
        const dy = py - e.y;
        const dist = Math.hypot(dx, dy) || 1;
        e.x += (dx / dist) * e.speed * pace.speedMult * dt;
        e.y += (dy / dist) * e.speed * pace.speedMult * dt;
        if (dist < e.radius + 22 && dashTimer <= 0) {
          hp -= 22 * dt;
          syncHud();
          if (hp <= 0) {
            gameOver = true;
            syncHud();
            document.getElementById("overStats").textContent = `Total XP saved: ${xp}`;
            document.getElementById("overModal").style.display = "flex";
          }
        }
      }
    }

    const styles = getComputedStyle(document.documentElement);
    const arenaBg = styles.getPropertyValue("--arena-bg").trim() || "#dcead9";
    const ink = styles.getPropertyValue("--ink").trim() || "#1e2421";
    const w = window.innerWidth;
    const h = window.innerHeight;

    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    ctx.fillStyle = arenaBg;
    ctx.fillRect(0, 0, w, h);

    drops.forEach((d) => {
      const wpn = d.weapon;
      const dist = Math.hypot(d.x - px, d.y - py);
      const near = dist <= 85;
      const delta = wpn.dmg - weapon.dmg;
      const compare = delta > 0 ? `↑ +${delta}` : delta < 0 ? `↓ ${delta}` : "= SAME";

      drawStickerCircle(d.x, d.y, near ? 21 : 18, wpn.color);

      ctx.save();
      ctx.strokeStyle = wpn.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(d.x, d.y, near ? 27 : 24, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#1e2421";
      ctx.font = "800 11px Poppins, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(wpn.tag, d.x, d.y + 4);

      ctx.fillStyle = ink;
      ctx.font = "700 11px Poppins, sans-serif";
      ctx.fillText("★".repeat(wpn.stars), d.x, d.y - 30);

      if (near) {
        ctx.fillStyle = delta > 0 ? "#1d6f4a" : ink;
        ctx.font = "800 12px Poppins, sans-serif";
        ctx.fillText(`[E] ${wpn.name} (${compare})`, d.x, d.y + 42);
      }
      ctx.restore();
    });

    enemies.forEach((e) => {
      drawStickerCircle(e.x, e.y, e.radius, e.color, e.flash);
      ctx.fillStyle = "#1e2421";
      ctx.font = "700 12px Poppins, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(e.face, e.x, e.y + 4);
    });

    if (slashTimer > 0) {
      ctx.save();
      ctx.strokeStyle = weapon.color;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(px, py, weapon.range * 0.78, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(lean);
    drawStickerCircle(0, 0, 26, heroStyle.body);
    ctx.fillStyle = "#1e2421";
    ctx.fillRect(-16, -7, 32, 13);
    ctx.fillStyle = heroStyle.eye;
    ctx.beginPath();
    ctx.arc(-7, 0, 4, 0, Math.PI * 2);
    ctx.arc(7, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    popups = popups.filter((p) => {
      p.y -= 28 * dt;
      p.life -= dt;
      ctx.fillStyle = p.color;
      ctx.font = "800 14px Poppins, sans-serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = arenaBg;
      ctx.lineWidth = 4;
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillText(p.text, p.x, p.y);
      return p.life > 0;
    });

    ctx.restore();
    requestAnimationFrame(loop);
  }

  document.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true;
    if (e.key === " ") { e.preventDefault(); attack(); }
    if (k === "e") pickup();
    if (k === "shift") dash();
  });
  document.addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });
  canvas.addEventListener("pointerdown", attack);

  const stick = document.getElementById("stick");
  const knob = document.getElementById("knob");
  stick.addEventListener("pointermove", (e) => {
    if (e.buttons === 0 && e.pointerType === "mouse") return;
    const r = stick.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const maxR = 36;
    const dist = Math.hypot(dx, dy) || 1;
    const clamped = Math.min(maxR, dist);
    const nx = (dx / dist) * clamped;
    const ny = (dy / dist) * clamped;
    knob.style.transform = `translate(calc(-50% + ${nx}px), calc(-50% + ${ny}px))`;
    touchMove = { x: nx / maxR, y: ny / maxR };
  });
  const resetStick = () => {
    knob.style.transform = "translate(-50%, -50%)";
    touchMove = { x: 0, y: 0 };
  };
  stick.addEventListener("pointerup", resetStick);
  stick.addEventListener("pointercancel", resetStick);

  document.getElementById("btnAtk").addEventListener("click", attack);
  document.getElementById("btnDash").addEventListener("click", dash);
  document.getElementById("btnE").addEventListener("click", pickup);
  document.getElementById("muteBtn").addEventListener("click", (e) => {
    sfxOn = !sfxOn;
    e.target.textContent = sfxOn ? "SFX: ON" : "SFX: OFF";
  });
  document.getElementById("lobbyBtn").addEventListener("click", () => {
    syncHud();
    window.location.assign("./index.html");
  });
  document.getElementById("overLobbyBtn").addEventListener("click", () => {
    syncHud();
    window.location.assign("./index.html");
  });
  document.getElementById("retryBtn").addEventListener("click", () => {
    hp = maxHp;
    gameOver = false;
    enemies = [];
    drops = [];
    popups = [];
    difficulty = 0;
    dashTimer = 0;
    dashCooldown = 0;
    document.getElementById("overModal").style.display = "none";
    syncHud();
    syncDashMeter();
  });

  syncHud();
  syncDashMeter();
  spawnDrop();
  requestAnimationFrame(loop);
}

applyTheme(getTheme());
bindThemeToggle();
if (document.body.dataset.page === "lobby") initLobby();
if (document.body.dataset.page === "game") initGame();