/**
 * Mini Slingshot Challenge — Friends Edition
 * Minimal setup:
 *   1. Show a dark, colorful loading screen with the game title.
 *   2. Load Phaser 3.60.0 from the CDN, then initialize it.
 *   3. Show a "Game engine ready" message when initialization succeeds.
 *
 * NO gameplay, physics, levels, or sound yet.
 */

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
  }

  create() {
    const msg = document.getElementById('ready-message');
    msg.innerHTML = '<span class="ready-icon">🚀</span> Game engine ready!';
    msg.classList.remove('hidden');

    const loading = document.getElementById('loading-screen');
    loading.style.display = 'none';

    this.time.delayedCall(1200, () => {
      this.scene.start('TitleScene');
    });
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
  outline.lineStyle(5, ring === undefined ? 0xffffff : ring, 1);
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

/* ------------------------------------------------------------------
 * Title scene — shows the group photo and starts Level 1.
 * ------------------------------------------------------------------ */
class TitleScene extends Phaser.Scene {
  constructor() {
    super('TitleScene');
  }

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

    this.playButton = this.add.container(450, 545).setDepth(3);
    const buttonBack = this.add.graphics();
    buttonBack.fillStyle(0x000000, 0.25);
    buttonBack.fillRoundedRect(-124, -30, 248, 72, 36);
    buttonBack.fillStyle(0xff6b6b, 1);
    buttonBack.fillRoundedRect(-130, -36, 260, 72, 36);
    buttonBack.fillStyle(0xff8b8b, 1);
    buttonBack.fillRoundedRect(-130, -36, 260, 30, 18);
    buttonBack.lineStyle(5, 0xffffff, 1);
    buttonBack.strokeRoundedRect(-130, -36, 260, 72, 36);
    const buttonText = this.add.text(0, 0, '▶ PLAY', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '34px',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    this.playButton.add([buttonBack, buttonText]);
    this.playButton.setSize(260, 72);
    this.playButton.setInteractive({ useHandCursor: true });

    this.add.text(450, 604, 'Tap PLAY, then drag Kaif to launch', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '18px',
      color: '#ffffff',
      fontStyle: 'bold',
      stroke: '#10233f',
      strokeThickness: 4
    }).setOrigin(0.5);

    const beginGame = () => {
      if (this.startingGame) {
        return;
      }
      this.startingGame = true;
      GameAudio.ensure(true);
      GameAudio.startMusic();
      this.scene.start('GameScene', { level: 1 });
    };
    this.startingGame = false;
    this.playPulse = 0;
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
    }
  }
}

/* ------------------------------------------------------------------
 * Game scene — displays all five loaded photos.
 * ------------------------------------------------------------------ */
class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create(data) {
    const ready = document.getElementById('ready-message');
    if (ready) {
      ready.classList.add('hidden');
    }

    this.level = (data && data.level) ? data.level : 1;
    if (this.level > 20) {
      this.level = 20;
    }
    this.shotsLeft = 3;
    this.levelOver = false;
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

    const background = this.add.graphics();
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

