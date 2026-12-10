
"use strict";

// ==========================================
// STREET RACING 2D — GAME ENGINE
// ==========================================

const $ = (id) => document.getElementById(id);

const cars = [
  { id: 0, name: "STREET GT", emoji: "🏎️", price: 0, speed: 68, handling: 72, desc: "Boshlovchilar uchun chaqqon sport avtomobil." },
  { id: 1, name: "NIGHT RIDER", emoji: "🚗", price: 2200, speed: 76, handling: 75, desc: "Shahar ko‘chalari uchun tezkor avtomobil." },
  { id: 2, name: "RED FURY", emoji: "🏎️", price: 3800, speed: 84, handling: 68, desc: "Kuchli dvigatel va yuqori tezlik." },
  { id: 3, name: "DRIFT KING", emoji: "🚙", price: 5200, speed: 75, handling: 94, desc: "Burilishlar va drift uchun maxsus." },
  { id: 4, name: "THUNDER", emoji: "🚘", price: 7500, speed: 91, handling: 79, desc: "Kuchli va muvozanatli superkar." },
  { id: 5, name: "SHADOW X", emoji: "🏎️", price: 9900, speed: 95, handling: 87, desc: "Tun poygalarining haqiqiy qiroli." },
  { id: 6, name: "PHANTOM", emoji: "🚗", price: 13000, speed: 98, handling: 93, desc: "Eng yuqori darajadagi poyga avtomobili." },
  { id: 7, name: "HYPER ONE", emoji: "🏎️", price: 18000, speed: 100, handling: 100, desc: "Chempionlar uchun afsonaviy superkar." }
];

const defaultData = {
  money: 1500,
  best: 0,
  wins: 0,
  earned: 0,
  owned: [0],
  selected: 0,
  upgrades: { engine: 1, handling: 1, nitro: 1 },
  sound: true
};

let data;

try {
  const saved = JSON.parse(localStorage.getItem("streetRacing2D"));
  data = saved ? { ...defaultData, ...saved } : { ...defaultData };
  data.upgrades = { ...defaultData.upgrades, ...(data.upgrades || {}) };
  if (!Array.isArray(data.owned)) data.owned = [0];
  if (!data.owned.includes(0)) data.owned.push(0);
  if (!cars[data.selected] || !data.owned.includes(data.selected)) data.selected = 0;
} catch {
  data = { ...defaultData, upgrades: { ...defaultData.upgrades }, owned: [0] };
}

function saveData() {
  localStorage.setItem("streetRacing2D", JSON.stringify(data));
}

function currentCar() {
  return cars[data.selected] || cars[0];
}

function updateMoney() {
  $("money").textContent = data.money.toLocaleString("en-US");
  $("bestHome").textContent = data.best.toLocaleString() + " m";
  $("winsHome").textContent = data.wins;
  $("carsHome").textContent = `${data.owned.length} / ${cars.length}`;
  $("winsStat").textContent = data.wins;
  $("bestStat").textContent = data.best.toLocaleString() + " m";
  $("earnedStat").textContent = data.earned.toLocaleString();
  $("ownedStat").textContent = `${data.owned.length} / ${cars.length}`;
}

// ==========================================
// SCREEN NAVIGATION
// ==========================================

const screens = ["home", "garage", "upgrades", "stats", "game"];

function showScreen(name) {
  screens.forEach(screen => {
    $(screen + "Screen").classList.toggle("active", screen === name);
  });

  document.querySelectorAll(".nav-card").forEach(btn => {
    btn.classList.toggle("selected", btn.dataset.screen === name);
  });

  if (name !== "game") stopRace();
  if (name === "home") updateMoney();
  if (name === "garage") renderGarage();
  if (name === "upgrades") renderUpgrades();
  if (name === "stats") updateMoney();
}

document.querySelectorAll("[data-screen]").forEach(btn => {
  btn.addEventListener("click", () => showScreen(btn.dataset.screen));
});

$("garageBtn").addEventListener("click", () => showScreen("garage"));
$("playBtn").addEventListener("click", startRace);

