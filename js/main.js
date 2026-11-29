/**
 * Mini Slingshot Challenge — Friends Edition
 * Minimal setup:
 *   1. Show a dark, colorful loading screen with the game title.
 *   2. Load Phaser 3.60.0 from the CDN, then initialize it.
 *   3. Show a "Game engine ready" message when initialization succeeds.
 *
 * NO gameplay, physics, levels, or sound yet.
 */

function vibrate(ms){ if (navigator && typeof navigator.vibrate==='function') { try { navigator.vibrate(ms); } catch(e){} } }

/* ------------------------------------------------------------------
 * Step 1 — Error handling: check that Phaser actually loaded.
 * The CDN script creates a global `Phaser` object.
 * ------------------------------------------------------------------ */
if (typeof Phaser === 'undefined') {
  const msg = document.getElementById('ready-message');
  msg.textContent =
    '⚠️  Error: Phaser failed to load. Check your internet connection and the CDN URL in index.html.';
  msg.classList.remove('hidden');
  console.error('Phaser is not defined. Did the CDN script fail to load?');
  throw new Error('Phaser failed to load');
}

/* ------------------------------------------------------------------
 * Step 2 — A tiny "Boot" scene that:
 *   - shows the "Game engine ready" message
 *   - hides the loading screen
 * ------------------------------------------------------------------ */
class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    // Load the five photos that live in the project root (relative to index.html).
    this.load.image('kaif', 'kaif.png');
    this.load.image('ik', 'ik .png');
    this.load.image('biku', 'biku pal.png');
    this.load.image('vikash', 'vikash rangdaar.png');
    this.load.image('group', 'new group.png');
    this.load.image('mountain', 'assets/mountain.jpg');
  }

  create() {
    const msg = document.getElementById('ready-message');
    if (msg) {
      msg.classList.add('hidden');
    }
    const loading = document.getElementById('loading-screen');
    if (loading) {
      loading.style.display = 'none';
    }
    this.scene.start('TitleScene');
  }
}

/* ------------------------------------------------------------------
 * Tiny original Web Audio synth: melody, win jingle, fall sound.
 * No external files. Starts only after user interaction.
 * ------------------------------------------------------------------ */
const GameAudio = {
  context: null,
  musicTimer: null,
  musicStep: 0,
  victoryPlayed: false,
  enabled: true,
  melody: [523.25, 587.33, 659.25, 587.33, 523.25, 440.0, 493.88, 523.25],
  ensure(unlock) {
    if (!this.enabled) {
      return null;
    }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) {
        return null;
      }
      if (!this.context) {
        this.context = new AudioContext();
      }
      if (unlock && this.context.state === 'suspended') {
        this.context.resume();
      }
      return this.context.state === 'running' ? this.context : null;
    } catch (error) {
      return null;
    }
  },
  tone(when, frequency, seconds, type, volume) {
    const context = this.ensure(false);
    if (!context) {
      return;
    }
    const startAt = context.currentTime + Math.max(when, 0);
    const voice = context.createOscillator();
    const gain = context.createGain();
    voice.type = type || 'triangle';
    voice.frequency.setValueAtTime(frequency, startAt);
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(volume || 0.08, startAt + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + seconds);
    voice.connect(gain);
    gain.connect(context.destination);
    voice.start(startAt);
    voice.stop(startAt + seconds + 0.05);
  },
  startMusic() {
    if (!this.enabled || this.musicTimer) {
      return;
    }
    if (!this.ensure(true)) {
      return;
    }
    this.musicStep = 0;
    this.musicTimer = setInterval(() => {
      if (!this.enabled) {
        this.stopMusic();
        return;
      }
      if (!this.ensure(false)) {
        return;
      }
      const note = this.melody[this.musicStep % this.melody.length];
      this.tone(0, note, 0.34, 'triangle', 0.055);
      this.tone(0, note / 2, 0.3, 'sine', 0.035);
      this.musicStep += 1;
    }, 430);
  },
  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  },
  playVictory() {
    if (!this.enabled || this.victoryPlayed) {
      return;
    }
    if (!this.ensure(true)) {
      return;
    }
    this.victoryPlayed = true;
    this.stopMusic();
    [523.25, 659.25, 783.99, 1046.5].forEach((note, index) => {
      this.tone(index * 0.14, note, 0.36, 'square', 0.07);
    });
  },
  playFall() {
    if (!this.enabled) {
      return;
    }
    if (!this.ensure(false)) {
      return;
    }
    this.tone(0, 620, 0.12, 'square', 0.07);
    this.tone(0.1, 430, 0.16, 'square', 0.07);
    this.tone(0.22, 250, 0.22, 'sawtooth', 0.05);
  },
  resetRound() {
    this.victoryPlayed = false;
  }
};

/* ------------------------------------------------------------------
 * Shared photo helpers.
 * ------------------------------------------------------------------ */
function photoFace(scene, key, x, y, diameter, ring) {
  if (!scene.textures.exists(key)) {
    scene.add.text(x, y, 'Missing ' + key, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '16px',
      color: '#ff8080'
    }).setOrigin(0.5);
    return null;
  }

  const photo = scene.add.image(x, y, key);
  photo.setScale(Math.max(diameter / photo.width, diameter / photo.height));

  const cutter = scene.make.graphics({ x: 0, y: 0, add: false });
  cutter.fillStyle(0xffffff, 1);
  cutter.fillCircle(x, y, diameter / 2);
  photo.setMask(cutter.createGeometryMask());

  const outline = scene.add.graphics();
  outline.lineStyle(3, ring === undefined ? 0xffffff : ring, 1);
  outline.strokeCircle(x, y, diameter / 2);
  return photo;
}

function fittedPhoto(scene, key, x, y, maxWidth, maxHeight) {
  // Rectangular portrait-style preview: preserve aspect ratio, never stretch.
  if (!scene.textures.exists(key)) {
    scene.add.text(x, y, 'Missing ' + key, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '16px',
      color: '#ff8080'
    }).setOrigin(0.5);
    return null;
  }

  const photo = scene.add.image(x, y, key);
  const pictureScale = Math.min(maxWidth / photo.width, maxHeight / photo.height);
  photo.setScale(pictureScale);
  const displayWidth = photo.width * photo.scaleX;
  const displayHeight = photo.height * photo.scaleY;

  const frame = scene.add.graphics();
  frame.lineStyle(8, 0xffffff, 1);
  frame.strokeRect(x - displayWidth / 2, y - displayHeight / 2, displayWidth, displayHeight);
  return photo;
}

function makeCircularFaceTexture(scene, key, diameter) {
  const faceKey = key + '-face-' + diameter;
  if (scene.textures.exists(faceKey)) {
    return faceKey;
  }

  const original = scene.textures.get(key);
  const source = original ? original.getSourceImage() : null;
  if (!source || !(source.width > 0) || !(source.height > 0)) {
    return null;
  }

  // NOTE: Phaser 3.60 TextureManager has createCanvas(), not addCanvas().
  if (typeof scene.textures.createCanvas !== 'function') {
    return null;
  }
  const faceTexture = scene.textures.createCanvas(faceKey, diameter, diameter);
  if (!faceTexture) {
    return null;
  }
  const context = faceTexture.context ||
    (typeof faceTexture.getContext === 'function' ? faceTexture.getContext() : null);
  if (!context) {
    scene.textures.remove(faceKey);
    return null;
  }
  const portraitFocus = Math.min(0.42, Math.max(0.28, source.height / (source.width + source.height)));
  const cover = Math.max(diameter / source.width, diameter / source.height);
  const drawWidth = source.width * cover;
  const drawHeight = source.height * cover;
  const faceCenterX = diameter / 2;
  const faceCenterY = diameter * portraitFocus + (diameter / 2 - diameter * portraitFocus) * 0.35;

  context.clearRect(0, 0, diameter, diameter);
  context.save();
  context.beginPath();
  context.arc(faceCenterX, faceCenterY, diameter / 2, 0, Math.PI * 2);
  context.clip();
  context.drawImage(source, faceCenterX - drawWidth / 2, faceCenterY - drawHeight / 2, drawWidth, drawHeight);
  context.restore();
  if (typeof faceTexture.refresh === 'function') {
    faceTexture.refresh();
  }
  return faceKey;
}

const Progress = {
  key: 'slingshot_progress',
  load() {
    try { return JSON.parse(localStorage.getItem(this.key)) || { unlocked: 1, completed: {}, scores: {}, stars: {} }; }
    catch (e) { return { unlocked: 1, completed: {}, scores: {}, stars: {} }; }
  },
  save(data) { localStorage.setItem(this.key, JSON.stringify(data)); },
  complete(level, score) {
    const d = this.load();
    d.completed[level] = true;
    d.scores[level] = Math.max(d.scores[level] || 0, score);
    if (level + 1 > d.unlocked) d.unlocked = level + 1;
    if (d.unlocked > 20) d.unlocked = 20;
    this.save(d);
  }
};

class LevelSelectScene extends Phaser.Scene {
  constructor() { super('LevelSelectScene'); }
  create() {
    this.cameras.main.setBackgroundColor('#123a6d');
    this.add.text(450, 60, 'LEVEL SELECT', { fontFamily:'Arial', fontSize:'44px', color:'#fff', fontStyle:'bold', stroke:'#10233f', strokeThickness:6 }).setOrigin(0.5);
    const data = Progress.load();
    const back = createPremiumButton(this, 80, 40, '< Menu', () => this.scene.start('TitleScene'));
    const cols = 5;
    for (let i=1;i<=20;i++){
      const r = Math.floor((i-1)/cols);
      const c = (i-1)%cols;
      const x = 150 + c*150;
      const y = 130 + r*90;
      const unlocked = i <= data.unlocked;
      const completed = data.completed[i];
      const color = completed ? 0x4caf50 : (unlocked ? 0x2196f3 : 0x555555);
      const box = this.add.rectangle(x,y,110,80,color).setStrokeStyle(4,0x10233f);
      this.add.text(x,y,String(i), {fontFamily:'Arial',fontSize:'32px',color:'#fff',fontStyle:'bold'}).setOrigin(0.5);
      if (!unlocked) this.add.text(x,y+20,'🔒',{fontSize:'18px'}).setOrigin(0.5);
      if (completed) this.add.text(x,y+20,'✓',{fontSize:'18px',color:'#fff'}).setOrigin(0.5);
      if (unlocked) {
        box.setInteractive({useHandCursor:true});
        box.on('pointerdown', () => { GameAudio.ensure(true); GameAudio.startMusic(); this.scene.start('GameScene',{level:i}); });
      }
    }
  }
}
function createPremiumButton(scene, x, y, label, onClick) {
  const container = scene.add.container(x, y);
  const g = scene.add.graphics();
  g.fillStyle(0x1e6e3c, 1);
  g.fillRoundedRect(-90, -24, 180, 48, 14);
  g.fillStyle(0x2e9e5f, 1);
  g.fillRoundedRect(-90, -24, 180, 24, 14);
  g.lineStyle(3, 0xffffff, 0.9);
  g.strokeRoundedRect(-90, -24, 180, 48, 14);
  const text = scene.add.text(0, 0, label, { fontFamily:'Arial', fontSize:'20px', color:'#fff', fontStyle:'bold' }).setOrigin(0.5);
  container.add([g, text]);
  container.setSize(180, 48);
  container.setInteractive({ useHandCursor: true });
  container.on('pointerover', () => container.setScale(1.05));
  container.on('pointerout', () => container.setScale(1));
  container.on('pointerdown', () => { container.setScale(0.95); if (onClick) onClick(); });
  container.on('pointerup', () => container.setScale(1.05));
  return container;
}