    this.add.text(450, 20, 'Level ' + this.level + ' — Knock every target down!', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '26px',
      color: '#ffffff',
      fontStyle: 'bold',
      stroke: '#10233f',
      strokeThickness: 5
    }).setOrigin(0.5, 0);

    this.scoreText = this.add.text(16, 16, 'Score: 0', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '20px',
      color: '#ffffff',
      fontStyle: 'bold',
      backgroundColor: 'rgba(16,35,63,0.72)',
      padding: { x: 8, y: 4 }
    }).setOrigin(0, 0).setDepth(10);

    this.shotsText = this.add.text(16, 50, 'Shots: 3', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '20px',
      color: '#ffffff',
      fontStyle: 'bold',
      backgroundColor: 'rgba(16,35,63,0.72)',
      padding: { x: 8, y: 4 }
    }).setOrigin(0, 0).setDepth(10);

    this.soundToggle = this.add.text(880, 20, GameAudio.enabled ? 'Sound: ON' : 'Sound: OFF', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '16px',
      color: '#ffffff',
      backgroundColor: '#10233f',
      padding: { x: 8, y: 5 },
      fontStyle: 'bold'
    }).setOrigin(1, 0);
    this.soundToggle.setInteractive({ useHandCursor: true });
    this.soundToggle.on('pointerdown', () => {
      GameAudio.enabled = !GameAudio.enabled;
      if (!GameAudio.enabled) {
        GameAudio.stopMusic();
      } else {
        GameAudio.ensure(true);
        GameAudio.startMusic();
      }
      this.soundToggle.setText(GameAudio.enabled ? 'Sound: ON' : 'Sound: OFF');
    });

    const groundShadow = this.add.graphics();
    groundShadow.fillStyle(0x000000, 0.16);
    groundShadow.fillEllipse(150, 570, 160, 22);
    groundShadow.fillEllipse(690, 570, 310, 26);
    groundShadow.fillEllipse(500, 570, 130, 18);

    const floor = this.add.rectangle(680, 548, 260, 24, 0x8b6be0).setOrigin(0.5);
    floor.setStrokeStyle(5, 0x10233f);

    const levelFriends = [
      { key: 'ik', name: 'Ik', x: 600, y: 478, color: 0xff70a6, face: 62, supports: ['base'] },
      { key: 'biku', name: 'Biku Pal', x: 690, y: 398, color: 0x6bcbff, face: 66, supports: ['deck'] },
      { key: 'vikash', name: 'Vikash Rangdaar', x: 780, y: 478, color: 0xffd23f, face: 62, supports: ['base'] }
    ];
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
      halo.lineStyle(4, 0x10233f, 1);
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

    this.blockDefs = [
      { id: 'floor', x: 680, y: 548, w: 260, h: 24, color: 0x8b6be0, edge: 0x10233f, solid: false },
      { id: 'base', x: 680, y: 512, w: 260, h: 24, color: 0xc47b43, edge: 0x5b3417, hp: 2, friction: 0.44 },
      { id: 'wall-left', x: 610, y: 446, w: 26, h: 108, color: 0xd99a55, edge: 0x5b3417, hp: 2, friction: 0.48 },
      { id: 'wall-mid', x: 690, y: 446, w: 26, h: 108, color: 0xd99a55, edge: 0x5b3417, hp: 2, friction: 0.48 },
      { id: 'wall-right', x: 770, y: 446, w: 26, h: 108, color: 0xd99a55, edge: 0x5b3417, hp: 2, friction: 0.48 },
      { id: 'deck', x: 690, y: 379, w: 240, h: 22, color: 0xc47b43, edge: 0x5b3417, hp: 2, friction: 0.43 },
      { id: 'tower-left', x: 640, y: 319, w: 24, h: 98, color: 0xe0ad67, edge: 0x5b3417, hp: 1, friction: 0.48 },
      { id: 'tower-right', x: 740, y: 319, w: 24, h: 98, color: 0xe0ad67, edge: 0x5b3417, hp: 1, friction: 0.48 },
      { id: 'roof', x: 690, y: 261, w: 150, h: 22, color: 0x9a6132, edge: 0x4a2b12, hp: 2, friction: 0.5 }
    ];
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
    this.dragRadius = 110;
    this.dragBounds = { minX: 60, maxX: 260, minY: 330, maxY: 530 };
    this.minLaunchPower = 4.2;
    this.maxLaunchPower = 8.0;
    this.maxLaunchSpeed = 780;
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
      this.player.setInteractive(new Phaser.Geom.Circle(this.playerRadius, this.playerRadius, this.playerRadius), Phaser.Geom.Circle.Contains);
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

    this.add.text(40, 612, 'Drag Kaif, release to hit every target', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '15px',
      color: '#ffffff',
      fontStyle: 'bold',
      backgroundColor: 'rgba(16,35,63,0.72)',
      padding: { x: 7, y: 4 }
    }).setOrigin(0, 0.5).setDepth(10);

    this.resetControl = this.add.text(810, 612, 'Restart Level (R)', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '16px',
      color: '#10233f',
      backgroundColor: '#ffffff',
      padding: { x: 8, y: 5 },
      fontStyle: 'bold'
    }).setOrigin(0.5);
    this.resetControl.setInteractive({ useHandCursor: true });
    this.resetControl.on('pointerdown', () => {
      this.restartLevel();
    });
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
    this.score += points;
    this.updateStatus();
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
    } else {
      GameAudio.stopMusic();
    }
    this.resultText = this.add.text(450, 260, won ? 'Level Clear!' : 'Out of shots!', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '52px',
      color: '#ffffff',
      fontStyle: 'bold',
      stroke: '#10233f',
      strokeThickness: 8,
      align: 'center'
    }).setOrigin(0.5).setDepth(20);
    this.add.text(450, 322, won ? 'Score ' + this.score + ' — click Restart to play again' : 'Score ' + this.score + ' — click Restart to retry', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '20px',
      color: '#ffffff',
      backgroundColor: '#10233f',
      padding: { x: 10, y: 6 }
    }).setOrigin(0.5).setDepth(20);
    if (won) {
      this.time.delayedCall(1800, () => {
        if (this.level < 20) {
          this.scene.start('GameScene', { level: this.level + 1 });
        } else {
          this.resultText.setText('You Win All 20 Levels!');
        }
      });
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
      block.picture.setAlpha(0.28);
      block.picture.setStrokeStyle(4, 0x7a2d12);
    } else {
      this.addScore(15);
    }
  }

  damageTarget(target, speed) {
    if (!target || target.hit || this.levelOver) {
      return;
    }
    target.hit = true;
    target.active = true;
    target.settled = false;
    target.vx = Phaser.Math.Clamp(speed * 0.18, -180, 180);
    target.vy = -190;
    target.fallSoundPlayed = false;
    this.playTargetFallSound(target);
    this.spawnImpact(target.x, target.y, 0xffffff, 10);
    this.addScore(150);
    this.cameras.main.shake(90, 0.0025);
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
      if (block.solid || this.levelOver) {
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
  scene: [BootScene, TitleScene, GameScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 900,
    height: 640
  },
  render: {
    antialias: true, // smoother lines
  },
});

/* ------------------------------------------------------------------
 * Step 4 — Friendly console note (no gameplay yet).
 * ------------------------------------------------------------------ */
console.log('✅ Mini Slingshot Challenge — Friends Edition is running.');
console.log('   Open the browser console (F12) to see this message.');