// ==========================================
// GARAGE
// ==========================================

let previewCar = data.selected;

function renderGarage() {
  previewCar = data.selected;
  const car = cars[previewCar];

  $("garageCar").textContent = car.emoji;
  $("carName").textContent = car.name;
  $("carDescription").textContent = car.desc;
  $("speedMeter").style.width = car.speed + "%";
  $("handlingMeter").style.width = car.handling + "%";

  const isOwned = data.owned.includes(previewCar);
  $("selectCarBtn").textContent = isOwned ? "TANLASH" : `${car.price.toLocaleString()} ◆ SOTIB OLISH`;

  $("carGrid").innerHTML = cars.map((item, index) => {
    const owned = data.owned.includes(index);
    return `
      <article class="car-card ${index === previewCar ? "chosen" : ""}" data-car="${index}">
        <div class="car-emoji">${item.emoji}</div>
        <h3>${item.name}</h3>
        <p>Tezlik: ${item.speed} · Boshqaruv: ${item.handling}</p>
        <button>${owned ? (index === data.selected ? "TANLANGAN" : "TANLASH") : item.price.toLocaleString() + " ◆"}</button>
      </article>
    `;
  }).join("");

  document.querySelectorAll(".car-card").forEach(card => {
    card.addEventListener("click", () => {
      previewCar = Number(card.dataset.car);
      renderGarage();
    });
  });
}

$("selectCarBtn").addEventListener("click", () => {
  const car = cars[previewCar];

  if (data.owned.includes(previewCar)) {
    data.selected = previewCar;
    saveData();
    renderGarage();
    updateMoney();
    return;
  }

  if (data.money < car.price) {
    alert("Bu avtomobilni sotib olish uchun pulingiz yetarli emas!");
    return;
  }

  data.money -= car.price;
  data.owned.push(previewCar);
  data.selected = previewCar;
  saveData();
  renderGarage();
  updateMoney();
});

// ==========================================
// UPGRADES
// ==========================================

const upgradeCosts = {
  engine: [500, 900, 1500, 2300],
  handling: [400, 800, 1300, 2000],
  nitro: [600, 1000, 1600, 2500]
};

function renderUpgrades() {
  $("upgradeCarName").textContent = currentCar().name;

  ["engine", "handling", "nitro"].forEach(type => {
    const level = data.upgrades[type];
    const cost = upgradeCosts[type][level - 1];
    $(type + "Level").textContent = `Daraja: ${level} / 5`;

    const button = $(type + "Buy");
    button.disabled = level >= 5 || data.money < cost;
    button.textContent = level >= 5 ? "MAX LEVEL" : `${cost.toLocaleString()} ◆`;
  });
}

document.querySelectorAll(".buy-upgrade").forEach(button => {
  button.addEventListener("click", () => {
    const type = button.dataset.upgrade;
    const level = data.upgrades[type];

    if (level >= 5) return;

    const cost = upgradeCosts[type][level - 1];
    if (data.money < cost) {
      alert("Pul yetarli emas! Yana poyga qiling.");
      return;
    }

    data.money -= cost;
    data.upgrades[type]++;
    saveData();
    updateMoney();
    renderUpgrades();
  });
});

// ==========================================
// GAME CANVAS
// ==========================================

const canvas = $("gameCanvas");
const ctx = canvas.getContext("2d");

const W = 450;
const H = 600;

const road = {
  left: 72,
  right: 378,
  laneWidth: 102,
  lanes: [123, 225, 327]
};

const player = {
  x: 225,
  y: 475,
  width: 43,
  height: 78,
  angle: 0
};

let game = {};
let animationId = null;
let lastFrame = 0;
let raceRunning = false;
let racePaused = false;
let raceOver = false;
let countdownTimer = null;

const keys = {
  left: false,
  right: false,
  gas: false,
  brake: false,
  nitro: false
};