class TitleScene extends Phaser.Scene {
  constructor() { super('TitleScene'); }
  create() {
    GameAudio.stopMusic();
    GameAudio.resetRound();
    this.cameras.main.setBackgroundColor('#123a6d');
    const ready = document.getElementById('ready-message');
    if (ready) {
      ready.classList.add('hidden');
    }

    this.titleTime = 0;
    const sky = this.add.graphics();
    sky.fillStyle(0x1d5fa8, 1);
    sky.fillRect(0, 0, 900, 470);
    sky.fillStyle(0x67b7f0, 1);
    sky.fillRect(0, 320, 900, 150);
    sky.fillStyle(0x2f9e5f, 1);
    sky.fillRect(0, 470, 900, 170);
    sky.lineStyle(5, 0x1e6e3c, 1);
    sky.lineBetween(0, 470, 900, 470);
    this.titleDecor = this.add.graphics();
    this.titleDecor.setDepth(1);
    this.titleBirds = [];
    for (let bird = 0; bird < 3; bird += 1) {
      this.titleBirds.push({ x: 120 + bird * 260, y: 130 + bird * 28, speed: 22 + bird * 8 });
    }

    this.add.text(450, 62, 'MINI SLINGSHOT', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '52px',
      color: '#ffffff',
      fontStyle: 'bold',
      stroke: '#10233f',
      strokeThickness: 8
    }).setOrigin(0.5);
    this.add.text(450, 110, 'CHALLENGE • FRIENDS EDITION', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '22px',
      color: '#ffd166',
      fontStyle: 'bold',
      stroke: '#10233f',
      strokeThickness: 5
    }).setOrigin(0.5);

    const card = this.add.graphics().setDepth(2);
    card.fillStyle(0x000000, 0.22);
    card.fillRoundedRect(152, 152, 616, 336, 28);
    card.fillStyle(0xffffff, 1);
    card.fillRoundedRect(142, 142, 616, 336, 28);
    card.fillStyle(0x10233f, 1);
    card.fillRoundedRect(150, 150, 600, 320, 20);
    const groupPhoto = fittedPhoto(this, 'group', 450, 310, 572, 292);
    if (groupPhoto) {
      // The card frame is drawn at depth 2; keep the photo above it.
      groupPhoto.setDepth(3);
    }

    const beginGame = () => {
      if (this.startingGame) {
        return;
      }
      this.startingGame = true;
      GameAudio.ensure(true);
      GameAudio.startMusic();
      this.scene.start('LevelSelectScene');
    };
    this.startingGame = false;
    this.playPulse = 0;

    this.playButton = createPremiumButton(this, 450, 545, 'PLAY', beginGame);

    // A GAME BY KAIF premium badge
    const badgeContainer = this.add.container(450, 612).setDepth(4);
    badgeContainer.setScale(0.7);

    // Outer neon glow
    const badgeGlow = this.add.graphics();
    badgeGlow.fillStyle(0xffd700, 0.12);
    badgeGlow.fillRoundedRect(-116, -31, 232, 62, 18);

    // Dark transparent rounded background
    const badgeBg = this.add.graphics();
    badgeBg.fillStyle(0x000000, 0.82);
    badgeBg.fillRoundedRect(-110, -26, 220, 52, 14);
    badgeBg.lineStyle(3, 0xffd700, 0.95);
    badgeBg.strokeRoundedRect(-110, -26, 220, 52, 14);

    // Inner subtle highlight border
    badgeBg.lineStyle(1, 0xffffff, 0.3);
    badgeBg.strokeRoundedRect(-104, -20, 208, 40, 12);

    // "A GAME BY" small text
    const gameByText = this.add.text(0, -9, 'A GAME BY', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '13px',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    // "KAIF" large bold text
    const kaifText = this.add.text(0, 7, 'KAIF', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '26px',
      color: '#ffd700',
      fontStyle: 'bold',
      stroke: '#10233f',
      strokeThickness: 3
    }).setOrigin(0.5);

    badgeContainer.add([badgeGlow, badgeBg, gameByText, kaifText]);

    // Entrance animation: zoom-in with bounce/pop
    this.tweens.add({
      targets: badgeContainer,
      scale: 1,
      duration: 700,
      ease: 'Back.Out',
      delay: 150
    });

    // Store for continuous gentle pulse
    this.badgeContainer = badgeContainer;
    this.badgePulseTime = 0;

    this.playButton.on('pointerdown', beginGame);
    this.input.once('pointerdown', (pointer) => {
      if (this.playButton.getBounds().contains(pointer.x, pointer.y)) {
        return;
      }
      beginGame();
    });
  }

  update(time, delta) {
    const seconds = Math.min(delta, 50) / 1000;
    this.titleTime = (this.titleTime || 0) + seconds;
    this.playPulse = (this.playPulse || 0) + seconds;
    if (this.playButton) {
      const pulse = 1 + Math.sin(this.playPulse * 5) * 0.035;
      this.playButton.setScale(pulse);
    }
    if (this.badgeContainer) {
      this.badgePulseTime = (this.badgePulseTime || 0) + delta * 0.0015;
      const badgePulse = 1 + Math.sin(this.badgePulseTime) * 0.025;
      this.badgeContainer.setScale(badgePulse);
    }
    if (this.titleDecor) {
      this.titleDecor.clear();
      this.titleDecor.fillStyle(0xffffff, 0.9);
      this.titleBirds.forEach((bird, index) => {
        bird.x += bird.speed * seconds;
        if (bird.x > 950) {
          bird.x = -50;
        }
        const flap = Math.sin((this.titleTime || 0) * 8 + index * 2) * 4;
        this.titleDecor.lineStyle(3, 0x10233f, 1);
        this.titleDecor.beginPath();
        this.titleDecor.moveTo(bird.x - 14, bird.y + flap);
        this.titleDecor.lineTo(bird.x, bird.y);
        this.titleDecor.lineTo(bird.x + 14, bird.y + flap);
        this.titleDecor.strokePath();
        this.titleDecor.fillEllipse(bird.x - 200, 90 + index * 35, 130, 34);
        this.titleDecor.fillEllipse(bird.x - 120, 78 + index * 35, 100, 28);
      });
  
// Custom Level 1 - Wooden Fortress
// Only Level 1 is changed. Other levels remain untouched.
LEVELS[0] = {
  shots: 9,

  targets: [
    {
      key: "ik",
      name: "Ik",
      color: 16740518,
      face: 62,
      x: 470,
      y: 480,
      supports: ["base1"]
    },
    {
      key: "biku",
      name: "Biku Pal",
      color: 7064575,
      face: 66,
      x: 640,
      y: 480,
      supports: ["base2"]
    },
    {
      key: "vikash",
      name: "Vikash Babu",
      color: 16765503,
      face: 62,
      x: 810,
      y: 480,
      supports: ["base3"]
    },
    {
      key: "ik",
      name: "Ik",
      color: 16740518,
      face: 62,
      x: 550,
      y: 380,
      supports: ["mid1"]
    },
    {
      key: "biku",
      name: "Biku Pal",
      color: 7064575,
      face: 66,
      x: 730,
      y: 380,
      supports: ["mid2"]
    }
  ],

  blocks: [
    // Ground platforms
    { id: "base1", x: 470, y: 526, w: 140, h: 18, color: 12876611, edge: 5977111, hp: 5 },
    { id: "base2", x: 640, y: 526, w: 140, h: 18, color: 12876611, edge: 5977111, hp: 5 },
    { id: "base3", x: 810, y: 526, w: 140, h: 18, color: 12876611, edge: 5977111, hp: 5 },

    // Left tower pillars
    { id: "left1", x: 410, y: 470, w: 18, h: 94, color: 12876611, edge: 5977111, hp: 4 },
    { id: "left2", x: 530, y: 470, w: 18, h: 94, color: 12876611, edge: 5977111, hp: 4 },

    // Center tower pillars
    { id: "center1", x: 580, y: 470, w: 18, h: 94, color: 12876611, edge: 5977111, hp: 4 },
    { id: "center2", x: 700, y: 470, w: 18, h: 94, color: 12876611, edge: 5977111, hp: 4 },

    // Right tower pillars
    { id: "right1", x: 750, y: 470, w: 18, h: 94, color: 12876611, edge: 5977111, hp: 4 },
    { id: "right2", x: 870, y: 470, w: 18, h: 94, color: 12876611, edge: 5977111, hp: 4 },

    // Upper platforms
    { id: "mid1", x: 550, y: 420, w: 150, h: 18, color: 12876611, edge: 5977111, hp: 5 },
    { id: "mid2", x: 730, y: 420, w: 150, h: 18, color: 12876611, edge: 5977111, hp: 5 },

    // Upper support pillars
    { id: "top1", x: 500, y: 390, w: 18, h: 42, color: 12876611, edge: 5977111, hp: 4 },
    { id: "top2", x: 600, y: 390, w: 18, h: 42, color: 12876611, edge: 5977111, hp: 4 },
    { id: "top3", x: 680, y: 390, w: 18, h: 42, color: 12876611, edge: 5977111, hp: 4 },
    { id: "top4", x: 780, y: 390, w: 18, h: 42, color: 12876611, edge: 5977111, hp: 4 }
  ]
};
// Custom Level 2 - Hard Stone Castle
LEVELS[1] = {
  shots: 8,

  targets: [
    { key: "ik", name: "Ik", color: 16740518, face: 62, x: 440, y: 480, supports: ["base1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 66, x: 580, y: 480, supports: ["base2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 62, x: 720, y: 480, supports: ["base3"] },
    { key: "ik", name: "Ik", color: 16740518, face: 62, x: 510, y: 340, supports: ["mid1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 66, x: 650, y: 340, supports: ["mid2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 62, x: 580, y: 210, supports: ["top1"] }
  ],

  blocks: [
    { id: "base1", x: 440, y: 526, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 9 },
    { id: "base2", x: 580, y: 526, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 9 },
    { id: "base3", x: 720, y: 526, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 9 },

    { id: "left1", x: 380, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 9 },
    { id: "left2", x: 500, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 9 },
    { id: "center1", x: 520, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 9 },
    { id: "center2", x: 640, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 9 },
    { id: "right1", x: 660, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 9 },
    { id: "right2", x: 780, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 9 },

    { id: "mid1", x: 510, y: 380, w: 150, h: 20, color: 8421504, edge: 5263440, hp: 9 },
    { id: "mid2", x: 650, y: 380, w: 150, h: 20, color: 8421504, edge: 5263440, hp: 9 },

    { id: "top1", x: 580, y: 260, w: 180, h: 20, color: 8421504, edge: 5263440, hp: 9 },
    { id: "tower1", x: 490, y: 300, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 9 },
    { id: "tower2", x: 670, y: 300, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 9 }
  ]
};
// Custom Level 3 - Mega Stone Fortress
LEVELS[2] = {
  shots: 9,

  targets: [
    { key: "ik", name: "Ik", color: 16740518, face: 62, x: 420, y: 480, supports: ["base1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 66, x: 560, y: 480, supports: ["base2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 62, x: 700, y: 480, supports: ["base3"] },
    { key: "ik", name: "Ik", color: 16740518, face: 62, x: 490, y: 350, supports: ["mid1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 66, x: 630, y: 350, supports: ["mid2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 62, x: 560, y: 220, supports: ["top1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 66, x: 560, y: 100, supports: ["top2"] }
  ],

  blocks: [
    { id: "base1", x: 420, y: 526, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 10 },
    { id: "base2", x: 560, y: 526, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 10 },
    { id: "base3", x: 700, y: 526, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 10 },

    { id: "left1", x: 360, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 10 },
    { id: "left2", x: 480, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 10 },
    { id: "center1", x: 500, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 10 },
    { id: "center2", x: 620, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 10 },
    { id: "right1", x: 640, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 10 },
    { id: "right2", x: 760, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 10 },

    { id: "mid1", x: 490, y: 390, w: 150, h: 20, color: 8421504, edge: 5263440, hp: 10 },
    { id: "mid2", x: 630, y: 390, w: 150, h: 20, color: 8421504, edge: 5263440, hp: 10 },

    { id: "top1", x: 560, y: 260, w: 180, h: 20, color: 8421504, edge: 5263440, hp: 10 },
    { id: "tower1", x: 470, y: 300, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 10 },
    { id: "tower2", x: 650, y: 300, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 10 },

    { id: "top2", x: 560, y: 140, w: 160, h: 20, color: 8421504, edge: 5263440, hp: 10 },
    { id: "tower3", x: 480, y: 200, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 10 },
    { id: "tower4", x: 640, y: 200, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 10 }
  ]
};
// Custom Level 4 - Mini Target Fortress
LEVELS[3] = {
  shots: 10,

  targets: [
    { key: "ik", name: "Ik", color: 16740518, face: 48, x: 420, y: 480, supports: ["base1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 48, x: 560, y: 480, supports: ["base2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 48, x: 700, y: 480, supports: ["base3"] },

    { key: "ik", name: "Ik", color: 16740518, face: 48, x: 450, y: 350, supports: ["mid1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 48, x: 590, y: 350, supports: ["mid2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 48, x: 730, y: 350, supports: ["mid3"] },

    { key: "ik", name: "Ik", color: 16740518, face: 48, x: 510, y: 200, supports: ["top1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 48, x: 670, y: 200, supports: ["top2"] }
  ],

  blocks: [
    { id: "base1", x: 420, y: 526, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 10 },
    { id: "base2", x: 560, y: 526, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 10 },
    { id: "base3", x: 700, y: 526, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 10 },

    { id: "left1", x: 360, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 10 },
    { id: "left2", x: 480, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 10 },
    { id: "center1", x: 500, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 10 },
    { id: "center2", x: 620, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 10 },
    { id: "right1", x: 640, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 10 },
    { id: "right2", x: 760, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 10 },

    { id: "mid1", x: 450, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 10 },
    { id: "mid2", x: 590, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 10 },
    { id: "mid3", x: 730, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 10 },

    { id: "tower1", x: 450, y: 300, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 10 },
    { id: "tower2", x: 590, y: 300, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 10 },
    { id: "tower3", x: 730, y: 300, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 10 },

    { id: "top1", x: 510, y: 240, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 10 },
    { id: "top2", x: 670, y: 240, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 10 }
  ]
};
// Custom Level 5 - Triple Tower Challenge
LEVELS[4] = {
  shots: 11,

  targets: [
    // Bottom row - 3 targets
    { key: "ik", name: "Ik", color: 16740518, face: 42, x: 420, y: 480, supports: ["base1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 42, x: 560, y: 480, supports: ["base2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 42, x: 700, y: 480, supports: ["base3"] },

    // Middle row - 3 targets
    { key: "biku", name: "Biku Pal", color: 7064575, face: 42, x: 420, y: 350, supports: ["mid1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 42, x: 560, y: 350, supports: ["mid2"] },
    { key: "ik", name: "Ik", color: 16740518, face: 42, x: 700, y: 350, supports: ["mid3"] },

    // Top row - 3 targets
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 42, x: 420, y: 210, supports: ["top1"] },
    { key: "ik", name: "Ik", color: 16740518, face: 42, x: 560, y: 210, supports: ["top2"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 42, x: 700, y: 210, supports: ["top3"] }
  ],

  blocks: [
    // Bottom platforms
    { id: "base1", x: 420, y: 526, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 12 },
    { id: "base2", x: 560, y: 526, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 12 },
    { id: "base3", x: 700, y: 526, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 12 },

    // Bottom tower supports
    { id: "wall1", x: 360, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 12 },
    { id: "wall2", x: 480, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 12 },
    { id: "wall3", x: 500, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 12 },
    { id: "wall4", x: 620, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 12 },
    { id: "wall5", x: 640, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 12 },
    { id: "wall6", x: 760, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 12 },

    // Middle platforms
    { id: "mid1", x: 420, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 12 },
    { id: "mid2", x: 560, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 12 },
    { id: "mid3", x: 700, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 12 },

    // Middle tower supports
    { id: "pillar1", x: 360, y: 320, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 12 },
    { id: "pillar2", x: 480, y: 320, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 12 },
    { id: "pillar3", x: 500, y: 320, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 12 },
    { id: "pillar4", x: 620, y: 320, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 12 },
    { id: "pillar5", x: 640, y: 320, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 12 },
    { id: "pillar6", x: 760, y: 320, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 12 },

    // Top platforms
    { id: "top1", x: 420, y: 250, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 12 },
    { id: "top2", x: 560, y: 250, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 12 },
    { id: "top3", x: 700, y: 250, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 12 }
  ]
};
// Custom Level 6 - Extreme Tower Challenge
LEVELS[5] = {
  shots: 12,

  targets: [
    { key: "ik", name: "Ik", color: 16740518, face: 38, x: 400, y: 480, supports: ["base1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 38, x: 540, y: 480, supports: ["base2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 38, x: 680, y: 480, supports: ["base3"] },

    { key: "biku", name: "Biku Pal", color: 7064575, face: 38, x: 470, y: 350, supports: ["mid1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 38, x: 610, y: 350, supports: ["mid2"] },
    { key: "ik", name: "Ik", color: 16740518, face: 38, x: 750, y: 350, supports: ["mid3"] },

    { key: "ik", name: "Ik", color: 16740518, face: 38, x: 470, y: 220, supports: ["top1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 38, x: 610, y: 220, supports: ["top2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 38, x: 750, y: 220, supports: ["top3"] },

    { key: "biku", name: "Biku Pal", color: 7064575, face: 38, x: 610, y: 90, supports: ["crown"] }
  ],

  blocks: [
    { id: "base1", x: 400, y: 526, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 13 },
    { id: "base2", x: 540, y: 526, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 13 },
    { id: "base3", x: 680, y: 526, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 13 },

    { id: "wall1", x: 340, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 13 },
    { id: "wall2", x: 460, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 13 },
    { id: "wall3", x: 480, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 13 },
    { id: "wall4", x: 600, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 13 },
    { id: "wall5", x: 620, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 13 },
    { id: "wall6", x: 740, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 13 },

    { id: "mid1", x: 470, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 13 },
    { id: "mid2", x: 610, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 13 },
    { id: "mid3", x: 750, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 13 },

    { id: "top1", x: 470, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 13 },
    { id: "top2", x: 610, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 13 },
    { id: "top3", x: 750, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 13 },

    { id: "crown", x: 610, y: 130, w: 180, h: 20, color: 8421504, edge: 5263440, hp: 13 },
    { id: "pillar1", x: 510, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 13 },
    { id: "pillar2", x: 710, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 13 }
  ]
};
// Custom Level 7 - Sky Fortress Challenge
LEVELS[6] = {
  shots: 13,

  targets: [
    { key: "ik", name: "Ik", color: 16740518, face: 34, x: 390, y: 480, supports: ["base1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 34, x: 530, y: 480, supports: ["base2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 34, x: 670, y: 480, supports: ["base3"] },

    { key: "biku", name: "Biku Pal", color: 7064575, face: 34, x: 460, y: 350, supports: ["mid1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 34, x: 600, y: 350, supports: ["mid2"] },
    { key: "ik", name: "Ik", color: 16740518, face: 34, x: 740, y: 350, supports: ["mid3"] },

    { key: "ik", name: "Ik", color: 16740518, face: 34, x: 460, y: 220, supports: ["top1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 34, x: 600, y: 220, supports: ["top2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 34, x: 740, y: 220, supports: ["top3"] },

    { key: "ik", name: "Ik", color: 16740518, face: 34, x: 530, y: 90, supports: ["crown1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 34, x: 670, y: 90, supports: ["crown2"] }
  ],

  blocks: [
    { id: "base1", x: 390, y: 526, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 14 },
    { id: "base2", x: 530, y: 526, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 14 },
    { id: "base3", x: 670, y: 526, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 14 },

    { id: "wall1", x: 330, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 14 },
    { id: "wall2", x: 450, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 14 },
    { id: "wall3", x: 470, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 14 },
    { id: "wall4", x: 590, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 14 },
    { id: "wall5", x: 610, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 14 },
    { id: "wall6", x: 730, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 14 },

    { id: "mid1", x: 460, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 14 },
    { id: "mid2", x: 600, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 14 },
    { id: "mid3", x: 740, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 14 },

    { id: "top1", x: 460, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 14 },
    { id: "top2", x: 600, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 14 },
    { id: "top3", x: 740, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 14 },

    { id: "crown1", x: 530, y: 130, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 14 },
    { id: "crown2", x: 670, y: 130, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 14 },

    { id: "pillar1", x: 470, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 14 },
    { id: "pillar2", x: 590, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 14 },
    { id: "pillar3", x: 610, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 14 },
    { id: "pillar4", x: 730, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 14 }
  ]
};
// Custom Level 8 - Mega Fortress Challenge
LEVELS[7] = {
  shots: 14,

  targets: [
    // Bottom row - 3
    { key: "ik", name: "Ik", color: 16740518, face: 30, x: 390, y: 480, supports: ["base1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 30, x: 530, y: 480, supports: ["base2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 30, x: 670, y: 480, supports: ["base3"] },

    // Second row - 3
    { key: "biku", name: "Biku Pal", color: 7064575, face: 30, x: 460, y: 350, supports: ["mid1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 30, x: 600, y: 350, supports: ["mid2"] },
    { key: "ik", name: "Ik", color: 16740518, face: 30, x: 740, y: 350, supports: ["mid3"] },

    // Third row - 3
    { key: "ik", name: "Ik", color: 16740518, face: 30, x: 460, y: 220, supports: ["top1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 30, x: 600, y: 220, supports: ["top2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 30, x: 740, y: 220, supports: ["top3"] },

    // Top row - 3
    { key: "biku", name: "Biku Pal", color: 7064575, face: 30, x: 460, y: 90, supports: ["crown1"] },
    { key: "ik", name: "Ik", color: 16740518, face: 30, x: 600, y: 90, supports: ["crown2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 30, x: 740, y: 90, supports: ["crown3"] }
  ],

  blocks: [
    { id: "base1", x: 390, y: 526, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 15 },
    { id: "base2", x: 530, y: 526, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 15 },
    { id: "base3", x: 670, y: 526, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 15 },

    { id: "wall1", x: 330, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 15 },
    { id: "wall2", x: 450, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 15 },
    { id: "wall3", x: 470, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 15 },
    { id: "wall4", x: 590, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 15 },
    { id: "wall5", x: 610, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 15 },
    { id: "wall6", x: 730, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 15 },

    { id: "mid1", x: 460, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 15 },
    { id: "mid2", x: 600, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 15 },
    { id: "mid3", x: 740, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 15 },

    { id: "top1", x: 460, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 15 },
    { id: "top2", x: 600, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 15 },
    { id: "top3", x: 740, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 15 },

    { id: "crown1", x: 460, y: 130, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 15 },
    { id: "crown2", x: 600, y: 130, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 15 },
    { id: "crown3", x: 740, y: 130, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 15 },

    { id: "pillar1", x: 400, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 15 },
    { id: "pillar2", x: 540, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 15 },
    { id: "pillar3", x: 680, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 15 },
    { id: "pillar4", x: 800, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 15 }
  ]
};
// Custom Level 9 - Double Castle Challenge
LEVELS[8] = {
  shots: 15,

  targets: [
    // Bottom row - 4
    { key: "ik", name: "Ik", color: 16740518, face: 28, x: 380, y: 480, supports: ["base1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 28, x: 500, y: 480, supports: ["base2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 28, x: 620, y: 480, supports: ["base3"] },
    { key: "ik", name: "Ik", color: 16740518, face: 28, x: 740, y: 480, supports: ["base4"] },

    // Second row - 3
    { key: "biku", name: "Biku Pal", color: 7064575, face: 28, x: 440, y: 350, supports: ["mid1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 28, x: 560, y: 350, supports: ["mid2"] },
    { key: "ik", name: "Ik", color: 16740518, face: 28, x: 680, y: 350, supports: ["mid3"] },

    // Third row - 3
    { key: "ik", name: "Ik", color: 16740518, face: 28, x: 440, y: 220, supports: ["top1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 28, x: 560, y: 220, supports: ["top2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 28, x: 680, y: 220, supports: ["top3"] },

    // Top row - 3
    { key: "biku", name: "Biku Pal", color: 7064575, face: 28, x: 440, y: 90, supports: ["crown1"] },
    { key: "ik", name: "Ik", color: 16740518, face: 28, x: 560, y: 90, supports: ["crown2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 28, x: 680, y: 90, supports: ["crown3"] }
  ],

  blocks: [
    // Base
    { id: "base1", x: 380, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 16 },
    { id: "base2", x: 500, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 16 },
    { id: "base3", x: 620, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 16 },
    { id: "base4", x: 740, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 16 },

    // Lower walls
    { id: "wall1", x: 330, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 16 },
    { id: "wall2", x: 430, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 16 },
    { id: "wall3", x: 450, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 16 },
    { id: "wall4", x: 550, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 16 },
    { id: "wall5", x: 570, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 16 },
    { id: "wall6", x: 670, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 16 },
    { id: "wall7", x: 690, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 16 },
    { id: "wall8", x: 790, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 16 },

    // Middle platforms
    { id: "mid1", x: 440, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 16 },
    { id: "mid2", x: 560, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 16 },
    { id: "mid3", x: 680, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 16 },

    // Upper platforms
    { id: "top1", x: 440, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 16 },
    { id: "top2", x: 560, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 16 },
    { id: "top3", x: 680, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 16 },

    // Crown platforms
    { id: "crown1", x: 440, y: 130, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 16 },
    { id: "crown2", x: 560, y: 130, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 16 },
    { id: "crown3", x: 680, y: 130, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 16 },

    // Upper pillars
    { id: "pillar1", x: 400, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 16 },
    { id: "pillar2", x: 520, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 16 },
    { id: "pillar3", x: 640, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 16 },
    { id: "pillar4", x: 760, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 16 }
  ]
};
// Custom Level 10 - Ultimate Fortress
LEVELS[9] = {
  shots: 16,

  targets: [
    // Bottom row - 4
    { key: "ik", name: "Ik", color: 16740518, face: 26, x: 370, y: 480, supports: ["base1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 26, x: 490, y: 480, supports: ["base2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 26, x: 610, y: 480, supports: ["base3"] },
    { key: "ik", name: "Ik", color: 16740518, face: 26, x: 730, y: 480, supports: ["base4"] },

    // Second row - 4
    { key: "biku", name: "Biku Pal", color: 7064575, face: 26, x: 430, y: 350, supports: ["mid1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 26, x: 550, y: 350, supports: ["mid2"] },
    { key: "ik", name: "Ik", color: 16740518, face: 26, x: 670, y: 350, supports: ["mid3"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 26, x: 790, y: 350, supports: ["mid4"] },

    // Third row - 3
    { key: "ik", name: "Ik", color: 16740518, face: 26, x: 430, y: 220, supports: ["top1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 26, x: 610, y: 220, supports: ["top2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 26, x: 790, y: 220, supports: ["top3"] },

    // Top row - 3
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 26, x: 430, y: 90, supports: ["crown1"] },
    { key: "ik", name: "Ik", color: 16740518, face: 26, x: 610, y: 90, supports: ["crown2"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 26, x: 790, y: 90, supports: ["crown3"] }
  ],

  blocks: [
    // Base platforms
    { id: "base1", x: 370, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 18 },
    { id: "base2", x: 490, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 18 },
    { id: "base3", x: 610, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 18 },
    { id: "base4", x: 730, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 18 },

    // Bottom walls
    { id: "wall1", x: 320, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 18 },
    { id: "wall2", x: 420, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 18 },
    { id: "wall3", x: 440, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 18 },
    { id: "wall4", x: 540, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 18 },
    { id: "wall5", x: 560, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 18 },
    { id: "wall6", x: 660, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 18 },
    { id: "wall7", x: 680, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 18 },
    { id: "wall8", x: 780, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 18 },

    // Middle platforms
    { id: "mid1", x: 430, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 18 },
    { id: "mid2", x: 550, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 18 },
    { id: "mid3", x: 670, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 18 },
    { id: "mid4", x: 790, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 18 },

    // Upper platforms
    { id: "top1", x: 430, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 18 },
    { id: "top2", x: 610, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 18 },
    { id: "top3", x: 790, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 18 },

    // Crown platforms
    { id: "crown1", x: 430, y: 130, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 18 },
    { id: "crown2", x: 610, y: 130, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 18 },
    { id: "crown3", x: 790, y: 130, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 18 },

    // Extra pillars
    { id: "pillar1", x: 390, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 18 },
    { id: "pillar2", x: 510, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 18 },
    { id: "pillar3", x: 570, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 18 },
    { id: "pillar4", x: 690, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 18 },
    { id: "pillar5", x: 750, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 18 }
  ]
};

// Custom Level 11 - Twin Tower Trap
LEVELS[10] = {
  shots: 17,

  targets: [
    // Left tower - bottom row (4)
    { key: "ik", name: "Ik", color: 16740518, face: 26, x: 350, y: 480, supports: ["Lbase1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 26, x: 450, y: 480, supports: ["Lbase2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 26, x: 350, y: 350, supports: ["Lmid1"] },
    { key: "ik", name: "Ik", color: 16740518, face: 26, x: 450, y: 350, supports: ["Lmid2"] },

    // Right tower - bottom row (4)
    { key: "biku", name: "Biku Pal", color: 7064575, face: 26, x: 750, y: 480, supports: ["Rbase1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 26, x: 850, y: 480, supports: ["Rbase2"] },
    { key: "ik", name: "Ik", color: 16740518, face: 26, x: 750, y: 350, supports: ["Rmid1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 26, x: 850, y: 350, supports: ["Rmid2"] },

    // Upper tower targets (4)
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 26, x: 350, y: 220, supports: ["Ltop1"] },
    { key: "ik", name: "Ik", color: 16740518, face: 26, x: 450, y: 220, supports: ["Ltop2"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 26, x: 750, y: 220, supports: ["Rtop1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 26, x: 850, y: 220, supports: ["Rtop2"] },

    // Bridge targets (3)
    { key: "ik", name: "Ik", color: 16740518, face: 26, x: 550, y: 350, supports: ["bridge1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 26, x: 610, y: 220, supports: ["bridge2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 26, x: 670, y: 350, supports: ["bridge3"] }
  ],

  blocks: [
    // Left tower base
    { id: "Lbase1", x: 350, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 22 },
    { id: "Lbase2", x: 450, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 22 },
    { id: "Lwall1", x: 300, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 22 },
    { id: "Lwall2", x: 500, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 22 },

    // Left middle platforms
    { id: "Lmid1", x: 350, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 22 },
    { id: "Lmid2", x: 450, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 22 },
    { id: "Ltop1", x: 350, y: 260, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 22 },
    { id: "Ltop2", x: 450, y: 260, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 22 },

    // Left upper pillars
    { id: "Lpillar1", x: 310, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 22 },
    { id: "Lpillar2", x: 490, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 22 },

    // Right tower base
    { id: "Rbase1", x: 750, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 22 },
    { id: "Rbase2", x: 850, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 22 },
    { id: "Rwall1", x: 700, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 22 },
    { id: "Rwall2", x: 900, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 22 },

    // Right middle and upper platforms
    { id: "Rmid1", x: 750, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 22 },
    { id: "Rmid2", x: 850, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 22 },
    { id: "Rtop1", x: 750, y: 260, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 22 },
    { id: "Rtop2", x: 850, y: 260, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 22 },

    // Right upper pillars
    { id: "Rpillar1", x: 710, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 22 },
    { id: "Rpillar2", x: 890, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 22 },

    // Connecting bridge - wood
    { id: "bridge1", x: 550, y: 460, w: 100, h: 16, color: 10053171, edge: 6636321, hp: 12 },
    { id: "bridge2", x: 610, y: 330, w: 100, h: 16, color: 10053171, edge: 6636321, hp: 12 },
    { id: "bridge3", x: 670, y: 460, w: 100, h: 16, color: 10053171, edge: 6636321, hp: 12 },

    // Bridge support pillars
    { id: "bridgeSupport1", x: 550, y: 410, w: 16, h: 100, color: 10053171, edge: 6636321, hp: 12 },
    { id: "bridgeSupport2", x: 670, y: 410, w: 16, h: 100, color: 10053171, edge: 6636321, hp: 12 }
  ]
};

// Custom Level 12 - Mega Pyramid Challenge
LEVELS[11] = {
  shots: 18,

  targets: [
    // Bottom row - 6
    { key: "ik", name: "Ik", color: 16740518, face: 24, x: 350, y: 480, supports: ["base1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 24, x: 450, y: 480, supports: ["base2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 24, x: 550, y: 480, supports: ["base3"] },
    { key: "ik", name: "Ik", color: 16740518, face: 24, x: 650, y: 480, supports: ["base4"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 24, x: 750, y: 480, supports: ["base5"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 24, x: 850, y: 480, supports: ["base6"] },

    // Second row - 4
    { key: "biku", name: "Biku Pal", color: 7064575, face: 24, x: 400, y: 350, supports: ["mid1"] },
    { key: "ik", name: "Ik", color: 16740518, face: 24, x: 500, y: 350, supports: ["mid2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 24, x: 700, y: 350, supports: ["mid3"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 24, x: 800, y: 350, supports: ["mid4"] },

    // Third row - 3
    { key: "ik", name: "Ik", color: 16740518, face: 24, x: 450, y: 220, supports: ["top1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 24, x: 600, y: 220, supports: ["top2"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 24, x: 750, y: 220, supports: ["top3"] },

    // Top row - 3
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 24, x: 500, y: 90, supports: ["crown1"] },
    { key: "ik", name: "Ik", color: 16740518, face: 24, x: 650, y: 90, supports: ["crown2"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 24, x: 600, y: 40, supports: ["crownTop"] }
  ],

  blocks: [
    // Base platforms
    { id: "base1", x: 350, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
    { id: "base2", x: 450, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
    { id: "base3", x: 550, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
    { id: "base4", x: 650, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
    { id: "base5", x: 750, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
    { id: "base6", x: 850, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },

    // Outer support walls
    { id: "wall1", x: 300, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 24 },
    { id: "wall2", x: 900, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 24 },

    // Second row platforms
    { id: "mid1", x: 400, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
    { id: "mid2", x: 500, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
    { id: "mid3", x: 700, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
    { id: "mid4", x: 800, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },

    // Second row support pillars
    { id: "midWall1", x: 360, y: 330, w: 20, h: 120, color: 8421504, edge: 5263440, hp: 24 },
    { id: "midWall2", x: 540, y: 330, w: 20, h: 120, color: 8421504, edge: 5263440, hp: 24 },
    { id: "midWall3", x: 760, y: 330, w: 20, h: 120, color: 8421504, edge: 5263440, hp: 24 },
    { id: "midWall4", x: 840, y: 330, w: 20, h: 120, color: 8421504, edge: 5263440, hp: 24 },

    // Upper platforms
    { id: "top1", x: 450, y: 260, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
    { id: "top2", x: 600, y: 260, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
    { id: "top3", x: 750, y: 260, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },

    // Upper pillars
    { id: "topWall1", x: 420, y: 200, w: 20, h: 120, color: 8421504, edge: 5263440, hp: 24 },
    { id: "topWall2", x: 570, y: 200, w: 20, h: 120, color: 8421504, edge: 5263440, hp: 24 },
    { id: "topWall3", x: 720, y: 200, w: 20, h: 120, color: 8421504, edge: 5263440, hp: 24 },
    { id: "topWall4", x: 870, y: 200, w: 20, h: 120, color: 8421504, edge: 5263440, hp: 24 },

    // Crown platforms
    { id: "crown1", x: 500, y: 130, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
    { id: "crown2", x: 650, y: 130, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },

    // Top crown support
    { id: "crownTop", x: 600, y: 60, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 }
  ]
};

// Custom Level 13 - Hanging Bridge Fortress
LEVELS[12] = {
  shots: 19,

  targets: [
    // Left tower - 5
    { key: "ik", name: "Ik", color: 16740518, face: 23, x: 350, y: 480, supports: ["Lbase1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 23, x: 450, y: 480, supports: ["Lbase2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 23, x: 350, y: 350, supports: ["Lmid1"] },
    { key: "ik", name: "Ik", color: 16740518, face: 23, x: 450, y: 350, supports: ["Lmid2"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 23, x: 400, y: 220, supports: ["Ltop"] },

    // Right tower - 5
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 23, x: 750, y: 480, supports: ["Rbase1"] },
    { key: "ik", name: "Ik", color: 16740518, face: 23, x: 850, y: 480, supports: ["Rbase2"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 23, x: 750, y: 350, supports: ["Rmid1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 23, x: 850, y: 350, supports: ["Rmid2"] },
    { key: "ik", name: "Ik", color: 16740518, face: 23, x: 800, y: 220, supports: ["Rtop"] },

    // Hanging bridge targets - 4
    { key: "biku", name: "Biku Pal", color: 7064575, face: 23, x: 520, y: 440, supports: ["bridge1"] },
    { key: "ik", name: "Ik", color: 16740518, face: 23, x: 610, y: 440, supports: ["bridge2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 23, x: 700, y: 440, supports: ["bridge3"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 23, x: 610, y: 310, supports: ["bridgeTop"] },

    // Upper center tower - 3
    { key: "ik", name: "Ik", color: 16740518, face: 23, x: 550, y: 180, supports: ["crown1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 23, x: 670, y: 180, supports: ["crown2"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 23, x: 610, y: 90, supports: ["crownTop"] }
  ],

  blocks: [
    // Left tower base
    { id: "Lbase1", x: 350, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 25 },
    { id: "Lbase2", x: 450, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 25 },
    { id: "Lwall1", x: 300, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 25 },
    { id: "Lwall2", x: 500, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 25 },

    { id: "Lmid1", x: 350, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 25 },
    { id: "Lmid2", x: 450, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 25 },
    { id: "Ltop", x: 400, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 25 },

    // Right tower base
    { id: "Rbase1", x: 750, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 25 },
    { id: "Rbase2", x: 850, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 25 },
    { id: "Rwall1", x: 700, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 25 },
    { id: "Rwall2", x: 900, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 25 },

    { id: "Rmid1", x: 750, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 25 },
    { id: "Rmid2", x: 850, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 25 },
    { id: "Rtop", x: 800, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 25 },

    // Hanging bridge lower deck
    { id: "bridge1", x: 520, y: 480, w: 90, h: 16, color: 10053171, edge: 6636321, hp: 14 },
    { id: "bridge2", x: 610, y: 480, w: 90, h: 16, color: 10053171, edge: 6636321, hp: 14 },
    { id: "bridge3", x: 700, y: 480, w: 90, h: 16, color: 10053171, edge: 6636321, hp: 14 },

    // Bridge ropes/supports
    { id: "rope1", x: 540, y: 400, w: 12, h: 90, color: 10053171, edge: 6636321, hp: 14 },
    { id: "rope2", x: 680, y: 400, w: 12, h: 90, color: 10053171, edge: 6636321, hp: 14 },

    // Upper bridge
    { id: "bridgeTop", x: 610, y: 350, w: 140, h: 16, color: 10053171, edge: 6636321, hp: 14 },

    // Center tower platforms
    { id: "crown1", x: 550, y: 220, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 25 },
    { id: "crown2", x: 670, y: 220, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 25 },
    { id: "crownTop", x: 610, y: 130, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 25 },

    // Center tower pillars
    { id: "centerPillar1", x: 530, y: 170, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 25 },
    { id: "centerPillar2", x: 770, y: 170, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 25 }
  ]
};

// Custom Level 14 - Diamond Fortress
LEVELS[13] = {
  shots: 20,

  targets: [
    // Bottom row - 6
    { key: "ik", name: "Ik", color: 16740518, face: 23, x: 350, y: 480, supports: ["base1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 23, x: 450, y: 480, supports: ["base2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 23, x: 550, y: 480, supports: ["base3"] },
    { key: "ik", name: "Ik", color: 16740518, face: 23, x: 650, y: 480, supports: ["base4"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 23, x: 750, y: 480, supports: ["base5"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 23, x: 850, y: 480, supports: ["base6"] },

    // Second row - 5
    { key: "biku", name: "Biku Pal", color: 7064575, face: 23, x: 400, y: 350, supports: ["mid1"] },
    { key: "ik", name: "Ik", color: 16740518, face: 23, x: 500, y: 350, supports: ["mid2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 23, x: 600, y: 350, supports: ["mid3"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 23, x: 700, y: 350, supports: ["mid4"] },
    { key: "ik", name: "Ik", color: 16740518, face: 23, x: 800, y: 350, supports: ["mid5"] },

    // Third row - 4
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 23, x: 450, y: 220, supports: ["top1"] },
    { key: "ik", name: "Ik", color: 16740518, face: 23, x: 550, y: 220, supports: ["top2"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 23, x: 650, y: 220, supports: ["top3"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 23, x: 750, y: 220, supports: ["top4"] },

    // Diamond crown - 3
    { key: "ik", name: "Ik", color: 16740518, face: 23, x: 500, y: 90, supports: ["crown1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 23, x: 600, y: 90, supports: ["crown2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 23, x: 700, y: 90, supports: ["crown3"] }
  ],

  blocks: [
    // Base
    { id: "base1", x: 350, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
    { id: "base2", x: 450, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
    { id: "base3", x: 550, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
    { id: "base4", x: 650, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
    { id: "base5", x: 750, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
    { id: "base6", x: 850, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },

    // Outer walls
    { id: "wall1", x: 300, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 26 },
    { id: "wall2", x: 900, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 26 },

    // Middle platforms
    { id: "mid1", x: 400, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
    { id: "mid2", x: 500, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
    { id: "mid3", x: 600, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
    { id: "mid4", x: 700, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
    { id: "mid5", x: 800, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },

    // Diagonal supports
    { id: "diag1", x: 350, y: 320, w: 20, h: 140, color: 8421504, edge: 5263440, hp: 26 },
    { id: "diag2", x: 850, y: 320, w: 20, h: 140, color: 8421504, edge: 5263440, hp: 26 },

    // Upper platforms
    { id: "top1", x: 450, y: 260, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
    { id: "top2", x: 550, y: 260, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
    { id: "top3", x: 650, y: 260, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
    { id: "top4", x: 750, y: 260, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },

    // Crown platforms
    { id: "crown1", x: 500, y: 130, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
    { id: "crown2", x: 600, y: 130, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
    { id: "crown3", x: 700, y: 130, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },

    // Crown supports
    { id: "pillar1", x: 480, y: 190, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 26 },
    { id: "pillar2", x: 780, y: 190, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 26 }
  ]
};

LEVELS[14] = {
  shots: 21,

  targets: [
    { key: "ik", name: "Ik", color: 16740518, face: 22, x: 345, y: 465, supports: ["shelf1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 22, x: 395, y: 465, supports: ["shelf1"] },

    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 22, x: 545, y: 465, supports: ["shelf2"] },
    { key: "ik", name: "Ik", color: 16740518, face: 22, x: 595, y: 465, supports: ["shelf2"] },

    { key: "biku", name: "Biku Pal", color: 7064575, face: 22, x: 745, y: 465, supports: ["shelf3"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 22, x: 795, y: 465, supports: ["shelf3"] },

    { key: "ik", name: "Ik", color: 16740518, face: 22, x: 395, y: 385, supports: ["shelf4"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 22, x: 445, y: 385, supports: ["shelf4"] },

    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 22, x: 645, y: 385, supports: ["shelf5"] },
    { key: "ik", name: "Ik", color: 16740518, face: 22, x: 695, y: 385, supports: ["shelf5"] },

    { key: "biku", name: "Biku Pal", color: 7064575, face: 22, x: 495, y: 305, supports: ["shelf6"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 22, x: 545, y: 305, supports: ["shelf6"] },

    { key: "ik", name: "Ik", color: 16740518, face: 22, x: 595, y: 305, supports: ["shelf7"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 22, x: 645, y: 305, supports: ["shelf7"] },

    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 22, x: 445, y: 225, supports: ["shelf8"] },
    { key: "ik", name: "Ik", color: 16740518, face: 22, x: 495, y: 225, supports: ["shelf8"] },

    { key: "biku", name: "Biku Pal", color: 7064575, face: 22, x: 695, y: 225, supports: ["shelf9"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 22, x: 745, y: 225, supports: ["shelf9"] },

    { key: "ik", name: "Ik", color: 16740518, face: 22, x: 595, y: 145, supports: ["shelf10"] }
  ],

  blocks: [
    // Bottom foundation
    { id: "base1", x: 370, y: 510, w: 150, h: 20, color: 8421504, edge: 5263440, hp: 24 },
    { id: "base2", x: 570, y: 510, w: 150, h: 20, color: 8421504, edge: 5263440, hp: 24 },
    { id: "base3", x: 770, y: 510, w: 150, h: 20, color: 8421504, edge: 5263440, hp: 24 },

    // Lower cross supports
    { id: "pillar1", x: 370, y: 475, w: 18, h: 50, color: 10053171, edge: 6636321, hp: 13 },
    { id: "pillar2", x: 570, y: 475, w: 18, h: 50, color: 10053171, edge: 6636321, hp: 13 },
    { id: "pillar3", x: 770, y: 475, w: 18, h: 50, color: 10053171, edge: 6636321, hp: 13 },

    // First row shelves
    { id: "shelf1", x: 370, y: 490, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },
    { id: "shelf2", x: 570, y: 490, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },
    { id: "shelf3", x: 770, y: 490, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },

    // Second row
    { id: "wall1", x: 420, y: 435, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 20 },
    { id: "wall2", x: 670, y: 435, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 20 },
    { id: "shelf4", x: 420, y: 410, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },
    { id: "shelf5", x: 670, y: 410, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },

    // Middle cross structure
    { id: "cross1", x: 545, y: 365, w: 260, h: 18, color: 8421504, edge: 5263440, hp: 23 },
    { id: "shelf6", x: 520, y: 330, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },
    { id: "shelf7", x: 620, y: 330, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },

    // Upper support pillars
    { id: "pillar4", x: 470, y: 285, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
    { id: "pillar5", x: 720, y: 285, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },

    // Upper shelves
    { id: "shelf8", x: 470, y: 250, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },
    { id: "shelf9", x: 720, y: 250, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },

    // Final top platform
    { id: "top1", x: 620, y: 190, w: 220, h: 18, color: 8421504, edge: 5263440, hp: 24 },
    { id: "shelf10", x: 620, y: 170, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },

    // Side braces
    { id: "brace1", x: 320, y: 430, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
    { id: "brace2", x: 820, y: 430, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 }
  ]
};

LEVELS[15] = {
  shots: 22,

  targets: [
    { key: "ik", name: "Ik", color: 16740518, face: 22, x: 345, y: 465, supports: ["leftShelf1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 22, x: 395, y: 465, supports: ["leftShelf1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 22, x: 445, y: 465, supports: ["leftShelf1"] },

    { key: "ik", name: "Ik", color: 16740518, face: 22, x: 755, y: 465, supports: ["rightShelf1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 22, x: 805, y: 465, supports: ["rightShelf1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 22, x: 855, y: 465, supports: ["rightShelf1"] },

    { key: "ik", name: "Ik", color: 16740518, face: 22, x: 395, y: 375, supports: ["leftShelf2"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 22, x: 445, y: 375, supports: ["leftShelf2"] },

    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 22, x: 755, y: 375, supports: ["rightShelf2"] },
    { key: "ik", name: "Ik", color: 16740518, face: 22, x: 805, y: 375, supports: ["rightShelf2"] },

    { key: "biku", name: "Biku Pal", color: 7064575, face: 22, x: 495, y: 285, supports: ["centerShelf1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 22, x: 545, y: 285, supports: ["centerShelf1"] },
    { key: "ik", name: "Ik", color: 16740518, face: 22, x: 595, y: 285, supports: ["centerShelf1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 22, x: 645, y: 285, supports: ["centerShelf1"] },

    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 22, x: 545, y: 195, supports: ["centerShelf2"] },
    { key: "ik", name: "Ik", color: 16740518, face: 22, x: 595, y: 195, supports: ["centerShelf2"] },

    { key: "biku", name: "Biku Pal", color: 7064575, face: 22, x: 495, y: 105, supports: ["topShelf"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 22, x: 545, y: 105, supports: ["topShelf"] },
    { key: "ik", name: "Ik", color: 16740518, face: 22, x: 595, y: 105, supports: ["topShelf"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 22, x: 645, y: 105, supports: ["topShelf"] }
  ],

  blocks: [
    // Left foundation tower
    { id: "leftBase", x: 395, y: 510, w: 180, h: 20, color: 8421504, edge: 5263440, hp: 24 },
    { id: "leftWall1", x: 325, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 20 },
    { id: "leftWall2", x: 465, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 20 },
    { id: "leftShelf1", x: 395, y: 490, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 13 },

    // Left upper level
    { id: "leftPillar", x: 395, y: 385, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
    { id: "leftShelf2", x: 395, y: 400, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 13 },

    // Right foundation tower
    { id: "rightBase", x: 805, y: 510, w: 180, h: 20, color: 8421504, edge: 5263440, hp: 24 },
    { id: "rightWall1", x: 735, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 20 },
    { id: "rightWall2", x: 875, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 20 },
    { id: "rightShelf1", x: 805, y: 490, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 13 },

    // Right upper level
    { id: "rightPillar", x: 805, y: 385, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
    { id: "rightShelf2", x: 805, y: 400, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 13 },

    // Connecting sky bridge
    { id: "bridge1", x: 600, y: 345, w: 430, h: 18, color: 8421504, edge: 5263440, hp: 25 },
    { id: "bridgeSupport1", x: 470, y: 365, w: 18, h: 60, color: 10053171, edge: 6636321, hp: 13 },
    { id: "bridgeSupport2", x: 730, y: 365, w: 18, h: 60, color: 10053171, edge: 6636321, hp: 13 },

    // Central tower
    { id: "centerPillar1", x: 495, y: 280, w: 18, h: 130, color: 8421504, edge: 5263440, hp: 22 },
    { id: "centerPillar2", x: 695, y: 280, w: 18, h: 130, color: 8421504, edge: 5263440, hp: 22 },
    { id: "centerShelf1", x: 595, y: 310, w: 230, h: 18, color: 10053171, edge: 6636321, hp: 14 },

    // Upper central tower
    { id: "centerPillar3", x: 545, y: 190, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
    { id: "centerPillar4", x: 645, y: 190, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
    { id: "centerShelf2", x: 595, y: 220, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },

    // Top crown
    { id: "topPillar1", x: 495, y: 100, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
    { id: "topPillar2", x: 695, y: 100, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
    { id: "topShelf", x: 595, y: 130, w: 230, h: 18, color: 10053171, edge: 6636321, hp: 14 }
  ]
};

LEVELS[16] = {
  shots: 23,

  targets: [
    // Left tower
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 325, y: 465, supports: ["leftShelf1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 375, y: 465, supports: ["leftShelf1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 425, y: 465, supports: ["leftShelf1"] },

    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 375, y: 375, supports: ["leftShelf2"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 425, y: 375, supports: ["leftShelf2"] },

    // Middle tower
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 555, y: 465, supports: ["middleShelf1"] },
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 605, y: 465, supports: ["middleShelf1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 655, y: 465, supports: ["middleShelf1"] },

    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 580, y: 375, supports: ["middleShelf2"] },
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 630, y: 375, supports: ["middleShelf2"] },

    // Right tower
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 785, y: 465, supports: ["rightShelf1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 835, y: 465, supports: ["rightShelf1"] },
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 885, y: 465, supports: ["rightShelf1"] },

    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 835, y: 375, supports: ["rightShelf2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 885, y: 375, supports: ["rightShelf2"] },

    // Upper connecting structure
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 455, y: 275, supports: ["upperShelf1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 505, y: 275, supports: ["upperShelf1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 555, y: 275, supports: ["upperShelf1"] },
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 655, y: 275, supports: ["upperShelf2"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 705, y: 275, supports: ["upperShelf2"] },

    // Crown
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 555, y: 165, supports: ["crownShelf"] }
  ],

  blocks: [
    // Left tower base
    { id: "leftBase", x: 375, y: 510, w: 180, h: 20, color: 8421504, edge: 5263440, hp: 24 },
    { id: "leftWall1", x: 305, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 20 },
    { id: "leftWall2", x: 445, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 20 },
    { id: "leftShelf1", x: 375, y: 490, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 13 },
    { id: "leftPillar", x: 375, y: 385, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
    { id: "leftShelf2", x: 400, y: 400, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 13 },

    // Middle tower base
    { id: "middleBase", x: 605, y: 510, w: 180, h: 20, color: 8421504, edge: 5263440, hp: 24 },
    { id: "middleWall1", x: 535, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 20 },
    { id: "middleWall2", x: 675, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 20 },
    { id: "middleShelf1", x: 605, y: 490, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 13 },
    { id: "middlePillar", x: 605, y: 385, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
    { id: "middleShelf2", x: 605, y: 400, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 13 },

    // Right tower base
    { id: "rightBase", x: 835, y: 510, w: 180, h: 20, color: 8421504, edge: 5263440, hp: 24 },
    { id: "rightWall1", x: 765, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 20 },
    { id: "rightWall2", x: 905, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 20 },
    { id: "rightShelf1", x: 835, y: 490, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 13 },
    { id: "rightPillar", x: 835, y: 385, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
    { id: "rightShelf2", x: 835, y: 400, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 13 },

    // Bridges between towers
    { id: "bridgeLeft", x: 490, y: 350, w: 160, h: 18, color: 8421504, edge: 5263440, hp: 23 },
    { id: "bridgeRight", x: 720, y: 350, w: 160, h: 18, color: 8421504, edge: 5263440, hp: 23 },

    // Upper shelves
    { id: "upperPillar1", x: 455, y: 290, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
    { id: "upperPillar2", x: 705, y: 290, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
    { id: "upperShelf1", x: 505, y: 310, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },
    { id: "upperShelf2", x: 705, y: 310, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },

    // Crown tower
    { id: "crownPillar1", x: 505, y: 185, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
    { id: "crownPillar2", x: 605, y: 185, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
    { id: "crownShelf", x: 555, y: 205, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 13 }
  ]
};

LEVELS[17] = {
  shots: 24,

  targets: [
    // Left tower
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 325, y: 465, supports: ["leftShelf1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 375, y: 465, supports: ["leftShelf1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 425, y: 465, supports: ["leftShelf1"] },

    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 375, y: 375, supports: ["leftShelf2"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 425, y: 375, supports: ["leftShelf2"] },

    // Central gate
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 515, y: 465, supports: ["gateShelf1"] },
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 565, y: 465, supports: ["gateShelf1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 615, y: 465, supports: ["gateShelf1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 665, y: 465, supports: ["gateShelf1"] },

    // Right tower
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 755, y: 465, supports: ["rightShelf1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 805, y: 465, supports: ["rightShelf1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 855, y: 465, supports: ["rightShelf1"] },

    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 805, y: 375, supports: ["rightShelf2"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 855, y: 375, supports: ["rightShelf2"] },

    // Upper battlements
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 425, y: 275, supports: ["upperShelf1"] },
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 475, y: 275, supports: ["upperShelf1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 525, y: 275, supports: ["upperShelf1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 675, y: 275, supports: ["upperShelf2"] },
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 725, y: 275, supports: ["upperShelf2"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 775, y: 275, supports: ["upperShelf2"] },

    // Crown
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 555, y: 165, supports: ["crownShelf"] },
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 605, y: 165, supports: ["crownShelf"] }
  ],

  blocks: [
    // Left castle foundation
    { id: "leftBase", x: 375, y: 510, w: 180, h: 20, color: 8421504, edge: 5263440, hp: 25 },
    { id: "leftWall1", x: 305, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 21 },
    { id: "leftWall2", x: 445, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 21 },
    { id: "leftShelf1", x: 375, y: 490, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
    { id: "leftPillar", x: 375, y: 385, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
    { id: "leftShelf2", x: 400, y: 400, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },

    // Central gate foundation
    { id: "gateBase", x: 590, y: 510, w: 260, h: 20, color: 8421504, edge: 5263440, hp: 26 },
    { id: "gateWall1", x: 495, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 21 },
    { id: "gateWall2", x: 685, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 21 },
    { id: "gateShelf1", x: 590, y: 490, w: 200, h: 16, color: 10053171, edge: 6636321, hp: 14 },

    // Right castle foundation
    { id: "rightBase", x: 805, y: 510, w: 180, h: 20, color: 8421504, edge: 5263440, hp: 25 },
    { id: "rightWall1", x: 735, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 21 },
    { id: "rightWall2", x: 875, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 21 },
    { id: "rightShelf1", x: 805, y: 490, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
    { id: "rightPillar", x: 805, y: 385, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
    { id: "rightShelf2", x: 830, y: 400, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },

    // Castle roof / bridge
    { id: "roofLeft", x: 400, y: 335, w: 180, h: 18, color: 8421504, edge: 5263440, hp: 24 },
    { id: "roofRight", x: 780, y: 335, w: 180, h: 18, color: 8421504, edge: 5263440, hp: 24 },

    // Upper battlements
    { id: "upperPillar1", x: 425, y: 290, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
    { id: "upperPillar2", x: 775, y: 290, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
    { id: "upperShelf1", x: 475, y: 310, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
    { id: "upperShelf2", x: 725, y: 310, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },

    // Crown tower
    { id: "crownPillar1", x: 525, y: 185, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
    { id: "crownPillar2", x: 635, y: 185, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
    { id: "crownShelf", x: 580, y: 205, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 }
  ]
};

LEVELS[18] = {
  shots: 25,

  targets: [
    // Left lower platform
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 325, y: 465, supports: ["leftShelf1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 375, y: 465, supports: ["leftShelf1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 425, y: 465, supports: ["leftShelf1"] },

    // Right lower platform
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 775, y: 465, supports: ["rightShelf1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 825, y: 465, supports: ["rightShelf1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 875, y: 465, supports: ["rightShelf1"] },

    // Center lower platform
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 525, y: 465, supports: ["centerShelf1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 575, y: 465, supports: ["centerShelf1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 625, y: 465, supports: ["centerShelf1"] },

    // Side middle platforms
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 375, y: 365, supports: ["leftShelf2"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 425, y: 365, supports: ["leftShelf2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 825, y: 365, supports: ["rightShelf2"] },
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 875, y: 365, supports: ["rightShelf2"] },

    // Center middle platform
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 525, y: 355, supports: ["centerShelf2"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 575, y: 355, supports: ["centerShelf2"] },
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 625, y: 355, supports: ["centerShelf2"] },

    // Upper left and right
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 425, y: 255, supports: ["upperShelf1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 475, y: 255, supports: ["upperShelf1"] },
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 725, y: 255, supports: ["upperShelf2"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 775, y: 255, supports: ["upperShelf2"] },

    // Top crown
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 525, y: 155, supports: ["crownShelf"] },
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 575, y: 155, supports: ["crownShelf"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 625, y: 155, supports: ["crownShelf"] }
  ],

  blocks: [
    // Lower foundation
    { id: "leftBase", x: 375, y: 510, w: 180, h: 20, color: 8421504, edge: 5263440, hp: 25 },
    { id: "centerBase", x: 575, y: 510, w: 180, h: 20, color: 8421504, edge: 5263440, hp: 25 },
    { id: "rightBase", x: 825, y: 510, w: 180, h: 20, color: 8421504, edge: 5263440, hp: 25 },

    // Left lower support
    { id: "leftWall1", x: 305, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 21 },
    { id: "leftWall2", x: 445, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 21 },
    { id: "leftShelf1", x: 375, y: 490, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },

    // Center lower support
    { id: "centerWall1", x: 505, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 21 },
    { id: "centerWall2", x: 645, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 21 },
    { id: "centerShelf1", x: 575, y: 490, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },

    // Right lower support
    { id: "rightWall1", x: 755, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 21 },
    { id: "rightWall2", x: 895, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 21 },
    { id: "rightShelf1", x: 825, y: 490, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },

    // Side middle towers
    { id: "leftPillar", x: 375, y: 390, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
    { id: "leftShelf2", x: 400, y: 390, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
    { id: "rightPillar", x: 825, y: 390, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
    { id: "rightShelf2", x: 850, y: 390, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },

    // Center middle tower
    { id: "centerPillar1", x: 525, y: 390, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
    { id: "centerPillar2", x: 625, y: 390, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
    { id: "centerShelf2", x: 575, y: 380, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },

    // Cross beams
    { id: "crossBeam1", x: 575, y: 310, w: 480, h: 18, color: 8421504, edge: 5263440, hp: 25 },
    { id: "crossBeam2", x: 575, y: 275, w: 18, h: 100, color: 10053171, edge: 6636321, hp: 14 },

    // Upper side platforms
    { id: "upperPillar1", x: 425, y: 290, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
    { id: "upperPillar2", x: 775, y: 290, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
    { id: "upperShelf1", x: 475, y: 290, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
    { id: "upperShelf2", x: 775, y: 290, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },

    // Crown tower
    { id: "crownPillar1", x: 525, y: 185, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
    { id: "crownPillar2", x: 625, y: 185, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
    { id: "crownShelf", x: 575, y: 195, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 }
  ]
};

LEVELS[19] = {
  shots: 26,

  targets: [
    // Left fortress
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 305, y: 465, supports: ["leftShelf1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 355, y: 465, supports: ["leftShelf1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 405, y: 465, supports: ["leftShelf1"] },

    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 355, y: 365, supports: ["leftShelf2"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 405, y: 365, supports: ["leftShelf2"] },

    // Right fortress
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 795, y: 465, supports: ["rightShelf1"] },
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 845, y: 465, supports: ["rightShelf1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 895, y: 465, supports: ["rightShelf1"] },

    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 795, y: 365, supports: ["rightShelf2"] },
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 845, y: 365, supports: ["rightShelf2"] },

    // Central lower fortress
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 505, y: 465, supports: ["centerShelf1"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 555, y: 465, supports: ["centerShelf1"] },
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 605, y: 465, supports: ["centerShelf1"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 655, y: 465, supports: ["centerShelf1"] },

    // Middle tower
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 505, y: 285, supports: ["middleShelf"] },
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 555, y: 285, supports: ["middleShelf"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 605, y: 285, supports: ["middleShelf"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 655, y: 285, supports: ["middleShelf"] },

    // Upper side platforms
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 405, y: 195, supports: ["upperLeftShelf"] },
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 455, y: 195, supports: ["upperLeftShelf"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 745, y: 195, supports: ["upperRightShelf"] },
    { key: "ik", name: "Ik", color: 16740518, face: 21, x: 795, y: 195, supports: ["upperRightShelf"] },

    // Final boss crown
    { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 505, y: 105, supports: ["bossShelf"] },
    { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 555, y: 105, supports: ["bossShelf"] }
  ],

  blocks: [
    // Left fortress foundation
    { id: "leftBase", x: 355, y: 510, w: 190, h: 20, color: 8421504, edge: 5263440, hp: 26 },
    { id: "leftWall1", x: 275, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 22 },
    { id: "leftWall2", x: 435, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 22 },
    { id: "leftShelf1", x: 355, y: 490, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },

    { id: "leftPillar", x: 355, y: 385, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 22 },
    { id: "leftShelf2", x: 380, y: 390, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },

    // Right fortress foundation
    { id: "rightBase", x: 845, y: 510, w: 190, h: 20, color: 8421504, edge: 5263440, hp: 26 },
    { id: "rightWall1", x: 765, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 22 },
    { id: "rightWall2", x: 925, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 22 },
    { id: "rightShelf1", x: 845, y: 490, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },

    { id: "rightPillar", x: 845, y: 385, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 22 },
    { id: "rightShelf2", x: 820, y: 390, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },

    // Central mega foundation
    { id: "centerBase", x: 580, y: 510, w: 300, h: 20, color: 8421504, edge: 5263440, hp: 28 },
    { id: "centerWall1", x: 475, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 23 },
    { id: "centerWall2", x: 685, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 23 },
    { id: "centerShelf1", x: 580, y: 490, w: 240, h: 16, color: 10053171, edge: 6636321, hp: 15 },

    // Side-to-center connecting beams
    { id: "leftBridge", x: 455, y: 425, w: 180, h: 18, color: 8421504, edge: 5263440, hp: 24 },
    { id: "rightBridge", x: 705, y: 425, w: 180, h: 18, color: 8421504, edge: 5263440, hp: 24 },

    // Middle fortress tower
    { id: "middlePillar1", x: 505, y: 320, w: 18, h: 180, color: 8421504, edge: 5263440, hp: 24 },
    { id: "middlePillar2", x: 655, y: 320, w: 18, h: 180, color: 8421504, edge: 5263440, hp: 24 },
    { id: "middleShelf", x: 580, y: 310, w: 220, h: 18, color: 10053171, edge: 6636321, hp: 15 },

    // Upper side towers
    { id: "upperLeftPillar", x: 405, y: 225, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 22 },
    { id: "upperLeftShelf", x: 430, y: 220, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },

    { id: "upperRightPillar", x: 795, y: 225, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 22 },
    { id: "upperRightShelf", x: 770, y: 220, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },

    // Final boss crown
    { id: "bossPillar1", x: 505, y: 135, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 24 },
    { id: "bossPillar2", x: 605, y: 135, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 24 },
    { id: "bossShelf", x: 555, y: 130, w: 150, h: 18, color: 10053171, edge: 6636321, hp: 16 },

    // Crown side braces
    { id: "crownBrace1", x: 455, y: 160, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 22 },
    { id: "crownBrace2", x: 655, y: 160, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 22 }
  ]
};

  }
  }
}

const LEVELS = [{"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}, {"shots": 9, "targets": [{"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 520, "y": 478, "supports": ["base1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 690, "y": 478, "supports": ["base2"]}, {"key": "vikash", "name": "Vikash Babu", "color": 16765503, "face": 62, "x": 860, "y": 478, "supports": ["base3"]}, {"key": "ik", "name": "Ik", "color": 16740518, "face": 62, "x": 600, "y": 360, "supports": ["mid1"]}, {"key": "biku", "name": "Biku Pal", "color": 7064575, "face": 66, "x": 780, "y": 300, "supports": ["mid2"]}], "blocks": [{"id": "floor", "x": 690, "y": 548, "w": 700, "h": 24, "color": 9137120, "edge": 1057599, "solid": false}, {"id": "base1", "x": 520, "y": 512, "w": 220, "h": 24, "color": 12876611, "edge": 5977111, "hp": 3, "friction": 0.44}]}];
/* ------------------------------------------------------------------
 * Game scene
 * ------------------------------------------------------------------ */
/* ------------------------------------------------------------------
 * Gameplay view size.
 * The level designs live in a 900x640 area. During gameplay we make the
 * canvas match the shape of the screen (wider on laptops/phones) so the
 * mountain background fills everything and no empty bars are left.
 * Level coordinates are never changed or moved.
 * ------------------------------------------------------------------ */
function computeGameplayView(viewportWidth, viewportHeight) {
  const baseW = 1000; // wide enough to show every level (the widest reaches x=940)
  const baseH = 640;
  const vw = viewportWidth > 0 ? viewportWidth : baseW;
  const vh = viewportHeight > 0 ? viewportHeight : baseH;
  const aspect = Math.min(2.8, Math.max(1, vw / vh));
  let width = baseW;
  let height = baseH;
  if (aspect > baseW / baseH) {
    width = Math.round(baseH * aspect);
  } else {
    height = Math.round(baseW / aspect);
  }
  return { width: width + (width % 2), height: height + (height % 2) };
}

class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  // Match the canvas to the screen shape and keep the 900x640 play area centered.
  applyGameplayView() {
    const size = computeGameplayView(window.innerWidth, window.innerHeight);
    if (this.scale.width !== size.width || this.scale.height !== size.height) {
      this.scale.setGameSize(size.width, size.height);
    }
    this.viewW = size.width;
    this.viewH = size.height;
    this.viewLeft = 450 - size.width / 2;
    this.viewRight = 450 + size.width / 2;
    this.viewTop = 320 - size.height / 2;
    this.viewBottom = 320 + size.height / 2;
    const cam = this.cameras.main;
    cam.setSize(size.width, size.height);
    cam.centerOn(450, 320);
  }

  // Mountain picture covers the whole visible area (never leaves empty bars).
  fitBackground() {
    const bg = this.bgImage;
    if (!bg || !bg.width || !bg.height) {
      return;
    }
    // Same vertical size as the original 640-high background, so the picture's
    // ground stays lined up with the game's ground. Only the width grows.
    const scaleY = 640 / bg.height;
    const scaleX = Math.max(scaleY, this.viewW / bg.width);
    bg.setScale(scaleX, scaleY);
    bg.setPosition(450, 320);
    // On tall screens (tablets / 4:3) mirror the picture above and below to fill the extra strip.
    const tall = this.viewH > 640;
    (this.bgExtras || []).forEach((extra, index) => {
      extra.setVisible(tall);
      extra.setScale(scaleX, scaleY);
      extra.setPosition(450, 320 + (index === 0 ? -640 : 640));
    });
  }

  // Keep HUD and buttons on the edges of the visible screen.
  layoutViewObjects() {
    this.fitBackground();
    if (this.titleText) { this.titleText.setPosition(450, this.viewTop + 20); }
    if (this.scoreText) { this.scoreText.setPosition(this.viewLeft + 20, this.viewTop + 20); }
    if (this.shotsText) { this.shotsText.setPosition(this.viewLeft + 20, this.viewTop + 56); }
    if (this.soundToggle) { this.soundToggle.setPosition(this.viewRight - 102, this.viewTop + 40); }
    if (this.menuBtn) { this.menuBtn.setPosition(this.viewLeft + 102, this.viewBottom - 40); }
    if (this.resetControl) { this.resetControl.setPosition(this.viewRight - 102, this.viewBottom - 40); }
    const overlay = this.victoryElements && this.victoryElements[0];
    if (overlay && overlay.setSize) { overlay.setSize(this.viewW, this.viewH); }
  }

  // Put the canvas back to the normal 900x640 size for the menus.
  releaseGameplayView() {
    clearTimeout(this.viewResizeTimer);
    if (this.onViewResize) {
      window.removeEventListener('resize', this.onViewResize);
      window.removeEventListener('orientationchange', this.onViewResize);
      this.onViewResize = null;
    }
    if (this.scale.width !== 900 || this.scale.height !== 640) {
      this.scale.setGameSize(900, 640);
    }
  }

  create(data) {
    const ready = document.getElementById('ready-message');
    if (ready) {
      ready.classList.add('hidden');
    }

    this.level = (data && data.level) ? data.level : 1;
    if (this.level > 20) {
      this.level = 30;
    }
    this.shotsLeft = LEVELS[this.level - 1].shots;
    this.levelOver = false;
    this.score = 0;
    this.resultText = null;
    this.blocks = [];
    this.targets = [];
    this.blockLookup = {};
    this.gravity = 950;
    this.groundTop = 560;
    this.floorTop = 536;
    this.cloudDrift = 0;
    this.particles = [];
    GameAudio.resetRound();

    // Fit the canvas to the screen shape (Phaser FIT scales it to the window).
    // The old extra camera zoom was removed: it scaled the game a second time.
    this.applyGameplayView();
    this.cameras.main.setBackgroundColor('#16213e');
    this.onViewResize = () => {
      clearTimeout(this.viewResizeTimer);
      this.viewResizeTimer = setTimeout(() => {
        if (this.sys && this.sys.isActive()) {
          this.applyGameplayView();
          this.layoutViewObjects();
        }
      }, 120);
    };
    window.addEventListener('resize', this.onViewResize);
    window.addEventListener('orientationchange', this.onViewResize);
    this.events.once('shutdown', () => this.releaseGameplayView());

    const bg = this.add.image(450, 320, 'mountain');
    bg.setDepth(-10);
    this.bgImage = bg;
    this.bgExtras = [0, 1].map(() => this.add.image(450, 320, 'mountain').setDepth(-10).setFlipY(true).setVisible(false));
    this.fitBackground();
    const background = this.add.graphics();
    background.setAlpha(0);
    background.fillStyle(0x4aa8e0, 1);
    background.fillRect(0, 0, 900, 470);
    background.fillStyle(0x7c9cc4, 1);
    background.fillTriangle(-40, 470, 180, 240, 400, 470);
    background.fillTriangle(260, 470, 520, 200, 780, 470);
    background.fillTriangle(620, 470, 830, 250, 960, 470);
    background.fillStyle(0xffffff, 0.24);
    background.fillTriangle(180, 240, 150, 280, 210, 280);
    background.fillTriangle(520, 200, 492, 238, 548, 238);
    background.fillStyle(0x8fd17e, 1);
    background.fillEllipse(180, 540, 560, 130);
    background.fillEllipse(760, 545, 620, 140);
    background.fillStyle(0xcfeaa5, 1);
    background.fillRect(0, 470, 900, 90);
    background.fillStyle(0x49a84c, 1);
    background.fillRect(0, 560, 900, 80);
    background.lineStyle(6, 0x2e7d32, 1);
    background.lineBetween(0, 560, 900, 560);

    const tufts = this.add.graphics();
    tufts.lineStyle(3, 0x2e7d32, 1);
    [70, 230, 390, 540, 830].forEach((tuftX) => {
      tufts.lineBetween(tuftX, 570, tuftX - 6, 560);
      tufts.lineBetween(tuftX, 570, tuftX + 5, 559);
    });
    const flowers = this.add.graphics();
    flowers.fillStyle(0xffffff, 1);
    flowers.fillCircle(250, 585, 5);
    flowers.fillCircle(640, 590, 5);
    flowers.fillStyle(0xff6b6b, 1);
    flowers.fillCircle(250, 585, 2.5);
    flowers.fillCircle(640, 590, 2.5);

    this.add.circle(770, 90, 42, 0xfff176);
    this.driftCloud = this.add.graphics();
    const clouds = this.add.graphics();
    clouds.fillStyle(0xffffff, 0.92);
    clouds.fillEllipse(180, 90, 150, 48);
    clouds.fillEllipse(235, 76, 110, 38);
    clouds.fillEllipse(600, 70, 130, 40);

    this.titleText = this.add.text(450, this.viewTop + 20, 'Level ' + this.level + ' — Knock every target down!', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '26px',
      color: '#ffffff',
      fontStyle: 'bold',
      stroke: '#10233f',
      strokeThickness: 5
    }).setOrigin(0.5, 0);

    this.scoreText = this.add.text(this.viewLeft + 20, this.viewTop + 20, 'Score: 0', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '22px',
      color: '#ffd700',
      fontStyle: 'bold',
      backgroundColor: 'rgba(16,35,63,0.85)',
      padding: { x: 12, y: 6 }
    }).setOrigin(0, 0).setDepth(10);

    this.shotsText = this.add.text(this.viewLeft + 20, this.viewTop + 56, 'Shots: ' + this.shotsLeft, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '22px',
      color: '#6bcbff',
      fontStyle: 'bold',
      backgroundColor: 'rgba(16,35,63,0.85)',
      padding: { x: 12, y: 6 }
    }).setOrigin(0, 0).setDepth(10);

    this.soundToggle = createPremiumButton(this, this.viewRight - 102, this.viewTop + 40, GameAudio.enabled ? 'Sound: ON' : 'Sound: OFF', () => {
      GameAudio.enabled = !GameAudio.enabled;
      if (!GameAudio.enabled) GameAudio.stopMusic(); else { GameAudio.ensure(true); GameAudio.startMusic(); }
      this.soundToggle.list[1].setText(GameAudio.enabled ? 'Sound: ON' : 'Sound: OFF');
    });

    const groundShadow = this.add.graphics();
    groundShadow.fillStyle(0x000000, 0.16);
    groundShadow.fillEllipse(150, 570, 160, 22);
    groundShadow.fillEllipse(690, 570, 310, 26);
    groundShadow.fillEllipse(500, 570, 130, 18);

    const floor = this.add.rectangle(680, 548, 260, 24, 0x8b6be0).setOrigin(0.5);
    floor.setStrokeStyle(5, 0x10233f);

    const levelFriends = LEVELS[this.level - 1].targets;
    levelFriends.forEach((friend) => {
      const faceKey = makeCircularFaceTexture(this, friend.key, friend.face);
      if (!faceKey) {
        this.add.text(friend.x, friend.y, 'Missing ' + friend.key, {
          fontFamily: 'Arial, sans-serif',
          fontSize: '16px',
          color: '#ff8080'
        }).setOrigin(0.5);
        return;
      }
      const holder = this.add.container(friend.x, friend.y).setDepth(4);
      const halo = this.add.graphics();
      halo.fillStyle(friend.color, 1);
      halo.fillCircle(0, 0, friend.face / 2 + 12);
      halo.lineStyle(2, 0x10233f, 1);
      halo.strokeCircle(0, 0, friend.face / 2 + 12);
      const face = this.add.image(0, 0, faceKey);
      const nameTag = this.add.text(0, friend.face / 2 + 20, friend.name, {
        fontFamily: 'Arial, sans-serif',
        fontSize: '15px',
        color: '#ffffff',
        backgroundColor: '#10233f',
        padding: { x: 6, y: 2 },
        fontStyle: 'bold'
      }).setOrigin(0.5, 0);
      holder.add([halo, face, nameTag]);
      this.targets.push({
        key: friend.key,
        name: friend.name,
        x: friend.x,
        y: friend.y,
        radius: friend.face / 2 + 7,
        vx: 0,
        vy: 0,
        active: false,
        settled: true,
        hit: false,
        homeY: friend.y,
        fallen: 0,
        supportIds: friend.supports,
        homeX: friend.x,
        holder: holder,
        face: face,
        halo: halo
      });
    });

    this.blockDefs = LEVELS[this.level - 1].blocks;
    this.blockDefs.forEach((definition) => {
      const picture = this.add.rectangle(definition.x, definition.y, definition.w, definition.h, definition.color);
      picture.setStrokeStyle(4, definition.edge);
      picture.setDepth(3);
      const block = {
        id: definition.id,
        x: definition.x,
        y: definition.y,
        homeX: definition.x,
        homeY: definition.y,
        w: definition.w,
        h: definition.h,
        angle: 0,
        vx: 0,
        vy: 0,
        spin: 0,
        hp: definition.hp === undefined ? 3 : definition.hp,
        friction: definition.friction === undefined ? 0.52 : definition.friction,
        solid: definition.solid === true,
        active: false,
        picture: picture
      };
      picture.setData('blockId', block.id);
      this.blocks.push(block);
      this.blockLookup[block.id] = block;
    });

    this.playerHome = { x: 150, y: 430 };
    this.playerRadius = 20;
    this.slingLeft = { x: 122, y: 445 };
    this.slingRight = { x: 178, y: 445 };
    this.dragRadius = 120;
    this.dragBounds = { minX: 60, maxX: 260, minY: 330, maxY: 530 };
    this.minLaunchPower = 7.4;
    this.maxLaunchPower = 14.9;
    this.maxLaunchSpeed = 1280;
    this.impactCooldown = 0;
    this.playerSpin = 0;
    this.playerVelocity = { x: 0, y: 0 };
    this.draggingPlayer = false;
    this.playerFlying = false;

    const wood = this.add.graphics();
    wood.lineStyle(12, 0x8b5a2b, 1);
    wood.lineBetween(150, 620, 150, 520);
    wood.lineBetween(150, 520, 108, 445);
    wood.lineBetween(150, 520, 192, 445);

    this.band = this.add.graphics().setDepth(4);
    this.aimGuide = this.add.graphics().setDepth(9);
    this.playerRing = this.add.graphics().setDepth(6);
    this.impactLayer = this.add.graphics().setDepth(7);

    const faceKey = makeCircularFaceTexture(this, 'kaif', this.playerRadius * 2);
    if (!faceKey) {
      this.player = null;
      this.add.text(this.playerHome.x, this.playerHome.y, 'Missing kaif', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '16px',
        color: '#ff8080'
      }).setOrigin(0.5);
    } else {
      this.player = this.add.image(this.playerHome.x, this.playerHome.y, faceKey).setDepth(5);
      // Touch area is bigger than the picture so it is easy to grab on a phone.
      this.player.setInteractive(new Phaser.Geom.Circle(this.playerRadius, this.playerRadius, this.playerRadius * 2.4), Phaser.Geom.Circle.Contains);
      this.input.setDraggable(this.player);
      this.playerLabel = this.add.text(this.playerHome.x, this.playerHome.y + 42, 'Kaif', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '16px',
        color: '#ffffff',
        backgroundColor: '#10233f',
        padding: { x: 5, y: 2 },
        fontStyle: 'bold'
      }).setOrigin(0.5, 0);

      this.input.on('dragstart', (pointer, gameObject) => {
        if (gameObject !== this.player || this.levelOver || !this.canShoot()) {
          return;
        }
        if (this.playerFlying) {
          return;
        }
        GameAudio.ensure(true);
        GameAudio.startMusic();
        this.draggingPlayer = true;
        this.playerVelocity = { x: 0, y: 0 };
        this.updateSlingVisuals();
      });

      this.input.on('drag', (pointer, gameObject, dragX, dragY) => {
        if (gameObject !== this.player || this.levelOver || !this.canShoot()) {
          return;
        }
        if (this.playerFlying) {
          return;
        }
        this.draggingPlayer = true;
        let offsetX = Phaser.Math.Clamp(dragX - this.playerHome.x, -this.dragRadius, this.dragRadius);
        let offsetY = Phaser.Math.Clamp(dragY - this.playerHome.y, -this.dragRadius, this.dragRadius);
        const pulled = Math.hypot(offsetX, offsetY);
        if (pulled > this.dragRadius) {
          offsetX = (offsetX / pulled) * this.dragRadius;
          offsetY = (offsetY / pulled) * this.dragRadius;
        }
        this.player.setPosition(
          Phaser.Math.Clamp(this.playerHome.x + offsetX, this.dragBounds.minX, this.dragBounds.maxX),
          Phaser.Math.Clamp(this.playerHome.y + offsetY, this.dragBounds.minY, this.dragBounds.maxY)
        );
        this.updateSlingVisuals();
      });

      this.input.on('dragend', (pointer, gameObject) => {
        if (gameObject !== this.player || this.levelOver || !this.canShoot()) {
          this.draggingPlayer = false;
          this.updateSlingVisuals();
          return;
        }
        this.draggingPlayer = false;
        const pulled = Math.hypot(this.playerHome.x - this.player.x, this.playerHome.y - this.player.y);
        if (pulled < 12) {
          this.resetKaif();
        } else {
          this.playerVelocity = this.kaifLaunchVelocity();
          this.playerFlying = true;
          this.shotsLeft -= 1;
          this.updateStatus();
          this.updateSlingVisuals();
        }
      });

      this.updateSlingVisuals();
    }

    this.menuBtn = createPremiumButton(this, this.viewLeft + 102, this.viewBottom - 40, 'Menu', () => this.scene.start('TitleScene'));
    this.resetControl = createPremiumButton(this, this.viewRight - 102, this.viewBottom - 40, 'Restart', () => this.restartLevel());
    this.updateStatus();
    if (this.input.keyboard) {
      this.input.keyboard.on('keydown-R', () => {
        this.restartLevel();
      });
    }
    this.input.keyboard.on('keydown-SPACE', () => {
      if (!this.playerFlying && !this.levelOver && this.canShoot()) {
        this.resetKaif();
      }
    });
  }

  kaifLaunchVelocity() {
    const dx = this.playerHome.x - this.player.x;
    const dy = this.playerHome.y - this.player.y;
    const pulled = Math.hypot(dx, dy);
    if (pulled <= 0) {
      return { x: 0, y: 0 };
    }
    // Short pulls launch slowly, long pulls launch clearly faster (clamped).
    const pullRatio = Math.min(pulled / this.dragRadius, 1);
    const easedRatio = Math.pow(pullRatio, 1.6);
    const power = this.minLaunchPower + (this.maxLaunchPower - this.minLaunchPower) * easedRatio;
    let vx = dx * power;
    let vy = dy * power;
    const speed = Math.hypot(vx, vy);
    if (speed > this.maxLaunchSpeed) {
      vx = (vx / speed) * this.maxLaunchSpeed;
      vy = (vy / speed) * this.maxLaunchSpeed;
    }
    return { x: vx, y: vy };
  }

  updateSlingVisuals() {
    if (!this.player || !this.band || !this.aimGuide || !this.playerRing) {
      return;
    }

    this.band.clear();
    if (this.playerFlying) {
      return;
    }
    this.band.lineStyle(7, 0xd9534f, 1);
    this.band.lineBetween(this.slingLeft.x, this.slingLeft.y, this.player.x, this.player.y);
    this.band.lineBetween(this.slingRight.x, this.slingRight.y, this.player.x, this.player.y);

    this.playerRing.clear();
    this.playerRing.lineStyle(5, 0xd9534f, 1);
    this.playerRing.strokeCircle(this.player.x, this.player.y, this.playerRadius);
    if (this.playerLabel) {
      this.playerLabel.setPosition(this.player.x, this.player.y + this.playerRadius + 17);
    }

    this.aimGuide.clear();
    if (this.draggingPlayer && !this.playerFlying) {
      const pulled = Math.hypot(this.playerHome.x - this.player.x, this.playerHome.y - this.player.y);
      if (pulled >= 12) {
        const velocity = this.kaifLaunchVelocity();
        this.aimGuide.fillStyle(0xffffff, 0.9);
        for (let step = 1; step <= 8; step += 1) {
          const time = step * 0.08;
          const dotX = this.player.x + velocity.x * time;
          const dotY = this.player.y + velocity.y * time + 0.5 * this.gravity * time * time;
          if (dotX < 15 || dotX > 885 || dotY < 15 || dotY > 625) {
            break;
          }
          this.aimGuide.fillCircle(dotX, dotY, 5 - step * 0.4);
        }
      }
    }
  }

  resetKaif() {
    if (!this.player) {
      return;
    }
    this.playerFlying = false;
    this.draggingPlayer = false;
    this.playerVelocity = { x: 0, y: 0 };
    this.player.setPosition(this.playerHome.x, this.playerHome.y);
    this.player.clearTint();
    this.player.setAlpha(1);
    this.updateSlingVisuals();
  }

  restartLevel() {
    this.scene.start('GameScene', { level: this.level });
  }

  canShoot() {
    return !this.levelOver && this.shotsLeft > 0;
  }

  updateStatus() {
    if (this.scoreText) {
      this.scoreText.setText('Score: ' + this.score);
    }
    if (this.shotsText) {
      this.shotsText.setText('Shots: ' + this.shotsLeft);
    }
  }

  addScore(points) {
    if (this.levelOver) {
      return;
    }
    this.score = (Number(this.score) || 0) + (Number(points) || 0);
    this.updateStatus();
    if (this.scoreText) {
      this.tweens.add({ targets: this.scoreText, scale: 1.15, duration: 120, yoyo: true });
    }
    this.checkLevelEnd();
  }

  checkLevelEnd() {
    if (this.levelOver) {
      return;
    }
    const knocked = this.targets.filter((target) => target.hit).length;
    if (knocked >= this.targets.length && this.targets.length > 0) {
      this.finishLevel(true);
      return;
    }
    if (this.shotsLeft <= 0 && !this.playerFlying && !this.draggingPlayer && !this.anythingMoving()) {
      this.finishLevel(false);
    }
  }

  anythingMoving() {
    if (this.playerFlying) {
      return true;
    }
    if (this.blocks.some((block) => block.active)) {
      return true;
    }
    return this.targets.some((target) => target.active);
  }

  finishLevel(won) {
    if (this.levelOver) {
      return;
    }
    this.levelOver = true;
    this.draggingPlayer = false;
    this.aimGuide.clear();
    this.updateStatus();
    this.cameras.main.shake(140, 0.004);
    if (won) {
      GameAudio.playVictory();
      Progress.complete(this.level, this.score);
      vibrate([80,60,80]);
      this.showVictoryPoster();
    } else {
      GameAudio.stopMusic();
      vibrate(150);
    }
  }

  showVictoryPoster() {
    const cx = 450;
    const cy = 320;
    const isFinal = this.level >= 20;

    // Dark overlay that blocks input to the game
    const overlay = this.add.rectangle(cx, cy, this.viewW || 900, this.viewH || 640, 0x000000, 0.75).setDepth(30);
    overlay.setInteractive();

    // Poster card background
    const card = this.add.graphics().setDepth(31);
    card.fillStyle(0x10233f, 0.98);
    card.fillRoundedRect(cx - 310, cy - 230, 620, 460, 34);
    card.lineStyle(5, 0xffd700, 1);
    card.strokeRoundedRect(cx - 310, cy - 230, 620, 460, 34);
    card.fillStyle(0x1e3a5f, 1);
    card.fillRoundedRect(cx - 290, cy - 210, 580, 90, 22);

    // Decorative stars
    for (let i = 0; i < 18; i++) {
      const sx = Phaser.Math.Between(cx - 290, cx + 290);
      const sy = Phaser.Math.Between(cy - 210, cy + 210);
      const star = this.add.text(sx, sy, '✦', {
        fontSize: Phaser.Math.Between(14, 28) + 'px',
        color: '#ffd700'
      }).setDepth(32).setOrigin(0.5);
      star.setAlpha(0);
      this.tweens.add({
        targets: star,
        alpha: 0.5 + Math.random() * 0.5,
        duration: 800 + Math.random() * 1200,
        yoyo: true,
        repeat: -1,
        delay: Math.random() * 1500
      });
    }

    // Confetti particles
    this.confetti = [];
    const confettiColors = [0xffd700, 0xff6b6b, 0x4caf50, 0x6bcbff, 0xe84393, 0xff9a56];
    for (let i = 0; i < 60; i++) {
      this.confetti.push({
        x: Phaser.Math.Between(0, 900),
        y: Phaser.Math.Between(-640, 0),
        vx: (Math.random() - 0.5) * 60,
        vy: 80 + Math.random() * 140,
        size: 3 + Math.random() * 6,
        color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
        age: 0,
        life: 3 + Math.random() * 3
      });
    }
    this.confettiLayer = this.add.graphics().setDepth(32);

    // BOOYAH! heading (above CONGRATULATIONS!)
    this.add.text(cx, cy - 185, 'BOOYAH!', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '42px',
      color: '#ffd700',
      fontStyle: 'bold',
      stroke: '#10233f',
      strokeThickness: 6
    }).setOrigin(0.5).setDepth(32);

    // Main heading
    this.add.text(cx, cy - 140, 'CONGRATULATIONS!', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '44px',
      color: '#ffd700',
      fontStyle: 'bold',
      stroke: '#10233f',
      strokeThickness: 7
    }).setOrigin(0.5).setDepth(32);

    // Subtitle
    this.add.text(cx, cy - 90, isFinal ? 'YOU COMPLETED ALL LEVELS!' : 'LEVEL COMPLETED!', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '24px',
      color: '#ffffff',
      fontStyle: 'bold',
      stroke: '#10233f',
      strokeThickness: 5
    }).setOrigin(0.5).setDepth(32);

    // Final score display
    this.add.text(cx, cy - 40, 'Final Score: ' + this.score, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '30px',
      color: '#6bcbff',
      fontStyle: 'bold',
      backgroundColor: 'rgba(16,35,63,0.85)',
      padding: { x: 20, y: 10 }
    }).setOrigin(0.5).setDepth(32);
    if (isFinal) {
      this.add.text(cx, cy + 10, 'THANKS FOR PLAYING!', {fontFamily:'Arial',fontSize:'26px',color:'#ffd700',fontStyle:'bold'}).setOrigin(0.5).setDepth(32);
      this.add.text(cx, cy + 45, 'YOU CONQUERED ALL 20 LEVELS!', {fontFamily:'Arial',fontSize:'20px',color:'#fff'}).setOrigin(0.5).setDepth(32);
      this.add.text(cx, cy + 75, 'NEXT GEN COMING SOON...', {fontFamily:'Arial',fontSize:'18px',color:'#aaa'}).setOrigin(0.5).setDepth(32);
      this.add.text(cx, cy + 260, 'A GAME BY KAIF', {fontFamily:'Arial',fontSize:'16px',color:'#fff'}).setOrigin(0.5).setDepth(32);
    }

    // Buttons row
    const btnY = cy + 115;
    const playAgainBtn = createPremiumButton(this, cx - 195, btnY, 'PLAY AGAIN', () => {
      this.cleanupVictoryPoster();
      this.scene.start('GameScene', { level: 1 });
    });
    playAgainBtn.setDepth(33);

    let nextBtn = null;
    if (!isFinal) {
      nextBtn = createPremiumButton(this, cx, btnY, 'NEXT LEVEL', () => {
        this.cleanupVictoryPoster();
        this.scene.start('GameScene', { level: this.level + 1 });
      });
      nextBtn.setDepth(33);
    }

    const menuBtn = createPremiumButton(this, cx + 195, btnY, 'MAIN MENU', () => {
      this.cleanupVictoryPoster();
      this.scene.start('TitleScene');
    });
    menuBtn.setDepth(33);

    // Store references for cleanup
    this.victoryElements = [overlay, card, playAgainBtn, nextBtn, menuBtn];
  }

  cleanupVictoryPoster() {
    if (this.confettiLayer) {
      this.confettiLayer.destroy();
      this.confettiLayer = null;
    }
    this.confetti = [];
    if (this.victoryElements) {
      this.victoryElements.forEach((el) => {
        if (el && el.destroy) el.destroy();
      });
      this.victoryElements = null;
    }
  }

  circleHitsRotatedRect(cx, cy, radius, block) {
    const halfW = block.w / 2;
    const halfH = block.h / 2;
    const cos = Math.cos(-block.angle);
    const sin = Math.sin(-block.angle);
    const dx = cx - block.x;
    const dy = cy - block.y;
    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;
    const nearestX = Phaser.Math.Clamp(localX, -halfW, halfW);
    const nearestY = Phaser.Math.Clamp(localY, -halfH, halfH);
    return Math.hypot(localX - nearestX, localY - nearestY) <= radius;
  }

  pushBlockFromCircle(block, cx, cy, radius, hitSpeed) {
    const halfW = block.w / 2;
    const halfH = block.h / 2;
    const cos = Math.cos(-block.angle);
    const sin = Math.sin(-block.angle);
    const dx = cx - block.x;
    const dy = cy - block.y;
    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;
    const nearestX = Phaser.Math.Clamp(localX, -halfW, halfW);
    const nearestY = Phaser.Math.Clamp(localY, -halfH, halfH);
    const nx = localX - nearestX;
    const ny = localY - nearestY;
    const distance = Math.hypot(nx, ny) || 1;
    const blockCos = Math.cos(block.angle);
    const blockSin = Math.sin(block.angle);
    const worldX = (nx / distance) * blockCos - (ny / distance) * blockSin;
    const worldY = (nx / distance) * blockSin + (ny / distance) * blockCos;
    block.vx += worldX * hitSpeed * 0.34;
    block.vy += worldY * hitSpeed * 0.34 - 34;
    block.spin += Phaser.Math.Clamp((worldX * (cy - block.y) - worldY * (cx - block.x)) * 0.0012, -1.2, 1.2);
  }

  wakeSupportChain(block) {
    if (!block || block.active) {
      return;
    }
    block.active = true;
    this.blocks.forEach((other) => {
      if (other === block || other.solid || other.active) {
        return;
      }
      if (Math.abs(other.x - block.x) < (other.w + block.w) / 2 + 24 &&
        Math.abs(other.y - block.y) < (other.h + block.h) / 2 + 30) {
        other.active = true;
      }
    });
  }

  targetSupported(target) {
    return (target.supportIds || []).every((supportId) => {
      const support = this.blockLookup[supportId];
      if (!support || support.solid) {
        return false;
      }
      return Math.abs(support.x - support.homeX) < 34 &&
        Math.abs(support.y - support.homeY) < 24 &&
        Math.abs(support.angle) < 0.34;
    });
  }

  damageBlock(block, points) {
    if (!block || block.solid || this.levelOver) {
      return;
    }
    block.hp -= points;
    this.wakeSupportChain(block);
    if (block.hp <= 0) {
      this.addScore(40);
      block.destroyed = true;
      block.picture.setVisible(false);
      block.active = false;
    } else {
      this.addScore(15);
    }
  }

  damageTarget(target, speed) {
    if (!target || target.hit || this.levelOver) {
      return;
    }
    target.hit = true;
    target.active = false;
    target.settled = true;
    this.playTargetFallSound(target);
    this.spawnImpact(target.x, target.y, 0xffffff, 10);
    this.addScore(150);
    vibrate(80);
    this.cameras.main.shake(90, 0.0025);
    if (target.holder) {
      this.tweens.add({
        targets: target.holder,
        scale: 0,
        alpha: 0,
        duration: 250,
        ease: 'Back.easeIn',
        onComplete: () => { if (target.holder) target.holder.destroy(); }
      });
    }
  }

  playTargetFallSound(target) {
    if (!target || target.fallSoundPlayed) {
      return;
    }
    target.fallSoundPlayed = true;
    GameAudio.playFall();
  }

  spawnImpact(x, y, color, count) {
    if (this.levelOver && count > 6) {
      return;
    }
    for (let burst = 0; burst < count; burst += 1) {
      const angle = Math.random() * Math.PI * 2;
      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * (90 + Math.random() * 170),
        vy: Math.sin(angle) * (90 + Math.random() * 170) - 120,
        life: 0.45 + Math.random() * 0.25,
        age: 0,
        size: 2.5 + Math.random() * 2.5,
        color: color
      });
    }
  }

  updateImpactParticles(seconds) {
    if (!this.particles.length || !this.impactLayer) {
      return;
    }
    this.impactLayer.clear();
    this.particles = this.particles.filter((spark) => {
      spark.age += seconds;
      if (spark.age >= spark.life) {
        return false;
      }
      spark.vy += 700 * seconds;
      spark.x += spark.vx * seconds;
      spark.y += spark.vy * seconds;
      const fade = 1 - spark.age / spark.life;
      this.impactLayer.fillStyle(spark.color, 0.9 * fade);
      this.impactLayer.fillCircle(spark.x, spark.y, Math.max(spark.size * fade, 0.8));
      return true;
    });
  }

  updateDriftCloud(seconds) {
    if (!this.driftCloud) {
      return;
    }
    this.cloudDrift = (this.cloudDrift || 0) + seconds;
    const baseX = 540 + Math.sin(this.cloudDrift * 0.25) * 45;
    const baseY = 120 + Math.sin(this.cloudDrift * 0.45) * 5;
    this.driftCloud.clear();
    this.driftCloud.fillStyle(0xffffff, 0.72);
    this.driftCloud.fillEllipse(baseX, baseY, 150, 40);
    this.driftCloud.fillEllipse(baseX + 55, baseY - 10, 100, 30);
    this.driftCloud.fillEllipse(baseX - 55, baseY - 8, 90, 28);
  }

  updateConfetti(seconds) {
    if (!this.confetti || !this.confettiLayer) {
      return;
    }
    this.confettiLayer.clear();
    let hasAlive = false;
    this.confetti = this.confetti.filter((c) => {
      c.age += seconds;
      if (c.age >= c.life) {
        return false;
      }
      c.x += c.vx * seconds;
      c.y += c.vy * seconds;
      c.vy += 120 * seconds;
      const fade = 1 - c.age / c.life;
      this.confettiLayer.fillStyle(c.color, 0.9 * fade);
      this.confettiLayer.fillRect(c.x, c.y, c.size, c.size);
      hasAlive = true;
      return true;
    });
    if (!hasAlive && this.confettiLayer) {
      this.confettiLayer.clear();
    }
  }

  handlePlayerBlockHit(block, speed) {
    if (!block || this.levelOver) {
      return;
    }
    this.pushBlockFromCircle(block, this.player.x, this.player.y, this.playerRadius, speed);
    this.damageBlock(block, speed > 640 ? 2 : 1);
    if (speed > 240) {
      this.spawnImpact(this.player.x, this.player.y, 0xffe0b2, 6);
    }
    (block.id === 'base' || block.id === 'deck' ? this.targets : []).forEach((target) => {
      if (!target.hit && (target.supportIds || []).indexOf(block.id) !== -1) {
        target.active = true;
        target.settled = false;
      }
    });
    if (speed > 260) {
      this.playerVelocity.x *= 0.4;
      this.playerVelocity.y *= -0.25;
    }
    this.checkLevelEnd();
  }

  handlePlayerTargetHit(target, speed) {
    if (!target || this.levelOver) {
      return;
    }
    const push = Phaser.Math.Clamp(speed, 0, 1100);
    target.vx = this.playerVelocity.x * 0.54 + (target.x - this.player.x) * 0.9;
    target.vy = this.playerVelocity.y * 0.54 - 90;
    this.damageTarget(target, push);
    this.playerVelocity.x *= 0.34;
    this.playerVelocity.y *= -0.18;
    this.checkLevelEnd();
  }

  update(time, delta) {
    if (!this.player) {
      return;
    }
    const seconds = Math.min(delta, 50) / 1000;
    this.movePlayer(seconds);
    this.moveBlocks(seconds);
    this.moveTargets(seconds);
    this.updateDriftCloud(seconds);
    this.updateImpactParticles(seconds);
    this.updateConfetti(seconds);
    this.updateSlingVisuals();
    this.checkLevelEnd();
  }

  movePlayer(seconds) {
    if (!this.playerFlying) {
      return;
    }
    this.player.x += this.playerVelocity.x * seconds;
    this.player.y += this.playerVelocity.y * seconds;
    this.playerVelocity.y += this.gravity * seconds;
    const speed = Math.hypot(this.playerVelocity.x, this.playerVelocity.y);

    if (this.player.x < this.playerRadius) {
      this.player.x = this.playerRadius;
      this.playerVelocity.x = Math.abs(this.playerVelocity.x) * 0.55;
    }
    if (this.player.x > 900 - this.playerRadius) {
      this.player.x = 900 - this.playerRadius;
      this.playerVelocity.x = -Math.abs(this.playerVelocity.x) * 0.55;
    }
    if (this.player.y < this.playerRadius) {
      this.player.y = this.playerRadius;
      this.playerVelocity.y = Math.abs(this.playerVelocity.y) * 0.55;
    }
    const groundY = this.groundTop - this.playerRadius;
    if (this.player.y > groundY) {
      this.player.y = groundY;
      this.playerVelocity.y = -Math.abs(this.playerVelocity.y) * 0.42;
      this.playerVelocity.x *= 0.88;
      if (Math.abs(this.playerVelocity.y) < 120 && Math.abs(this.playerVelocity.x) < 80) {
        this.playerFlying = false;
        this.time.delayedCall(650, () => {
          if (!this.playerFlying && !this.levelOver && this.canShoot()) {
            this.resetKaif();
          }
          this.checkLevelEnd();
        });
      }
    }

    this.targets.forEach((target) => {
      if (target.hit || this.levelOver) {
        return;
      }
      if (Math.hypot(this.player.x - target.x, this.player.y - target.y) <= this.playerRadius + target.radius) {
        this.handlePlayerTargetHit(target, speed);
      }
    });
    this.blocks.forEach((block) => {
      if (block.solid || block.destroyed || this.levelOver) {
        return;
      }
      if (this.circleHitsRotatedRect(this.player.x, this.player.y, this.playerRadius, block)) {
        this.handlePlayerBlockHit(block, speed);
      }
    });
  }

  moveBlocks(seconds) {
    this.blocks.forEach((block) => {
      if (!block || block.solid || !block.picture) {
        return;
      }
      if (!block.active) {
        if (Math.abs(block.y - block.homeY) > 5 || Math.abs(block.x - block.homeX) > 8) {
          block.active = true;
        } else {
          return;
        }
      }
      block.vy += this.gravity * 0.72 * seconds;
      block.vx *= 0.995;
      block.vy *= 0.998;
      block.x += block.vx * seconds;
      block.y += block.vy * seconds;
      block.angle += block.spin * seconds;
      block.spin *= 0.985;

      const supported = Math.abs(block.y - block.homeY) < 3 && Math.abs(block.vy) < 30;
      if (block.y + block.h / 2 > this.floorTop && block.vy > 0) {
        block.y = this.floorTop - block.h / 2;
        block.vy = -Math.abs(block.vy) * 0.18;
        block.vx *= block.friction;
        block.spin *= 0.55;
        if (Math.abs(block.vy) < 55) {
          block.vy = 0;
          if (Math.abs(block.vx) < 24) {
            block.vx = 0;
          }
        }
      } else if (supported && block.hp > 0) {
        block.vx *= 0.88;
        block.vy = 0;
      }
      block.picture.setPosition(block.x, block.y);
      block.picture.setRotation(block.angle);
      if (Math.abs(block.vx) < 3 && Math.abs(block.vy) < 3 && Math.abs(block.spin) < 0.03) {
        if (block.y + block.h / 2 >= this.floorTop - 2 || supported) {
          block.active = false;
          block.vx = 0;
          block.vy = 0;
          block.spin *= 0.5;
        }
      }
    });
  }

  moveTargets(seconds) {
    this.targets.forEach((target) => {
      if (!target || !target.holder) {
        return;
      }
      if (!target.hit && !this.targetSupported(target)) {
        target.active = true;
        target.settled = false;
      }
      if (!target.active) {
        return;
      }
      target.vy += this.gravity * 0.72 * seconds;
      target.vx *= 0.992;
      target.x += target.vx * seconds;
      target.y += target.vy * seconds;
      const floorY = this.floorTop - target.radius;
      if (target.y > floorY) {
        target.y = floorY;
        target.vy = -Math.abs(target.vy) * 0.34;
        target.vx *= 0.84;
        target.fallen += 1;
        if (Math.abs(target.vy) < 70) {
          target.vy = 0;
        }
      }
      target.x = Phaser.Math.Clamp(target.x, target.radius, 900 - target.radius);
      target.holder.setPosition(target.x, target.y);
      if (!target.hit && (target.fallen > 0 || Math.abs(target.y - target.homeY) > 34 || Math.abs(target.x - target.homeX) > 30)) {
        this.damageTarget(target, 420);
      }
      if (Math.abs(target.vx) < 8 && Math.abs(target.vy) < 8 && target.y >= floorY - 2) {
        target.active = false;
        target.settled = true;
        target.vx = 0;
        target.vy = 0;
      }
    });
  }
}

/* ------------------------------------------------------------------
 * Step 3 — Initialize the Phaser game.
 *   - Phaser.AUTO picks the best rendering method (WebGL, then Canvas)
 *   - FIT scale mode keeps the game inside the browser window
 *   - The Boot scene runs once when the engine starts
 * ------------------------------------------------------------------ */
const game = new Phaser.Game({
  type: Phaser.AUTO,
  width: 900,
  height: 640,
  parent: 'game-container', // <-- Phaser canvas goes here
  backgroundColor: '#16213e',
  scene: [BootScene, TitleScene, LevelSelectScene, GameScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    // Landscape-orientation-prefering responsive scaling:
    // min/max width/height let the game scale down on mobile
    // while preserving the 900×640 aspect ratio.
    // Removed maxWidth/maxHeight caps so the game can use more viewport space on larger screens.
    minWidth: 480,
    minHeight: 270
  },
  render: {
    antialias: true, // smoother lines
    pixelArt: false
  },
});

/* ------------------------------------------------------------------
 * Step 4 — Friendly console note (no gameplay yet).
 * ------------------------------------------------------------------ */
console.log('✅ Mini Slingshot Challenge — Friends Edition is running.');
console.log('   Open the browser console (F12) to see this message.');

(function(){var o=document.getElementById('rotate-overlay');function check(){var portrait=window.innerHeight>window.innerWidth;if(o)o.style.display=portrait?'flex':'none';}window.addEventListener('resize',check);window.addEventListener('orientationchange',check);check();if(screen.orientation&&screen.orientation.lock){screen.orientation.lock('landscape').catch(function(){});} })();