function resetGame() {
  game = {
    distance: 0,
    score: 0,
    speed: 0,
    maxSpeed: 0,
    roadOffset: 0,
    traffic: [],
    coins: [],
    spawnTimer: 0,
    coinTimer: 0,
    hits: 0,
    nitro: 100,
    nitroActive: false,
    time: 0,
    reward: 0,
    targetDistance: 2500,
    lastReward: 0
  };

  player.x = 225;
  player.y = 475;
  player.angle = 0;
  lastFrame = 0;

  $("distance").textContent = "0 m";
  $("speed").textContent = "0 km/h";
  $("raceScore").textContent = "0";
  $("nitroBar").style.width = "100%";
  $("gameMessage").classList.remove("show");
  $("countdown").style.display = "none";
}

function startRace() {
  stopRace();
  resetGame();
  showScreen("game");

  raceOver = false;
  racePaused = false;
  raceRunning = true;

  const countdown = $("countdown");
  countdown.style.display = "grid";

  let count = 3;
  countdown.textContent = count;

  const tick = () => {
    count--;
    if (count > 0) {
      countdown.textContent = count;
    } else {
      countdown.textContent = "GO!";
      setTimeout(() => {
        countdown.style.display = "none";
        if (raceRunning && !racePaused) {
          lastFrame = performance.now();
          animationId = requestAnimationFrame(gameLoop);
        }
      }, 550);
      clearInterval(countdownTimer);
    }
  };

  countdownTimer = setInterval(tick, 700);
}

function stopRace() {
  raceRunning = false;
  racePaused = false;
  clearInterval(countdownTimer);
  if (animationId) cancelAnimationFrame(animationId);
  animationId = null;
  Object.keys(keys).forEach(key => keys[key] = false);
}

function pauseRace() {
  if (!raceRunning || raceOver) return;
  racePaused = true;
  if (animationId) cancelAnimationFrame(animationId);
  animationId = null;

  $("messageEyebrow").textContent = "RACE PAUSED";
  $("messageTitle").textContent = "PAUSED";
  $("messageText").textContent = "Poyga vaqtincha to‘xtatildi.";
  $("resumeBtn").style.display = "block";
  $("restartBtn").textContent = "QAYTA BOSHLASH";
  $("gameMessage").classList.add("show");
}

function resumeRace() {
  if (!raceRunning || raceOver) return;
  racePaused = false;
  $("gameMessage").classList.remove("show");
  lastFrame = performance.now();
  animationId = requestAnimationFrame(gameLoop);
}

$("pauseBtn").addEventListener("click", pauseRace);
$("resumeBtn").addEventListener("click", resumeRace);
$("restartBtn").addEventListener("click", startRace);
$("exitBtn").addEventListener("click", () => {
  stopRace();
  showScreen("home");
});

// ==========================================
// INPUT CONTROLS
// ==========================================

function setKey(key, value) {
  keys[key] = value;
}

function bindHoldButton(id, key) {
  const button = $(id);

  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    setKey(key, true);
    button.classList.add("pressed");
  });

  const release = event => {
    event.preventDefault();
    setKey(key, false);
    button.classList.remove("pressed");
  };

  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
}

bindHoldButton("leftBtn", "left");
bindHoldButton("rightBtn", "right");
bindHoldButton("gasBtn", "gas");
bindHoldButton("brakeBtn", "brake");
bindHoldButton("nitroBtn", "nitro");

document.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();

  if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(key)) {
    event.preventDefault();
  }

  if (key === "arrowleft" || key === "a") keys.left = true;
  if (key === "arrowright" || key === "d") keys.right = true;
  if (key === "arrowup" || key === "w") keys.gas = true;
  if (key === "arrowdown" || key === "s") keys.brake = true;
  if (key === " ") keys.nitro = true;

  if (key === "escape") {
    if (raceRunning && !racePaused) pauseRace();
    else if (racePaused) resumeRace();
  }
});

document.addEventListener("keyup", event => {
  const key = event.key.toLowerCase();
  if (key === "arrowleft" || key === "a") keys.left = false;
  if (key === "arrowright" || key === "d") keys.right = false;
  if (key === "arrowup" || key === "w") keys.gas = false;
  if (key === "arrowdown" || key === "s") keys.brake = false;
  if (key === " ") keys.nitro = false;
});

window.addEventListener("blur", () => {
  Object.keys(keys).forEach(key => keys[key] = false);
});

// ==========================================
// DRAWING
// ==========================================

function drawRoad() {
  ctx.fillStyle = "#173b2e";
  ctx.fillRect(0, 0, W, H);

  // Grass details
  for (let y = -30; y < H + 30; y += 45) {
    const offset = (game.roadOffset * .7) % 45;
    ctx.fillStyle = "#1c4937";
    ctx.fillRect(10, y + offset, 25, 18);
    ctx.fillRect(415, y + offset, 24, 18);
    ctx.fillStyle = "#244f3b";
    ctx.fillRect(42, y + offset + 12, 12, 5);
    ctx.fillRect(395, y + offset + 12, 12, 5);
  }

  // Road surface
  ctx.fillStyle = "#303640";
  ctx.fillRect(road.left, 0, road.right - road.left, H);

  // Road edges
  ctx.fillStyle = "#d5d5d5";
  ctx.fillRect(road.left - 7, 0, 7, H);
  ctx.fillRect(road.right, 0, 7, H);

  // Kerb marks
  for (let y = -40; y < H + 40; y += 42) {
    const offset = (game.roadOffset * 1.2) % 42;
    ctx.fillStyle = "#e64c43";
    ctx.fillRect(road.left - 7, y + offset, 7, 20);
    ctx.fillRect(road.right, y + offset, 7, 20);
  }

  // Lane divider lines
  ctx.strokeStyle = "#e7e4cf";
  ctx.lineWidth = 3;
  ctx.setLineDash([32, 28]);
  ctx.lineDashOffset = game.roadOffset % 60;

  [174, 276].forEach(x => {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  });

  ctx.setLineDash([]);

  // Road lights
  for (let y = -20; y < H + 30; y += 110) {
    const offset = (game.roadOffset * .9) % 110;
    ctx.fillStyle = "#f4c45e";
    ctx.fillRect(road.left - 28, y + offset, 8, 18);
    ctx.fillRect(road.right + 20, y + offset, 8, 18);
  }
}

function roundedRect(x, y, width, height, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
}

function drawCar(x, y, color, isPlayer = false, emoji = null) {
  ctx.save();
  ctx.translate(x, y);

  if (isPlayer) ctx.rotate(player.angle);

  // Shadow
  ctx.fillStyle = "#0008";
  ctx.beginPath();
  ctx.ellipse(3, 8, 25, 39, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wheels
  roundedRect(-24, -27, 8, 22, 3, "#101116");
  roundedRect(16, -27, 8, 22, 3, "#101116");
  roundedRect(-24, 12, 8, 22, 3, "#101116");
  roundedRect(16, 12, 8, 22, 3, "#101116");

  // Body
  roundedRect(-19, -38, 38, 76, 11, color);
  roundedRect(-15, -29, 30, 24, 7, "#172b3c");
  roundedRect(-15, 5, 30, 19, 6, "#1c2e3b");

  // Glass shine
  ctx.fillStyle = "#b6e4ed55";
  ctx.fillRect(-12, -26, 3, 17);
  ctx.fillRect(9, 8, 3, 12);

  // Roof
  roundedRect(-14, -5, 28, 13, 4, color);

  // Lights
  roundedRect(-15, -36, 8, 4, 2, "#fff2c5");
  roundedRect(7, -36, 8, 4, 2, "#fff2c5");
  roundedRect(-15, 32, 8, 4, 2, "#ff3333");
  roundedRect(7, 32, 8, 4, 2, "#ff3333");

  if (isPlayer && game.nitroActive) {
    ctx.fillStyle = "#49cfff";
    ctx.shadowColor = "#00bfff";
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.moveTo(-8, 37);
    ctx.lineTo(0, 58 + Math.random() * 12);
    ctx.lineTo(8, 37);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  ctx.restore();

  if (emoji) {
    ctx.save();
    ctx.font = "20px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(emoji, x, y + 7);
    ctx.restore();
  }
}

function drawCoin(coin) {
  ctx.save();
  ctx.translate(coin.x, coin.y);
  ctx.fillStyle = "#f7ba2e";
  ctx.shadowColor = "#f7ba2e";
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#8b5911";
  ctx.font = "bold 14px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("◆", 0, 1);
  ctx.restore();
}

function drawGame() {
  drawRoad();

  game.coins.forEach(drawCoin);

  game.traffic.forEach(car => {
    drawCar(car.x, car.y, car.color);
  });

  drawCar(player.x, player.y, currentCar().id === 2 ? "#d83c35" : "#e9a82c", true);

  // HUD overlay
  ctx.fillStyle = "#ffffff99";
  ctx.font = "bold 10px Orbitron, sans-serif";
  ctx.fillText("CITY HIGHWAY", 15, 22);
}

// ==========================================
// TRAFFIC AND COINS
// ==========================================

const trafficColors = [
  "#cf4141", "#3d9bd2", "#e4e7eb", "#a65acb",
  "#e9a52d", "#4cbd83", "#4e5e7c"
];

function spawnTraffic() {
  const lane = road.lanes[Math.floor(Math.random() * road.lanes.length)];
  const colors = trafficColors;
  game.traffic.push({
    x: lane,
    y: -70,
    width: 42,
    height: 76,
    color: colors[Math.floor(Math.random() * colors.length)],
    speed: 0.45 + Math.random() * 0.5
  });
}

function spawnCoin() {
  const lane = road.lanes[Math.floor(Math.random() * road.lanes.length)];
  game.coins.push({ x: lane, y: -30, taken: false });
}

function checkCollision(a, b) {
  return (
    Math.abs(a.x - b.x) < 34 &&
    Math.abs(a.y - b.y) < 55
  );
}

// ==========================================
// GAME UPDATE
// ==========================================

function updateGame(dt) {
  const car = currentCar();
  const engineBonus = (data.upgrades.engine - 1) * 0.09;
  const handlingBonus = (data.upgrades.handling - 1) * 0.12;
  const maxSpeed = 270 + car.speed * 1.8 + engineBonus * 150;

  if (keys.gas) game.speed += 210 * dt;
  else game.speed -= 55 * dt;

  if (keys.brake) game.speed -= 280 * dt;

  game.speed = Math.max(0, Math.min(maxSpeed, game.speed));

  game.nitroActive = keys.nitro && game.nitro > 0 && game.speed > 30;

  if (game.nitroActive) {
    game.speed = Math.min(maxSpeed + 110, game.speed + 260 * dt);
    game.nitro -= (16 - data.upgrades.nitro * 1.8) * dt;
  } else {
    game.nitro = Math.min(100, game.nitro + (5 + data.upgrades.nitro) * dt);
  }

  const steerStrength = (155 + car.handling * 1.25 + handlingBonus * 100) * dt;
  const steerFactor = 0.45 + game.speed / 250;

  if (keys.left) {
    player.x -= steerStrength * steerFactor;
    player.angle = Math.max(-0.27, player.angle - 2.5 * dt);
  } else if (keys.right) {
    player.x += steerStrength * steerFactor;
    player.angle = Math.min(0.27, player.angle + 2.5 * dt);
  } else {
    player.angle *= Math.pow(0.05, dt);
  }

  player.x = Math.max(road.left + 27, Math.min(road.right - 27, player.x));

  const worldSpeed = game.speed * 0.72;
  game.roadOffset += worldSpeed * dt;
  game.distance += game.speed * dt * 0.045;
  game.score = Math.floor(game.distance * 2);

  // Traffic spawning
  game.spawnTimer -= dt;
  const spawnRate = Math.max(0.65, 1.55 - game.speed / 500);

  if (game.spawnTimer <= 0) {
    spawnTraffic();
    game.spawnTimer = spawnRate + Math.random() * 0.55;
  }

  // Coins spawning
  game.coinTimer -= dt;
  if (game.coinTimer <= 0) {
    spawnCoin();
    game.coinTimer = 2.2 + Math.random() * 1.7;
  }

  game.traffic.forEach(car => {
    car.y += (worldSpeed * car.speed + 65) * dt;
  });

  game.coins.forEach(coin => {
    coin.y += (worldSpeed + 70) * dt;
  });

  // Remove objects outside screen
  game.traffic = game.traffic.filter(car => car.y < H + 100);
  game.coins = game.coins.filter(coin => coin.y < H + 50 && !coin.taken);

  // Collision
  for (const car of game.traffic) {
    if (!car.hit && checkCollision(player, car)) {
      car.hit = true;
      game.hits++;
      game.speed *= 0.45;
      game.score = Math.max(0, game.score - 100);

      if (game.hits >= 3) {
        finishRace(false);
        return;
      }
    }
  }

  // Coin collection
  for (const coin of game.coins) {
    if (!coin.taken && Math.abs(player.x - coin.x) < 30 && Math.abs(player.y - coin.y) < 45) {
      coin.taken = true;
      data.money += 50;
      data.earned += 50;
      game.reward += 50;
      updateMoney();
      saveData();
      playBeep(800);
    }
  }

  if (game.distance >= game.targetDistance) {
    finishRace(true);
    return;
  }

  $("distance").textContent = Math.floor(game.distance) + " m";
  $("speed").textContent = Math.floor(game.speed) + " km/h";
  $("raceScore").textContent = game.score.toLocaleString();
  $("nitroBar").style.width = Math.max(0, game.nitro) + "%";
}

// ==========================================
// FINISH RACE
// ==========================================

function finishRace(won) {
  if (raceOver) return;

  raceOver = true;
  racePaused = true;
  if (animationId) cancelAnimationFrame(animationId);
  animationId = null;

  const distance = Math.floor(game.distance);
  const reward = Math.max(100, Math.floor(distance * (won ? 0.8 : 0.25))) + game.reward;

  data.money += reward;
  data.earned += reward;
  data.best = Math.max(data.best, distance);

  if (won) data.wins++;

  saveData();
  updateMoney();

  $("messageEyebrow").textContent = won ? "MISSION COMPLETE" : "RACE OVER";
  $("messageTitle").textContent = won ? "YOU WIN!" : "CRASHED!";
  $("messageText").textContent =
    `Masofa: ${distance} m · Mukofot: ${reward.toLocaleString()} ◆ · Urilishlar: ${game.hits}/3`;

  $("resumeBtn").style.display = "none";
  $("restartBtn").textContent = "YANA POYGA";
  $("gameMessage").classList.add("show");
  playBeep(won ? 1000 : 220);
}

// ==========================================
// MAIN LOOP
// ==========================================

function gameLoop(timestamp) {
  if (!raceRunning || racePaused || raceOver) return;

  const dt = Math.min((timestamp - lastFrame) / 1000 || 0, 0.035);
  lastFrame = timestamp;

  updateGame(dt);
  drawGame();

  if (!raceOver && raceRunning && !racePaused) {
    animationId = requestAnimationFrame(gameLoop);
  }
}

// ==========================================
// SOUND
// ==========================================

let audioContext = null;

function playBeep(frequency = 500) {
  if (!data.sound) return;

  try {
    audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === "suspended") audioContext.resume();

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.07, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.13);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.14);
  } catch (error) {
    // Audio is optional; game remains playable without it.
  }
}

$("soundBtn").addEventListener("click", () => {
  data.sound = !data.sound;
  $("soundBtn").textContent = data.sound ? "🔊" : "🔇";
  saveData();
});

// ==========================================
// INITIALIZATION
// ==========================================

function init() {
  updateMoney();
  renderGarage();
  renderUpgrades();
  $("soundBtn").textContent = data.sound ? "🔊" : "🔇";

  // Draw a static road before the first race.
  game = { roadOffset: 0, traffic: [], coins: [], nitroActive: false };
  drawRoad();
  drawCar(player.x, player.y, "#e9a82c", true);
}

init();
