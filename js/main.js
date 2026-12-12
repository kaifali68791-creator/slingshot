/**
 * Mini Slingshot Challenge — Friends Edition
 * Professional Phaser 3.60 Architecture:
 *   BootScene -> TitleScene <-> LevelSelectScene / ProgressScene / HowToPlayScene / SettingsScene -> GameScene
 */
(function () {
  'use strict';

  if (typeof Phaser === 'undefined') {
    const msg = document.getElementById('ready-message');
    if (msg) {
      msg.textContent = 'Error: Phaser failed to load. Please refresh or check cached assets.';
      msg.classList.remove('hidden');
    }
    throw new Error('Phaser is not defined');
  }

  /* ------------------------------------------------------------------
   * 1. BootScene — Asset Loading + Texture Baking
   * ------------------------------------------------------------------ */
  class BootScene extends Phaser.Scene {
    constructor() {
      super('Boot');
    }

    preload() {
      const barFill = document.getElementById('loading-bar-fill');
      const pctText = document.getElementById('loading-pct');
      this.load.on('progress', (value) => {
        const pct = Math.round(value * 100);
        if (barFill) barFill.style.width = pct + '%';
        if (pctText) pctText.textContent = pct + '%';
      });
      this.load.on('loaderror', (file) => {
        console.warn('[BootScene] Failed to load asset:', file && file.key, file && file.src);
      });

      this.load.image('kaif', 'kaif.png');
      this.load.image('ik', 'ik .png');
      this.load.image('biku', 'biku pal.png');
      this.load.image('vikash', 'vikash rangdaar.png');
      this.load.image('group', 'new group.png');
      this.load.image('mountain', 'assets/mountain.jpg');
      this.load.image('game-logo', 'assets/branding/slingshot-logo-transparent.png');
      this.load.image('faiknexus-logo', 'public/assets/aistudio/FAIKNEXUS_Neon_Orbit_Emblem__1__9cf31207.png');
    }

    create() {
      try {
        generateGameTextures(this);
      } catch (e) {
        console.warn('[BootScene] Texture generation error:', e);
      }
      try {
        GameAudio.syncFromSettings();
      } catch (e) {
        console.warn('[BootScene] Audio sync error:', e);
      }

      const barFill = document.getElementById('loading-bar-fill');
      const pctText = document.getElementById('loading-pct');
      if (barFill) barFill.style.width = '100%';
      if (pctText) pctText.textContent = '100%';

      const msg = document.getElementById('ready-message');
      if (msg) msg.classList.add('hidden');
      const loading = document.getElementById('loading-screen');
      if (loading) loading.style.display = 'none';

      this.scene.start('TitleScene');
    }
  }

  /* ------------------------------------------------------------------
   * 2. TitleScene — Professional Main Menu
   * ------------------------------------------------------------------ */
  class TitleScene extends Phaser.Scene {
    constructor() {
      super('TitleScene');
    }

    create() {
      this._transitioning = false;
      this.cameras.main.setBackgroundColor('#0d1b33');
      this.cameras.main.fadeIn(220, 10, 18, 36);

      // Keep music stopped on title until user clicks or resumes, or play softly if enabled & unlocked
      GameAudio.resetRound();
      GameAudio.syncFromSettings();

      // Atmospheric background using mountain.jpg + layered sky & hills
      if (this.textures.exists('mountain')) {
        const bg = this.add.image(450, 320, 'mountain').setDepth(0);
        const scale = Math.max(900 / bg.width, 640 / bg.height);
        bg.setScale(scale);
      }

      const scrim = this.add.graphics().setDepth(1);
      scrim.fillGradientStyle(0x0b1730, 0x0b1730, 0x162b4d, 0x162b4d, 0.72, 0.72, 0.45, 0.45);
      scrim.fillRect(0, 0, 900, 505);
      scrim.fillGradientStyle(0x1b5e3c, 0x1b5e3c, 0x0d2d20, 0x0d2d20, 1, 1, 1, 1);
      scrim.fillRect(0, 505, 900, 135);
      scrim.lineStyle(4, 0x34d399, 0.55);
      scrim.lineBetween(0, 505, 900, 505);

      this.titleTime = 0;
      this.titleDecor = this.add.graphics().setDepth(2);
      this.titleBirds = [
        { x: 110, y: 118, speed: 24 },
        { x: 420, y: 88, speed: 30 },
        { x: 730, y: 132, speed: 20 }
      ];
      this.titleClouds = [
        { x: 140, y: 82, w: 150, h: 36, speed: 10 },
        { x: 520, y: 66, w: 185, h: 42, speed: 14 },
        { x: 820, y: 108, w: 120, h: 30, speed: 8 }
      ];

      // Top-right quick controls (Sound, Music, PWA Install)
      this.soundBtn = createArcadeButton(this, 845, 36, GameAudio.enabled ? 'SFX ON' : 'SFX OFF', () => {
        GameAudio.ensure(true);
        GameAudio.setSoundEnabled(!GameAudio.enabled);
        this.soundBtn.setButtonText(GameAudio.enabled ? 'SFX ON' : 'SFX OFF');
      }, { width: 94, height: 40, hitPad: 6, fontSize: '13px', theme: 'navy' }).setDepth(10);

      this.musicBtn = createArcadeButton(this, 742, 36, GameAudio.musicEnabled ? 'MUS ON' : 'MUS OFF', () => {
        GameAudio.ensure(true);
        GameAudio.setMusicEnabled(!GameAudio.musicEnabled);
        this.musicBtn.setButtonText(GameAudio.musicEnabled ? 'MUS ON' : 'MUS OFF');
      }, { width: 94, height: 40, hitPad: 6, fontSize: '13px', theme: 'navy' }).setDepth(10);

      this.installBtn = null;
      this.iosGuideChip = null;
      this._iosGuideDismissed = false;

      const destroyInstallUI = () => {
        if (this.installBtn) {
          this.installBtn.destroy();
          this.installBtn = null;
        }
        if (this.iosGuideChip) {
          this.iosGuideChip.destroy();
          this.iosGuideChip = null;
        }
      };

      const syncInstallBtn = () => {
        destroyInstallUI();
        if (!this.scene || !this.sys || !this.sys.isActive()) return;
        if (!PWAManager.canShowInstall()) return;

        const isIOSMode = PWAManager.canShowIOSGuide();
        this.installBtn = createArcadeButton(this, 96, 36, 'INSTALL GAME', async () => {
          GameAudio.ensure(true);
          const res = await PWAManager.promptInstall();
          if (res && res.outcome === 'ios-guide') {
            this.showIOSInstallModal();
          }
        }, { width: 164, height: 40, hitPad: 8, fontSize: '12.5px', theme: 'sky', icon: 'download' }).setDepth(10);

        if (isIOSMode && !this._iosGuideDismissed) {
          const chip = this.add.container(96, 86).setDepth(10);
          const chipG = this.add.graphics();
          chipG.fillStyle(0x0b1730, 0.92);
          chipG.fillRoundedRect(-82, -22, 164, 44, 10);
          chipG.lineStyle(1.5, 0x38bdf8, 0.78);
          chipG.strokeRoundedRect(-82, -22, 164, 44, 10);
          const chipTxt = this.add.text(-16, 0, 'iOS Safari: Tap Share\n-> Add to Home Screen', {
            fontFamily: 'Segoe UI, Arial, sans-serif',
            fontSize: '11px',
            color: '#e0f2fe',
            align: 'center',
            lineSpacing: 2,
            fontStyle: 'bold'
          }).setOrigin(0.5);

          const openGuideHit = this.add.rectangle(-21, 0, 122, 46, 0x000000, 0).setInteractive({ useHandCursor: true });
          let openDownId = null;
          openGuideHit.on('pointerdown', (pointer) => {
            openDownId = pointer && pointer.id !== undefined ? pointer.id : 'mouse';
          });
          openGuideHit.on('pointerup', (pointer) => {
            const pid = pointer && pointer.id !== undefined ? pointer.id : 'mouse';
            if (openDownId !== pid) return;
            openDownId = null;
            GameAudio.ensure(true);
            this.showIOSInstallModal();
          });

          const closeTxt = this.add.text(65, -8, '×', {
            fontFamily: 'Segoe UI, Arial, sans-serif',
            fontSize: '16px',
            color: '#93c5fd',
            fontStyle: 'bold'
          }).setOrigin(0.5);

          const closeHit = this.add.rectangle(62, 0, 42, 46, 0x000000, 0).setInteractive({ useHandCursor: true });
          let closeDownId = null;
          closeHit.on('pointerdown', (pointer) => {
            closeDownId = pointer && pointer.id !== undefined ? pointer.id : 'mouse';
          });
          closeHit.on('pointerup', (pointer) => {
            const pid = pointer && pointer.id !== undefined ? pointer.id : 'mouse';
            if (closeDownId !== pid) return;
            closeDownId = null;
            this._iosGuideDismissed = true;
            if (this.iosGuideChip) {
              this.iosGuideChip.destroy();
              this.iosGuideChip = null;
            }
          });

          const resetChipPointers = () => {
            openDownId = null;
            closeDownId = null;
          };
          if (this.input) {
            this.input.on('pointerup', resetChipPointers);
            this.input.on('pointercancel', resetChipPointers);
          }
          chip.once('destroy', () => {
            if (this.input) {
              this.input.off('pointerup', resetChipPointers);
              this.input.off('pointercancel', resetChipPointers);
            }
          });

          chip.add([chipG, chipTxt, openGuideHit, closeTxt, closeHit]);
          this.iosGuideChip = chip;
        }
      };

      syncInstallBtn();
      this._pwaCb = syncInstallBtn;
      PWAManager.subscribe(this._pwaCb);

      // Animated Brand Logo Lockup (new high-res transparent metallic SLINGSHOT branding)
      const titleGroup = this.add.container(450, 66).setDepth(6);
      if (this.textures.exists('game-logo')) {
        const logoImg = this.add.image(0, -10, 'game-logo');
        const targetHeight = 104;
        const logoScale = targetHeight / logoImg.height;
        logoImg.setScale(logoScale);
        const subTitle = this.add.text(0, 50, 'CHALLENGE  ·  FRIENDS EDITION', {
          fontFamily: 'Segoe UI, Arial, sans-serif',
          fontSize: '14px',
          color: '#7dd3fc',
          fontStyle: 'bold',
          stroke: '#060d1b',
          strokeThickness: 4,
          letterSpacing: 1
        }).setOrigin(0.5);
        titleGroup.add([logoImg, subTitle]);
      } else {
        const mainTitle = this.add.text(0, -10, 'SLINGSHOT', {
          fontFamily: 'Segoe UI, Arial, sans-serif',
          fontSize: '46px',
          color: '#ffffff',
          fontStyle: 'bold',
          stroke: '#091428',
          strokeThickness: 8
        }).setOrigin(0.5);
        const subTitle = this.add.text(0, 28, 'CHALLENGE  ·  FRIENDS EDITION', {
          fontFamily: 'Segoe UI, Arial, sans-serif',
          fontSize: '16px',
          color: '#7dd3fc',
          fontStyle: 'bold',
          stroke: '#091428',
          strokeThickness: 4
        }).setOrigin(0.5);
        titleGroup.add([mainTitle, subTitle]);
      }
      this.tweens.add({
        targets: titleGroup,
        y: 70,
        duration: 1800,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });

      // Central Group Photo Showcase Card
      const card = this.add.graphics().setDepth(4);
      card.fillStyle(0x050b16, 0.45);
      card.fillRoundedRect(220, 142, 460, 240, 22);
      card.fillStyle(0x10233f, 0.96);
      card.fillRoundedRect(214, 136, 460, 240, 22);
      card.lineStyle(3, 0x60a5fa, 0.8);
      card.strokeRoundedRect(214, 136, 460, 240, 22);

      const groupMedia = fittedPhoto(this, 'group', 444, 256, 434, 212);
      if (groupMedia) {
        groupMedia.photo.setDepth(5);
        groupMedia.frame.setDepth(5);
      }

      // Floating Character Portraits flanking the showcase (preserving real photos)
      const cast = [
        { key: 'kaif', name: 'Kaif', role: 'Hero', x: 108, y: 190, ring: 0x38bdf8 },
        { key: 'ik', name: 'Ik', role: 'Target', x: 108, y: 318, ring: 0xff6b6b },
        { key: 'biku', name: 'Biku Pal', role: 'Target', x: 792, y: 190, ring: 0xa78bfa },
        { key: 'vikash', name: 'Vikash', role: 'Target', x: 792, y: 318, ring: 0xfbbf24 }
      ];
      cast.forEach((char, idx) => {
        const holder = this.add.container(char.x, char.y).setDepth(6);
        const faceKey = makeCircularFaceTexture(this, char.key, 66, 2);
        const ringG = this.add.graphics();
        ringG.fillStyle(0x0b1730, 0.85);
        ringG.fillCircle(0, 0, 38);
        ringG.lineStyle(3.5, char.ring, 1);
        ringG.strokeCircle(0, 0, 38);
        holder.add(ringG);
        if (faceKey) {
          const img = this.add.image(0, 0, faceKey).setDisplaySize(66, 66);
          holder.add(img);
        }
        const caption = this.add.text(0, 44, char.name, {
          fontFamily: 'Segoe UI, Arial, sans-serif',
          fontSize: '13px',
          color: '#f8fafc',
          fontStyle: 'bold',
          stroke: '#091428',
          strokeThickness: 3
        }).setOrigin(0.5, 0);
        holder.add(caption);

        this.tweens.add({
          targets: holder,
          y: char.y - 6,
          duration: 1400 + idx * 180,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });
      });

      // Clean unboxed progress summary strip
      const summary = Progress.getSummary();
      const summaryLine =
        'Best Score: ' + summary.bestSingleScore +
        '   ·   Stars: ' + summary.totalStars + ' / ' + summary.maxStars +
        '   ·   Levels: ' + summary.completedCount + ' / ' + summary.totalLevels;
      this.add.text(450, 404, summaryLine, {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '16px',
        color: '#e2e8f0',
        fontStyle: 'bold',
        stroke: '#091428',
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(6);

      // Primary CTA: PLAY (launches highest unlocked level or level 1)
      const resumeLevel = summary.unlocked || 1;
      const playLabel = summary.completedCount > 0 ? 'PLAY  (LEVEL ' + resumeLevel + ')' : 'PLAY GAME';
      this.playBtn = createArcadeButton(this, 450, 464, playLabel, () => {
        GameAudio.ensure(true);
        GameAudio.startMusic();
        fadeToScene(this, 'GameScene', { level: resumeLevel });
      }, { width: 260, height: 54, fontSize: '21px', theme: 'emerald' }).setDepth(8);

      // Secondary Navigation Row (all real working screens)
      const navY = 538;
      createArcadeButton(this, 180, navY, 'Levels', () => {
        GameAudio.ensure(true);
        fadeToScene(this, 'LevelSelectScene');
      }, { width: 152, height: 46, fontSize: '17px', theme: 'sky' }).setDepth(8);

      createArcadeButton(this, 360, navY, 'How to Play', () => {
        GameAudio.ensure(true);
        fadeToScene(this, 'HowToPlayScene');
      }, { width: 162, height: 46, fontSize: '17px', theme: 'navy' }).setDepth(8);

      createArcadeButton(this, 540, navY, 'Progress', () => {
        GameAudio.ensure(true);
        fadeToScene(this, 'ProgressScene');
      }, { width: 156, height: 46, fontSize: '17px', theme: 'navy' }).setDepth(8);

      createArcadeButton(this, 720, navY, 'Settings', () => {
        GameAudio.ensure(true);
        fadeToScene(this, 'SettingsScene');
      }, { width: 152, height: 46, fontSize: '17px', theme: 'amber' }).setDepth(8);

      // Official FAIKNEXUS brand credit footer
      const brandBar = this.add.container(450, 606).setDepth(7);
      const brandText = this.add.text(0, 0, 'Created by Kaif  |  A FAIKNEXUS Initiative', {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '13.5px',
        color: '#f1f5f9',
        fontStyle: 'bold',
        stroke: '#060d1b',
        strokeThickness: 2
      }).setOrigin(0, 0.5);

      let brandLogo = null;
      let logoW = 0;
      const gap = 10;
      if (this.textures.exists('faiknexus-logo')) {
        brandLogo = this.add.image(0, 0, 'faiknexus-logo').setOrigin(0.5);
        const targetH = 34;
        const scale = targetH / (brandLogo.height || 1);
        brandLogo.setScale(scale);
        logoW = (brandLogo.width || targetH) * scale;
      }

      const totalW = (brandLogo ? logoW + gap : 0) + brandText.width;
      const barW = Math.max(380, Math.round(totalW + 44));
      const barH = 44;

      const barG = this.add.graphics();
      barG.fillStyle(0x060d1b, 0.9);
      barG.fillRoundedRect(-barW / 2, -barH / 2, barW, barH, 12);
      barG.lineStyle(1.75, 0x38bdf8, 0.72);
      barG.strokeRoundedRect(-barW / 2, -barH / 2, barW, barH, 12);
      brandBar.add(barG);

      const startX = -totalW / 2;
      if (brandLogo) {
        brandLogo.setPosition(startX + logoW / 2, 0);
        brandBar.add(brandLogo);
        brandText.setPosition(startX + logoW + gap, 0);
      } else {
        brandText.setPosition(startX, 0);
      }
      brandBar.add(brandText);

      // Keyboard shortcut: Enter/Space to play
      if (this.input.keyboard) {
        this.input.keyboard.once('keydown-ENTER', () => {
          if (this._transitioning) return;
          GameAudio.ensure(true);
          GameAudio.startMusic();
          fadeToScene(this, 'GameScene', { level: resumeLevel });
        });
      }

      this.events.once('shutdown', () => {
        if (this._pwaCb) {
          PWAManager.unsubscribe(this._pwaCb);
          this._pwaCb = null;
        }
        destroyInstallUI();
        if (this._iosModal) {
          this._iosModal.destroy();
          this._iosModal = null;
        }
      });
    }

    showIOSInstallModal() {
      if (PWAManager.isNativeApp() || PWAManager.isStandaloneMode() || PWAManager.isInstalled) return;
      if (this._iosModal && this._iosModal.scene) {
        this._iosModal.destroy();
      }
      const modal = this.add.container(0, 0).setDepth(40);
      this._iosModal = modal;
      const dismissModal = () => {
        if (this._iosModal) {
          this._iosModal.destroy();
          this._iosModal = null;
        }
      };

      const dim = this.add.rectangle(450, 320, 900, 640, 0x000000, 0.74).setInteractive();
      dim.on('pointerup', dismissModal);
      const panelHit = this.add.rectangle(450, 320, 470, 316, 0x000000, 0).setInteractive();
      const panel = this.add.graphics();
      panel.fillStyle(0x0b1730, 0.98);
      panel.fillRoundedRect(215, 162, 470, 316, 22);
      panel.lineStyle(3, 0x38bdf8, 0.92);
      panel.strokeRoundedRect(215, 162, 470, 316, 22);

      const heading = this.add.text(450, 204, 'Add SLINGSHOT to Home Screen', {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '23px',
        color: '#ffffff',
        fontStyle: 'bold'
      }).setOrigin(0.5);

      const safariNote = PWAManager.isIOSSafariBrowser()
        ? '1. Tap the Share button in Safari\'s toolbar.\n2. Scroll down and tap "Add to Home Screen".\n3. Tap "Add" to launch full-screen & play offline!'
        : '1. Open this game in Safari on your iPhone/iPad.\n2. Tap Safari\'s Share button.\n3. Tap "Add to Home Screen" -> "Add"!';

      const body = this.add.text(450, 298, safariNote, {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '15.5px',
        color: '#cbd5e1',
        align: 'center',
        lineSpacing: 10
      }).setOrigin(0.5);

      const closeBtn = createArcadeButton(this, 450, 422, 'Got It', dismissModal, {
        width: 156, height: 44, hitPad: 8, theme: 'sky'
      });
      modal.add([dim, panelHit, panel, heading, body, closeBtn]);
    }

    update(time, delta) {
      const dt = Math.min(delta, 50) / 1000;
      this.titleTime += dt;
      if (!this.titleDecor) return;
      this.titleDecor.clear();

      // Drifting clouds
      this.titleDecor.fillStyle(0xffffff, 0.22);
      this.titleClouds.forEach((cloud) => {
        cloud.x += cloud.speed * dt;
        if (cloud.x > 1020) cloud.x = -140;
        this.titleDecor.fillEllipse(cloud.x, cloud.y, cloud.w, cloud.h);
        this.titleDecor.fillEllipse(cloud.x + cloud.w * 0.28, cloud.y - 8, cloud.w * 0.65, cloud.h * 0.8);
      });

      // Flying birds
      this.titleDecor.lineStyle(2.5, 0xe2e8f0, 0.75);
      this.titleBirds.forEach((bird, idx) => {
        bird.x += bird.speed * dt;
        if (bird.x > 950) bird.x = -50;
        const flap = Math.sin(this.titleTime * 7 + idx * 1.9) * 4;
        this.titleDecor.beginPath();
        this.titleDecor.moveTo(bird.x - 11, bird.y + flap);
        this.titleDecor.lineTo(bird.x, bird.y);
        this.titleDecor.lineTo(bird.x + 11, bird.y + flap);
        this.titleDecor.strokePath();
      });
    }
  }

  /* ------------------------------------------------------------------
   * 3. LevelSelectScene — 20 Levels with Stars & Best Scores
   * ------------------------------------------------------------------ */
  class LevelSelectScene extends Phaser.Scene {
    constructor() {
      super('LevelSelectScene');
    }

    create() {
      this._transitioning = false;
      this.cameras.main.setBackgroundColor('#0d1b33');
      this.cameras.main.fadeIn(200, 10, 18, 36);

      if (this.textures.exists('mountain')) {
        const bg = this.add.image(450, 320, 'mountain').setAlpha(0.24);
        bg.setScale(Math.max(900 / bg.width, 640 / bg.height));
      }

      const data = Progress.load();
      const summary = Progress.getSummary();

      // Header bar
      createArcadeButton(this, 88, 44, '< Menu', () => fadeToScene(this, 'TitleScene'), {
        width: 124, height: 44, fontSize: '16px', theme: 'navy'
      });

      this.add.text(450, 34, 'SELECT LEVEL', {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '34px',
        color: '#ffffff',
        fontStyle: 'bold',
        stroke: '#091428',
        strokeThickness: 6
      }).setOrigin(0.5);

      this.add.text(450, 68, 'Stars: ' + summary.totalStars + ' / ' + summary.maxStars + '   ·   Total Score: ' + summary.totalScore, {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '15px',
        color: '#ffd166',
        fontStyle: 'bold'
      }).setOrigin(0.5);

      createArcadeButton(this, 812, 44, 'Progress', () => fadeToScene(this, 'ProgressScene'), {
        width: 124, height: 44, fontSize: '15px', theme: 'amber'
      });

      const cols = 5;
      const startX = 138;
      const startY = 148;
      const stepX = 156;
      const stepY = 114;

      for (let i = 1; i <= 20; i += 1) {
        const row = Math.floor((i - 1) / cols);
        const col = (i - 1) % cols;
        const x = startX + col * stepX;
        const y = startY + row * stepY;

        const unlocked = i <= data.unlocked;
        const completed = !!data.completed[i];
        const stars = Number(data.stars[i] || 0);
        const best = Number(data.scores[i] || 0);

        const tile = this.add.container(x, y);
        const tileVisual = this.add.container(0, 0);
        const g = this.add.graphics();
        const fill = completed ? 0x166534 : (unlocked ? 0x1e3a8a : 0x1e293b);
        const border = completed ? 0x4ade80 : (unlocked ? 0x60a5fa : 0x475569);

        g.fillStyle(0x050b16, 0.45);
        g.fillRoundedRect(-64, -42, 128, 88, 14);
        g.fillStyle(fill, 0.96);
        g.fillRoundedRect(-64, -46, 128, 88, 14);
        g.lineStyle(2.5, border, 0.95);
        g.strokeRoundedRect(-64, -46, 128, 88, 14);
        tileVisual.add(g);

        const numText = this.add.text(0, -20, String(i), {
          fontFamily: 'Segoe UI, Arial, sans-serif',
          fontSize: '26px',
          color: unlocked ? '#ffffff' : '#64748b',
          fontStyle: 'bold'
        }).setOrigin(0.5);
        tileVisual.add(numText);

        if (unlocked) {
          // 3 star slots
          for (let s = 0; s < 3; s += 1) {
            const sx = -24 + s * 24;
            const sy = 10;
            const starKey = s < stars ? 'fx-star-on' : 'fx-star-off';
            if (this.textures.exists(starKey)) {
              tileVisual.add(this.add.image(sx, sy, starKey).setDisplaySize(20, 20));
            }
          }
          const scoreLabel = best > 0 ? String(best) : getLevelName(i).split(' ')[0];
          tileVisual.add(this.add.text(0, 30, scoreLabel, {
            fontFamily: 'Segoe UI, Arial, sans-serif',
            fontSize: '12px',
            color: best > 0 ? '#fde68a' : '#bfdbfe',
            fontStyle: 'bold'
          }).setOrigin(0.5));

          tile.add(tileVisual);
          tile.setSize(136, 96);
          tile.setInteractive({ useHandCursor: true });

          let tileDown = false;
          let tilePointerId = null;

          tile.on('pointerover', (pointer) => {
            if ((pointer && pointer.pointerType === 'touch') || tileDown || this._transitioning) return;
            this.tweens.killTweensOf(tileVisual);
            this.tweens.add({ targets: tileVisual, scale: 1.05, duration: 90 });
          });
          tile.on('pointerout', (pointer) => {
            if ((pointer && pointer.pointerType === 'touch') || tileDown) return;
            this.tweens.killTweensOf(tileVisual);
            this.tweens.add({ targets: tileVisual, scale: 1, duration: 90 });
          });
          tile.on('pointerdown', (pointer) => {
            if (this._transitioning || tileDown) return;
            tileDown = true;
            tilePointerId = pointer && pointer.id !== undefined ? pointer.id : null;
            this.tweens.killTweensOf(tileVisual);
            tileVisual.setScale(0.96);
            GameAudio.ensure(true);
            GameAudio.playButtonClick();
          });
          tile.on('pointerup', (pointer) => {
            if (!tileDown) return;
            if (tilePointerId !== null && pointer && pointer.id !== undefined && pointer.id !== tilePointerId) return;
            tileDown = false;
            tilePointerId = null;
            this.tweens.killTweensOf(tileVisual);
            tileVisual.setScale(1);
            if (this._transitioning) return;
            GameAudio.startMusic();
            fadeToScene(this, 'GameScene', { level: i });
          });

          const onGlobalTileUp = (pointer) => {
            if (!tileDown) return;
            if (tilePointerId !== null && pointer && pointer.id !== undefined && pointer.id !== tilePointerId) return;
            tileDown = false;
            tilePointerId = null;
            this.tweens.killTweensOf(tileVisual);
            if (tileVisual.scene) {
              this.tweens.add({ targets: tileVisual, scale: 1, duration: 90 });
            }
          };
          const onGlobalTileCancel = () => {
            if (!tileDown) return;
            tileDown = false;
            tilePointerId = null;
            this.tweens.killTweensOf(tileVisual);
            if (tileVisual.scene) tileVisual.setScale(1);
          };
          this.input.on('pointerup', onGlobalTileUp);
          this.input.on('pointercancel', onGlobalTileCancel);
          this.input.on('gameout', onGlobalTileCancel);
          tile.once('destroy', () => {
            this.tweens.killTweensOf(tileVisual);
            if (this.input) {
              this.input.off('pointerup', onGlobalTileUp);
              this.input.off('pointercancel', onGlobalTileCancel);
              this.input.off('gameout', onGlobalTileCancel);
            }
          });
        } else {
          tileVisual.add(this.add.text(0, 14, 'LOCKED', {
            fontFamily: 'Segoe UI, Arial, sans-serif',
            fontSize: '12px',
            color: '#94a3b8',
            fontStyle: 'bold'
          }).setOrigin(0.5));
          tile.add(tileVisual);
        }
      }
    }
  }

  /* ------------------------------------------------------------------
   * 4. SettingsScene — Audio, Gameplay & Data Controls
   * ------------------------------------------------------------------ */
  class SettingsScene extends Phaser.Scene {
    constructor() {
      super('SettingsScene');
    }

    init(data) {
      this.returnTo = (data && data.returnTo) || 'TitleScene';
      this.isOverlay = !!(data && data.overlay);
    }

    create() {
      this._transitioning = false;
      const cfg = Settings.load();

      if (this.isOverlay) {
        this.scene.bringToTop();
        const vw = this.scale.width || 900;
        const vh = this.scale.height || 640;
        this.add.rectangle(vw / 2, vh / 2, vw, vh, 0x040914, 0.82).setInteractive();
      } else {
        this.cameras.main.setBackgroundColor('#0d1b33');
        this.cameras.main.fadeIn(180, 10, 18, 36);
      }

      const cx = (this.scale.width || 900) / 2;
      const cy = (this.scale.height || 640) / 2;

      const panel = this.add.graphics();
      panel.fillStyle(0x0f203c, 0.98);
      panel.fillRoundedRect(cx - 290, cy - 270, 580, 540, 22);
      panel.lineStyle(3, 0x60a5fa, 0.85);
      panel.strokeRoundedRect(cx - 290, cy - 270, 580, 540, 22);

      this.add.text(cx, cy - 232, 'SETTINGS', {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '30px',
        color: '#ffffff',
        fontStyle: 'bold'
      }).setOrigin(0.5);

      this._closingOverlay = false;
      const closeAction = () => {
        if (this._closingOverlay || this._transitioning) return;
        this._closingOverlay = true;
        if (this.isOverlay) {
          this.scene.stop();
          this.scene.resume(this.returnTo);
        } else {
          fadeToScene(this, this.returnTo);
        }
      };

      createArcadeButton(this, cx + 224, cy - 232, 'Done', closeAction, {
        width: 92, height: 40, hitPad: 8, fontSize: '15px', theme: 'emerald'
      });

      const w = 510;
      createToggleRow(this, cx, cy - 172, w, 'Sound Effects', cfg.soundEnabled, (val) => {
        GameAudio.setSoundEnabled(val);
      });

      createSliderRow(this, cx, cy - 114, w, 'SFX Volume', cfg.sfxVolume, (val) => {
        GameAudio.setSfxVolume(val);
      });

      createToggleRow(this, cx, cy - 56, w, 'Background Music', cfg.musicEnabled, (val) => {
        GameAudio.setMusicEnabled(val);
      });

      createSliderRow(this, cx, cy + 2, w, 'Music Volume', cfg.musicVolume, (val) => {
        GameAudio.setMusicVolume(val);
      });

      createToggleRow(this, cx, cy + 60, w, 'Trajectory Aim Guide', cfg.trajectoryEnabled, (val) => {
        Settings.set('trajectoryEnabled', val);
      });

      createToggleRow(this, cx, cy + 116, w, 'Vibration & Haptics', cfg.vibrationEnabled, (val) => {
        Settings.set('vibrationEnabled', val);
      });

      createToggleRow(this, cx, cy + 172, w, 'Impact Screen Shake', cfg.screenShakeEnabled, (val) => {
        Settings.set('screenShakeEnabled', val);
      });

      // Reset progress with safe inline confirmation
      let confirmReset = false;
      const resetBtn = createArcadeButton(this, cx, cy + 230, 'Reset Saved Progress', () => {
        if (!confirmReset) {
          confirmReset = true;
          resetBtn.setButtonText('Tap Again to Confirm Reset');
          this.time.delayedCall(3500, () => {
            if (resetBtn && resetBtn.scene) {
              confirmReset = false;
              resetBtn.setButtonText('Reset Saved Progress');
            }
          });
        } else {
          Progress.resetAll();
          confirmReset = false;
          resetBtn.setButtonText('Progress Cleared!');
        }
      }, { width: 290, height: 42, fontSize: '15px', theme: 'coral' });
    }
  }

  /* ------------------------------------------------------------------
   * 5. HowToPlayScene — Clear Instructions & Shortcuts
   * ------------------------------------------------------------------ */
  class HowToPlayScene extends Phaser.Scene {
    constructor() {
      super('HowToPlayScene');
    }

    init(data) {
      this.returnTo = (data && data.returnTo) || 'TitleScene';
      this.isOverlay = !!(data && data.overlay);
    }

    create() {
      this._transitioning = false;
      const cx = (this.scale.width || 900) / 2;
      const cy = (this.scale.height || 640) / 2;

      if (this.isOverlay) {
        this.scene.bringToTop();
        const vw = this.scale.width || 900;
        const vh = this.scale.height || 640;
        this.add.rectangle(vw / 2, vh / 2, vw, vh, 0x040914, 0.84).setInteractive();
      } else {
        this.cameras.main.setBackgroundColor('#0d1b33');
        this.cameras.main.fadeIn(180, 10, 18, 36);
      }

      const panel = this.add.graphics();
      panel.fillStyle(0x0f203c, 0.98);
      panel.fillRoundedRect(cx - 340, cy - 260, 680, 520, 22);
      panel.lineStyle(3, 0x38bdf8, 0.85);
      panel.strokeRoundedRect(cx - 340, cy - 260, 680, 520, 22);

      this.add.text(cx, cy - 220, 'HOW TO PLAY', {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '32px',
        color: '#ffffff',
        fontStyle: 'bold'
      }).setOrigin(0.5);

      const cards = [
        {
          title: '1. Pull & Aim',
          body: 'Drag Kaif back from the slingshot.\nFollow the dotted arc, then release to launch.\nPull near the center to cancel a shot.',
          x: cx - 210,
          key: 'kaif',
          accent: 0x38bdf8
        },
        {
          title: '2. Smash & Topple',
          body: 'Hit wood planks and stone blocks.\nKnock every friend target off their\nperch to clear the fortress!',
          x: cx,
          key: 'ik',
          accent: 0xf59e0b
        },
        {
          title: '3. Earn 3 Stars',
          body: 'Each unused shot grants +100 bonus\npoints at victory. Save shots to unlock\n3-star mastery across all 20 levels!',
          x: cx + 210,
          key: 'biku',
          accent: 0x10b981
        }
      ];

      cards.forEach((item) => {
        const g = this.add.graphics();
        g.fillStyle(0x162b4d, 0.92);
        g.fillRoundedRect(item.x - 96, cy - 165, 192, 275, 16);
        g.lineStyle(2, item.accent, 0.8);
        g.strokeRoundedRect(item.x - 96, cy - 165, 192, 275, 16);

        const faceKey = makeCircularFaceTexture(this, item.key, 64, 2);
        if (faceKey) {
          this.add.image(item.x, cy - 110, faceKey).setDisplaySize(64, 64);
        }
        this.add.text(item.x, cy - 54, item.title, {
          fontFamily: 'Segoe UI, Arial, sans-serif',
          fontSize: '18px',
          color: '#ffd166',
          fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(item.x, cy + 22, item.body, {
          fontFamily: 'Segoe UI, Arial, sans-serif',
          fontSize: '13.5px',
          color: '#e2e8f0',
          align: 'center',
          lineSpacing: 5,
          wordWrap: { width: 172 }
        }).setOrigin(0.5);
      });

      this.add.text(cx, cy + 148, 'Controls: Touch / Mouse Drag to Shoot  ·  R: Restart  ·  P / Esc: Pause  ·  M: Mute', {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '14px',
        color: '#93c5fd',
        fontStyle: 'bold'
      }).setOrigin(0.5);

      this._closingOverlay = false;
      const closeBtn = createArcadeButton(this, cx, cy + 206, this.isOverlay ? 'Back to Game' : 'Back to Menu', () => {
        if (this._closingOverlay || this._transitioning) return;
        this._closingOverlay = true;
        if (this.isOverlay) {
          this.scene.stop();
          this.scene.resume(this.returnTo);
        } else {
          fadeToScene(this, this.returnTo);
        }
      }, { width: 200, height: 48, hitPad: 8, theme: 'emerald' });
      closeBtn.setDepth(5);
    }
  }

  /* ------------------------------------------------------------------
   * 6. ProgressScene — Career Stats & Chapter Mastery
   * ------------------------------------------------------------------ */
  class ProgressScene extends Phaser.Scene {
    constructor() {
      super('ProgressScene');
    }

    create() {
      this._transitioning = false;
      this.cameras.main.setBackgroundColor('#0d1b33');
      this.cameras.main.fadeIn(180, 10, 18, 36);

      createArcadeButton(this, 88, 44, '< Menu', () => fadeToScene(this, 'TitleScene'), {
        width: 124, height: 44, fontSize: '16px', theme: 'navy'
      });

      this.add.text(450, 44, 'CAREER PROGRESS', {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '34px',
        color: '#ffffff',
        fontStyle: 'bold'
      }).setOrigin(0.5);

      createArcadeButton(this, 804, 44, 'Play Now', () => {
        const s = Progress.getSummary();
        GameAudio.ensure(true);
        GameAudio.startMusic();
        fadeToScene(this, 'GameScene', { level: s.unlocked });
      }, { width: 136, height: 44, fontSize: '15px', theme: 'emerald' });

      const summary = Progress.getSummary();
      const raw = Progress.load();

      const stats = [
        { label: 'Levels Cleared', value: summary.completedCount + ' / ' + summary.totalLevels, color: '#38bdf8' },
        { label: 'Total Stars', value: summary.totalStars + ' / ' + summary.maxStars, color: '#ffd166' },
        { label: 'Total Score', value: String(summary.totalScore), color: '#4ade80' },
        { label: 'Best Level Score', value: String(summary.bestSingleScore), color: '#f472b6' }
      ];

      stats.forEach((st, idx) => {
        const sx = 144 + idx * 204;
        const sy = 152;
        const g = this.add.graphics();
        g.fillStyle(0x162b4d, 0.94);
        g.fillRoundedRect(sx - 90, sy - 50, 180, 100, 16);
        g.lineStyle(2, 0x3b82f6, 0.6);
        g.strokeRoundedRect(sx - 90, sy - 50, 180, 100, 16);

        this.add.text(sx, sy - 14, st.value, {
          fontFamily: 'Segoe UI, Arial, sans-serif',
          fontSize: '26px',
          color: st.color,
          fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(sx, sy + 24, st.label, {
          fontFamily: 'Segoe UI, Arial, sans-serif',
          fontSize: '14px',
          color: '#cbd5e1',
          fontStyle: 'bold'
        }).setOrigin(0.5);
      });

      // Chapter breakdown (5 chapters x 4 levels)
      const panel = this.add.graphics();
      panel.fillStyle(0x10233f, 0.96);
      panel.fillRoundedRect(60, 224, 780, 360, 18);
      panel.lineStyle(2, 0x334155, 0.9);
      panel.strokeRoundedRect(60, 224, 780, 360, 18);

      this.add.text(90, 248, 'Chapter Mastery', {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '20px',
        color: '#ffffff',
        fontStyle: 'bold'
      });

      LEVEL_THEMES.forEach((theme, chIdx) => {
        const y = 296 + chIdx * 54;
        const startLvl = chIdx * 4 + 1;
        let chStars = 0;
        let chCleared = 0;
        for (let l = startLvl; l < startLvl + 4; l += 1) {
          if (raw.completed[l]) chCleared += 1;
          chStars += Number(raw.stars[l] || 0);
        }

        this.add.text(90, y, 'Levels ' + startLvl + '–' + (startLvl + 3) + '  ·  ' + theme.name, {
          fontFamily: 'Segoe UI, Arial, sans-serif',
          fontSize: '15px',
          color: '#e2e8f0',
          fontStyle: 'bold'
        }).setOrigin(0, 0.5);

        // Progress bar
        const barX = 470;
        const barW = 220;
        const g = this.add.graphics();
        g.fillStyle(0x091428, 1);
        g.fillRoundedRect(barX, y - 9, barW, 18, 9);
        const fillW = Math.max(0, (chCleared / 4) * barW);
        if (fillW > 0) {
          g.fillStyle(0x22c55e, 1);
          g.fillRoundedRect(barX, y - 9, Math.max(14, fillW), 18, 9);
        }

        this.add.text(720, y, chCleared + '/4  ·  ' + chStars + '/12 ★', {
          fontFamily: 'Segoe UI, Arial, sans-serif',
          fontSize: '14px',
          color: '#ffd166',
          fontStyle: 'bold'
        }).setOrigin(0, 0.5);
      });
    }
  }

  /* ------------------------------------------------------------------
   * 7. GameScene — Core Physics, Slingshot, Animations, HUD & Outcomes
   * ------------------------------------------------------------------ */
  function computeGameplayView(viewportWidth, viewportHeight) {
    const baseW = 1040; // covers x=-60 to x=980 cleanly (fits all 20 levels up to x=925)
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

    applyGameplayView() {
      const size = computeGameplayView(window.innerWidth, window.innerHeight);
      if (this.scale.width !== size.width || this.scale.height !== size.height) {
        this.scale.setGameSize(size.width, size.height);
      }
      this.viewW = size.width;
      this.viewH = size.height;
      this.baseCenterX = 480;
      this.baseCenterY = 320;
      const cam = this.cameras.main;
      cam.setSize(size.width, size.height);
      if (!this.cameraTargetX) this.cameraTargetX = this.baseCenterX;
      cam.centerOn(this.cameraTargetX, this.baseCenterY);
    }

    fitBackground() {
      const bg = this.bgImage;
      if (!bg || !bg.width || !bg.height) return;
      const scaleY = 640 / bg.height;
      const scaleX = Math.max(scaleY, (this.viewW + 160) / bg.width);
      bg.setScale(scaleX, scaleY);
      bg.setPosition(this.baseCenterX, 320);

      const tall = this.viewH > 640;
      (this.bgExtras || []).forEach((extra, index) => {
        extra.setVisible(tall);
        extra.setScale(scaleX, scaleY);
        extra.setPosition(this.baseCenterX, 320 + (index === 0 ? -640 : 640));
      });

      if (this.skyOverlay) {
        this.skyOverlay.setPosition(this.baseCenterX, 320);
        this.skyOverlay.setSize(this.viewW + 400, this.viewH + 200);
      }
      if (this.groundStrip) {
        this.groundStrip.setPosition(this.baseCenterX, this.groundTop + 80);
        this.groundStrip.setSize(this.viewW + 500, 160);
      }
      if (this.groundLine) {
        this.groundLine.setPosition(this.baseCenterX, this.groundTop);
        this.groundLine.setSize(this.viewW + 500, 6);
      }
    }

    layoutHUD() {
      const vw = this.viewW || 1040;
      const vh = this.viewH || 640;
      if (this.hudPanel) {
        this.hudPanel.setPosition(14, 12);
      }
      if (this.soundToggle) {
        this.soundToggle.setPosition(vw - 236, 34);
      }
      if (this.restartBtn) {
        this.restartBtn.setPosition(vw - 140, 34);
      }
      if (this.pauseBtn) {
        this.pauseBtn.setPosition(vw - 52, 34);
      }
      if (this.hintBar) {
        this.hintBar.setPosition(vw / 2, vh - 22);
      }
    }

    releaseGameplayView() {
      clearTimeout(this.viewResizeTimer);
      if (this.onViewResize) {
        window.removeEventListener('resize', this.onViewResize);
        window.removeEventListener('orientationchange', this.onViewResize);
        this.onViewResize = null;
      }
      if (this.pauseOverlay) {
        this.pauseOverlay.destroy();
        this.pauseOverlay = null;
      }
      if (this.outcomeOverlay) {
        this.outcomeOverlay.destroy();
        this.outcomeOverlay = null;
      }
      if (this.confettiLayer) {
        this.confettiLayer.destroy();
        this.confettiLayer = null;
      }
      if (this.scale.width !== 900 || this.scale.height !== 640) {
        this.scale.setGameSize(900, 640);
      }
    }

    create(data) {
      this._transitioning = false;
      const ready = document.getElementById('ready-message');
      if (ready) ready.classList.add('hidden');

      this.level = Math.min(20, Math.max(1, (data && data.level) ? Number(data.level) : 1));
      this.levelData = LEVELS[this.level - 1];
      this.theme = getThemeForLevel(this.level);

      this.shotsLeft = this.levelData.shots;
      this.maxShots = this.levelData.shots;
      this.shotsFiredThisRound = 0;
      this.levelOver = false;
      this.isPaused = false;
      this.score = 0;
      this.blocks = [];
      this.targets = [];
      this.blockLookup = {};
      this.gravity = 950;
      this.groundTop = 560;
      this.floorTop = 536;
      this.worldMinX = -40;
      this.worldMaxX = 980;
      this.cloudDrift = 0;
      this.physicsAccum = 0;
      this.particles = [];
      this.trailDots = [];
      this.floatingTexts = [];
      this.slingSnapBounce = 0;
      this.cameraTargetX = 480;
      this.pauseOverlay = null;
      this.outcomeOverlay = null;
      this.confetti = [];

      GameAudio.resetRound();
      GameAudio.syncFromSettings();

      this.applyGameplayView();
      this.cameras.main.setBackgroundColor('#0d1b33');
      this.cameras.main.fadeIn(200, 10, 18, 36);

      this.onViewResize = () => {
        clearTimeout(this.viewResizeTimer);
        this.viewResizeTimer = setTimeout(() => {
          if (this.sys && this.sys.isActive()) {
            this.applyGameplayView();
            this.fitBackground();
            this.layoutHUD();
          }
        }, 100);
      };
      window.addEventListener('resize', this.onViewResize);
      window.addEventListener('orientationchange', this.onViewResize);
      this.events.once('shutdown', () => this.releaseGameplayView());

      this.createEnvironment();
      this.createTargets();
      this.createBlocks();
      this.createSlingshotAndPlayer();
      this.createHUD();
      this.bindKeyboardShortcuts();

      this.updateStatus();
      this.layoutHUD();
    }

    createEnvironment() {
      const bg = this.add.image(480, 320, 'mountain').setDepth(-12);
      this.bgImage = bg;
      this.bgExtras = [0, 1].map(() =>
        this.add.image(480, 320, 'mountain').setDepth(-12).setFlipY(true).setVisible(false)
      );

      // Chapter atmosphere tint
      this.skyOverlay = this.add.rectangle(480, 320, 1600, 900, this.theme.skyTint, this.theme.skyAlpha).setDepth(-10);

      // Sun or Moon + night stars
      const celestial = this.add.graphics().setDepth(-9);
      celestial.fillStyle(this.theme.sunGlow, 0.25);
      celestial.fillCircle(810, 104, 62);
      celestial.fillStyle(this.theme.sunColor, 0.95);
      celestial.fillCircle(810, 104, 34);
      if (this.theme.isNight) {
        celestial.fillStyle(0xffffff, 0.8);
        for (let i = 0; i < 28; i += 1) {
          celestial.fillCircle(-60 + (i * 47) % 1080, 24 + (i * 73) % 210, (i % 3 === 0) ? 2 : 1.2);
        }
      }

      // Ground plane & grass trim
      this.groundStrip = this.add.rectangle(480, this.groundTop + 80, 1800, 160, this.theme.groundDark).setDepth(-4);
      this.groundLine = this.add.rectangle(480, this.groundTop, 1800, 6, this.theme.groundTop).setDepth(-3);

      const grass = this.add.graphics().setDepth(-2);
      grass.lineStyle(3, this.theme.groundTop, 0.9);
      for (let gx = -20; gx <= 980; gx += 42) {
        grass.lineBetween(gx, this.groundTop + 2, gx - 5, this.groundTop - 8);
        grass.lineBetween(gx + 6, this.groundTop + 2, gx + 10, this.groundTop - 7);
      }

      // Ground contact shadow under slingshot & fortress
      const groundShadow = this.add.graphics().setDepth(-1);
      groundShadow.fillStyle(0x000000, 0.24);
      groundShadow.fillEllipse(150, 566, 150, 20);
      groundShadow.fillEllipse(610, 566, 560, 26);

      // Fortress stone pedestal line
      const floor = this.add.rectangle(600, 548, 650, 24, 0x334155).setOrigin(0.5).setDepth(0);
      floor.setStrokeStyle(3, 0x0f172a);

      // Drifting clouds graphics
      this.driftCloud = this.add.graphics().setDepth(-8);
      this.fitBackground();
    }

    createTargets() {
      (this.levelData.targets || []).forEach((friend, idx) => {
        const faceKey = makeCircularFaceTexture(this, friend.key, friend.face, 2);
        if (!faceKey) return;

        const holder = this.add.container(friend.x, friend.y).setDepth(5);
        const haloRadius = friend.face / 2 + 10;

        const halo = this.add.graphics();
        halo.fillStyle(0x091428, 0.55);
        halo.fillCircle(0, 3, haloRadius + 2);
        halo.fillStyle(friend.color, 1);
        halo.fillCircle(0, 0, haloRadius);
        halo.lineStyle(2.5, 0xffffff, 0.88);
        halo.strokeCircle(0, 0, haloRadius);

        const face = this.add.image(0, 0, faceKey).setDisplaySize(friend.face, friend.face);

        const displayLabel = friend.face < 28
          ? (friend.key === 'biku' ? 'Biku' : (friend.key === 'vikash' ? 'Vikash' : friend.name))
          : friend.name;
        const nameTag = this.add.text(0, haloRadius + 4, displayLabel, {
          fontFamily: 'Segoe UI, Arial, sans-serif',
          fontSize: friend.face < 28 ? '10px' : (friend.face < 36 ? '11px' : '13px'),
          color: '#ffffff',
          backgroundColor: 'rgba(9, 20, 40, 0.84)',
          padding: { x: friend.face < 28 ? 4 : 5, y: 1 },
          fontStyle: 'bold'
        }).setOrigin(0.5, 0);

        const reactionText = this.add.text(0, -haloRadius - 6, '', {
          fontFamily: 'Segoe UI, Arial, sans-serif',
          fontSize: '15px',
          color: '#fde047',
          fontStyle: 'bold',
          stroke: '#091428',
          strokeThickness: 3
        }).setOrigin(0.5, 1).setVisible(false);

        holder.add([halo, face, nameTag, reactionText]);

        // Subtle staggered idle bobbing animation
        const idleTween = this.tweens.add({
          targets: face,
          y: -2.5,
          scaleX: 1.03,
          scaleY: 0.97,
          duration: 1100 + (idx % 5) * 180,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });

        this.targets.push({
          key: friend.key,
          name: friend.name,
          x: friend.x,
          y: friend.y,
          homeX: friend.x,
          homeY: friend.y,
          radius: friend.face / 2 + 7,
          vx: 0,
          vy: 0,
          angle: 0,
          spin: 0,
          active: false,
          settled: true,
          hit: false,
          fallen: 0,
          fallSoundPlayed: false,
          supportIds: friend.supports || [],
          holder: holder,
          face: face,
          halo: halo,
          reactionText: reactionText,
          idleTween: idleTween
        });
      });
    }

    createBlocks() {
      (this.levelData.blocks || []).forEach((def) => {
        const isWood = def.color === 12876611 || def.color === 10053171;
        const material = isWood ? 'wood' : 'stone';
        const texKey = getBlockTextureKey(this, def.w, def.h, material, 0);

        let picture;
        if (texKey) {
          picture = this.add.image(def.x, def.y, texKey).setDepth(3);
        } else {
          picture = this.add.rectangle(def.x, def.y, def.w, def.h, def.color).setDepth(3);
          picture.setStrokeStyle(3, def.edge);
        }

        const maxHp = def.hp === undefined ? 3 : def.hp;
        const block = {
          id: def.id,
          x: def.x,
          y: def.y,
          homeX: def.x,
          homeY: def.y,
          w: def.w,
          h: def.h,
          angle: 0,
          vx: 0,
          vy: 0,
          spin: 0,
          hp: maxHp,
          maxHp: maxHp,
          material: material,
          crackLevel: 0,
          friction: def.friction === undefined ? 0.52 : def.friction,
          solid: def.solid === true,
          active: false,
          destroyed: false,
          picture: picture
        };
        this.blocks.push(block);
        this.blockLookup[block.id] = block;
      });
    }

    createSlingshotAndPlayer() {
      this.playerHome = { x: 150, y: 430 };
      this.playerRadius = 21;
      this.slingLeft = { x: 124, y: 444 };
      this.slingRight = { x: 176, y: 444 };
      this.dragRadius = 124;
      this.dragBounds = { minX: 32, maxX: 255, minY: 315, maxY: 536 };
      this.minLaunchPower = 7.4;
      this.maxLaunchPower = 15.1;
      this.maxLaunchSpeed = 1290;
      this.playerSpin = 0;
      this.playerVelocity = { x: 0, y: 0 };
      this.draggingPlayer = false;
      this.playerFlying = false;
      this.flightTimer = 0;

      // Back wooden fork (behind Kaif)
      const backFork = this.add.graphics().setDepth(2);
      backFork.lineStyle(14, 0x5c3718, 1);
      backFork.lineBetween(150, 560, 150, 505);
      backFork.lineStyle(11, 0x7c4a21, 1);
      backFork.lineBetween(150, 505, 176, 444);

      // Front wooden fork (in front of back band)
      const frontFork = this.add.graphics().setDepth(6);
      frontFork.lineStyle(11, 0x9c6230, 1);
      frontFork.lineBetween(150, 505, 124, 444);
      frontFork.fillStyle(0x4a2910, 1);
      frontFork.fillCircle(124, 444, 6);
      frontFork.fillCircle(176, 444, 6);

      this.backBand = this.add.graphics().setDepth(3);
      this.frontBand = this.add.graphics().setDepth(4);
      this.aimGuide = this.add.graphics().setDepth(9);
      this.playerRing = this.add.graphics().setDepth(6);
      this.impactLayer = this.add.graphics().setDepth(8);
      this.trailLayer = this.add.graphics().setDepth(4);

      let faceKey = makeCircularFaceTexture(this, 'kaif', this.playerRadius * 2, 2);
      if (!faceKey && !this.textures.exists('kaif-fallback')) {
        const fb = this.textures.createCanvas('kaif-fallback', 64, 64);
        const fctx = fb && fb.getContext ? fb.getContext() : null;
        if (fctx) {
          fctx.fillStyle = '#38bdf8';
          fctx.beginPath();
          fctx.arc(32, 32, 30, 0, Math.PI * 2);
          fctx.fill();
          fb.refresh();
        }
        faceKey = 'kaif-fallback';
      } else if (!faceKey) {
        faceKey = 'kaif-fallback';
      }

      this.player = this.add.image(this.playerHome.x, this.playerHome.y, faceKey)
        .setDisplaySize(this.playerRadius * 2, this.playerRadius * 2)
        .setDepth(5);

      // Generous mobile-friendly hit area around Kaif
      const hitPad = this.playerRadius * 2.6;
      this.player.setInteractive(
        new Phaser.Geom.Circle(this.player.width / 2, this.player.height / 2, this.player.width * 1.45),
        Phaser.Geom.Circle.Contains
      );
      this.input.setDraggable(this.player);

      this.playerLabel = this.add.text(this.playerHome.x, this.playerHome.y + 38, 'Kaif', {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '14px',
        color: '#ffffff',
        backgroundColor: 'rgba(9, 20, 40, 0.85)',
        padding: { x: 6, y: 2 },
        fontStyle: 'bold'
      }).setOrigin(0.5, 0).setDepth(6);

      // Idle breathing on sling
      this.playerIdleTween = this.tweens.add({
        targets: this.player,
        scaleX: this.player.scaleX * 1.04,
        scaleY: this.player.scaleY * 0.96,
        duration: 950,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });

      const beginPull = () => {
        if (this.isPaused || this.levelOver || !this.canShoot() || this.playerFlying) return;
        GameAudio.ensure(true);
        GameAudio.startMusic();
        this.draggingPlayer = true;
        if (this.playerIdleTween) this.playerIdleTween.pause();
        this.player.setDisplaySize(this.playerRadius * 2, this.playerRadius * 2);
        this.playerVelocity = { x: 0, y: 0 };
        this.updateSlingVisuals();
      };

      const movePull = (worldX, worldY) => {
        if (!this.draggingPlayer || this.isPaused || this.levelOver || !this.canShoot() || this.playerFlying) return;
        let offsetX = worldX - this.playerHome.x;
        let offsetY = worldY - this.playerHome.y;
        const pulled = Math.hypot(offsetX, offsetY);
        if (pulled > this.dragRadius) {
          offsetX = (offsetX / pulled) * this.dragRadius;
          offsetY = (offsetY / pulled) * this.dragRadius;
        }
        const nx = Phaser.Math.Clamp(this.playerHome.x + offsetX, this.dragBounds.minX, this.dragBounds.maxX);
        const ny = Phaser.Math.Clamp(this.playerHome.y + offsetY, this.dragBounds.minY, this.dragBounds.maxY);
        this.player.setPosition(nx, ny);

        const actualPull = Math.hypot(this.playerHome.x - nx, this.playerHome.y - ny);
        if (actualPull > 16) {
          GameAudio.playSlingStretch(actualPull / this.dragRadius);
        }
        this.updateSlingVisuals();
      };

      const endPull = () => {
        if (!this.draggingPlayer) return;
        this.draggingPlayer = false;
        if (this.isPaused || this.levelOver || !this.canShoot()) {
          this.resetKaif();
          return;
        }
        const pulled = Math.hypot(this.playerHome.x - this.player.x, this.playerHome.y - this.player.y);
        if (pulled < 14) {
          this.resetKaif();
        } else {
          this.launchPlayer(pulled / this.dragRadius);
        }
      };

      this.input.on('dragstart', (pointer, obj) => {
        if (obj === this.player) beginPull();
      });
      this.input.on('drag', (pointer, obj, dragX, dragY) => {
        if (obj === this.player) movePull(dragX, dragY);
      });
      this.input.on('dragend', (pointer, obj) => {
        if (obj === this.player) endPull();
      });

      // Fallback generous grab near slingshot pad (for quick touch grabs)
      this.input.on('pointerdown', (pointer, currentlyOver) => {
        if (currentlyOver && currentlyOver.length > 0) return;
        if (this.isPaused || this.levelOver || !this.canShoot() || this.playerFlying || this.draggingPlayer) return;
        const dist = Math.hypot(pointer.worldX - this.player.x, pointer.worldY - this.player.y);
        if (dist <= hitPad + 18) {
          beginPull();
          movePull(pointer.worldX, pointer.worldY);
        }
      });
      this.input.on('pointermove', (pointer) => {
        if (this.draggingPlayer && pointer.isDown) {
          movePull(pointer.worldX, pointer.worldY);
        }
      });
      this.input.on('pointerup', () => {
        if (this.draggingPlayer) endPull();
      });

      this.updateSlingVisuals();
    }

    launchPlayer(powerRatio) {
      this.playerVelocity = this.kaifLaunchVelocity();
      this.playerFlying = true;
      this.flightTimer = 0;
      this.playerSpin = Phaser.Math.Clamp(this.playerVelocity.x * 0.008, -8, 8);
      this.shotsLeft -= 1;
      this.shotsFiredThisRound += 1;
      this.slingSnapBounce = 1.0;
      this.trailDots = [];
      if (this.playerLabel) this.playerLabel.setVisible(false);
      if (this.hintBar && this.hintBar.visible) {
        this.tweens.add({ targets: this.hintBar, alpha: 0, duration: 400, onComplete: () => this.hintBar.setVisible(false) });
      }
      Progress.recordStats(0, 1);
      GameAudio.playLaunch(powerRatio);
      vibrate(25);
      this.updateStatus();
      this.updateSlingVisuals();
    }

    createHUD() {
      // Fixed-to-screen HUD container using scrollFactor(0)
      this.hudPanel = this.add.container(14, 12).setDepth(20).setScrollFactor(0);
      const bg = this.add.graphics();
      bg.fillStyle(0x091428, 0.84);
      bg.fillRoundedRect(0, 0, 392, 68, 14);
      bg.lineStyle(2, 0x38bdf8, 0.55);
      bg.strokeRoundedRect(0, 0, 392, 68, 14);

      this.hudLevelText = this.add.text(14, 10, 'LVL ' + this.level + '/20 · ' + getLevelName(this.level), {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '15px',
        color: '#ffffff',
        fontStyle: 'bold'
      });

      this.scoreText = this.add.text(14, 36, 'Score: 0', {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '16px',
        color: '#ffd166',
        fontStyle: 'bold'
      });

      this.targetsText = this.add.text(146, 36, 'Targets: 0/0', {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '15px',
        color: '#86efac',
        fontStyle: 'bold'
      });

      this.shotsText = this.add.text(286, 36, 'Shots: ' + this.shotsLeft, {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '15px',
        color: '#7dd3fc',
        fontStyle: 'bold'
      });

      this.hudPanel.add([bg, this.hudLevelText, this.scoreText, this.targetsText, this.shotsText]);

      this.soundToggle = createArcadeButton(this, 800, 34, GameAudio.enabled ? 'SFX ON' : 'SFX OFF', () => {
        GameAudio.ensure(true);
        GameAudio.setSoundEnabled(!GameAudio.enabled);
        this.soundToggle.setButtonText(GameAudio.enabled ? 'SFX ON' : 'SFX OFF');
      }, { width: 90, height: 42, hitPad: 4, fontSize: '13px', theme: 'navy' }).setDepth(20).setScrollFactor(0);

      this.restartBtn = createArcadeButton(this, 888, 34, 'Restart', () => {
        this.restartLevel();
      }, { width: 82, height: 42, hitPad: 4, fontSize: '13px', theme: 'amber' }).setDepth(20).setScrollFactor(0);

      this.pauseBtn = createArcadeButton(this, 962, 34, 'Pause', () => {
        this.togglePause();
      }, { width: 72, height: 42, hitPad: 4, fontSize: '13px', theme: 'sky' }).setDepth(20).setScrollFactor(0);

      this.hintBar = this.add.text(520, 618, 'Drag Kaif back and release to shoot  ·  R: Restart  ·  P: Pause', {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '13px',
        color: '#e2e8f0',
        backgroundColor: 'rgba(9, 20, 40, 0.72)',
        padding: { x: 12, y: 4 },
        fontStyle: 'bold'
      }).setOrigin(0.5).setDepth(20).setScrollFactor(0);
    }

    bindKeyboardShortcuts() {
      if (!this.input.keyboard) return;
      this.input.keyboard.on('keydown-R', () => {
        if (!this.outcomeOverlay) this.restartLevel();
      });
      this.input.keyboard.on('keydown-P', () => {
        if (!this.levelOver) this.togglePause();
      });
      this.input.keyboard.on('keydown-ESC', () => {
        if (this.draggingPlayer) {
          this.draggingPlayer = false;
          this.resetKaif();
        } else if (!this.levelOver) {
          this.togglePause();
        }
      });
      this.input.keyboard.on('keydown-M', () => {
        GameAudio.ensure(true);
        GameAudio.setSoundEnabled(!GameAudio.enabled);
        if (this.soundToggle) this.soundToggle.setButtonText(GameAudio.enabled ? 'SFX ON' : 'SFX OFF');
      });
      this.input.keyboard.on('keydown-SPACE', () => {
        if (!this.isPaused && !this.playerFlying && !this.levelOver && this.canShoot()) {
          this.resetKaif();
        }
      });
    }

    togglePause() {
      if (this.levelOver) return;
      if (this.isPaused) {
        this.closePauseMenu();
      } else {
        this.openPauseMenu();
      }
    }

    openPauseMenu() {
      if (this.isPaused || this.levelOver || this._transitioning) return;
      if (this.pauseOverlay) {
        this.pauseOverlay.destroy();
        this.pauseOverlay = null;
      }
      this.isPaused = true;
      this.draggingPlayer = false;
      this.aimGuide.clear();

      const vw = this.viewW || 1040;
      const vh = this.viewH || 640;
      const cx = vw / 2;
      const cy = vh / 2;

      const c = this.add.container(0, 0).setDepth(35).setScrollFactor(0);
      const dim = this.add.rectangle(cx, cy, vw, vh, 0x040914, 0.78).setInteractive();
      const card = this.add.graphics();
      card.fillStyle(0x0f203c, 0.98);
      card.fillRoundedRect(cx - 210, cy - 235, 420, 470, 22);
      card.lineStyle(3, 0x38bdf8, 0.9);
      card.strokeRoundedRect(cx - 210, cy - 235, 420, 470, 22);

      const title = this.add.text(cx, cy - 196, 'GAME PAUSED', {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '28px',
        color: '#ffffff',
        fontStyle: 'bold'
      }).setOrigin(0.5);

      const sub = this.add.text(cx, cy - 162, 'Level ' + this.level + ' · ' + getLevelName(this.level), {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '14px',
        color: '#93c5fd',
        fontStyle: 'bold'
      }).setOrigin(0.5);

      const resumeBtn = createArcadeButton(this, cx, cy - 104, 'Resume Game', () => this.closePauseMenu(), {
        width: 280, height: 48, theme: 'emerald'
      });

      const restartBtn = createArcadeButton(this, cx, cy - 44, 'Restart Level', () => {
        this.closePauseMenu();
        this.restartLevel();
      }, { width: 280, height: 46, theme: 'amber' });

      const trajLabel = () => 'Aim Guide: ' + (Settings.get('trajectoryEnabled') ? 'ON' : 'OFF');
      const trajBtn = createArcadeButton(this, cx, cy + 16, trajLabel(), () => {
        const next = !Settings.get('trajectoryEnabled');
        Settings.set('trajectoryEnabled', next);
        trajBtn.setButtonText(trajLabel());
      }, { width: 280, height: 44, fontSize: '16px', theme: 'navy' });

      const settingsBtn = createArcadeButton(this, cx - 72, cy + 76, 'Settings', () => {
        if (this._transitioning || this.scene.isActive('SettingsScene')) return;
        this.scene.pause();
        this.scene.launch('SettingsScene', { returnTo: 'GameScene', overlay: true });
        this.scene.bringToTop('SettingsScene');
      }, { width: 132, height: 44, fontSize: '15px', theme: 'navy' });

      const helpBtn = createArcadeButton(this, cx + 72, cy + 76, 'How to Play', () => {
        if (this._transitioning || this.scene.isActive('HowToPlayScene')) return;
        this.scene.pause();
        this.scene.launch('HowToPlayScene', { returnTo: 'GameScene', overlay: true });
        this.scene.bringToTop('HowToPlayScene');
      }, { width: 132, height: 44, fontSize: '15px', theme: 'navy' });

      const levelsBtn = createArcadeButton(this, cx - 72, cy + 136, 'Levels', () => {
        fadeToScene(this, 'LevelSelectScene');
      }, { width: 132, height: 44, fontSize: '15px', theme: 'sky' });

      const menuBtn = createArcadeButton(this, cx + 72, cy + 136, 'Main Menu', () => {
        fadeToScene(this, 'TitleScene');
      }, { width: 132, height: 44, fontSize: '15px', theme: 'coral' });

      c.add([dim, card, title, sub, resumeBtn, restartBtn, trajBtn, settingsBtn, helpBtn, levelsBtn, menuBtn]);
      c.list.forEach((child) => {
        if (child && typeof child.setScrollFactor === 'function') child.setScrollFactor(0);
      });

      const syncPauseLabels = () => {
        if (trajBtn && trajBtn.scene) {
          trajBtn.setButtonText(trajLabel());
        }
        if (this.soundToggle && this.soundToggle.scene) {
          this.soundToggle.setButtonText(GameAudio.enabled ? 'SFX ON' : 'SFX OFF');
        }
      };
      this.events.on('resume', syncPauseLabels);
      c.once('destroy', () => {
        this.events.off('resume', syncPauseLabels);
      });

      this.pauseOverlay = c;
    }

    closePauseMenu() {
      this.isPaused = false;
      if (this.pauseOverlay) {
        this.pauseOverlay.destroy();
        this.pauseOverlay = null;
      }
      if (this.soundToggle) {
        this.soundToggle.setButtonText(GameAudio.enabled ? 'SFX ON' : 'SFX OFF');
      }
    }

    kaifLaunchVelocity() {
      const dx = this.playerHome.x - this.player.x;
      const dy = this.playerHome.y - this.player.y;
      const pulled = Math.hypot(dx, dy);
      if (pulled <= 0) return { x: 0, y: 0 };
      const pullRatio = Math.min(pulled / this.dragRadius, 1);
      const easedRatio = Math.pow(pullRatio, 1.55);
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
      if (!this.player || !this.backBand || !this.frontBand || !this.aimGuide || !this.playerRing) return;

      this.backBand.clear();
      this.frontBand.clear();
      this.playerRing.clear();

      if (!this.playerFlying) {
        const pull = Math.hypot(this.playerHome.x - this.player.x, this.playerHome.y - this.player.y);
        const ratio = Math.min(1, pull / this.dragRadius);
        const bandWidth = Math.max(3.5, 7 - ratio * 2.8);
        const bandColor = ratio > 0.78 ? 0xef4444 : (ratio > 0.45 ? 0xf59e0b : 0xd97706);

        // Anchor bands to the back pouch behind Kaif so his face stays completely clear
        let pouchX = this.player.x;
        let pouchY = this.player.y + 8;
        if (pull > 4) {
          const ux = (this.player.x - this.playerHome.x) / pull;
          const uy = (this.player.y - this.playerHome.y) / pull;
          pouchX = this.player.x + ux * (this.playerRadius * 0.65);
          pouchY = this.player.y + uy * (this.playerRadius * 0.65);
        }

        // Back band
        this.backBand.lineStyle(bandWidth, bandColor, 0.92);
        this.backBand.lineBetween(this.slingRight.x, this.slingRight.y, pouchX, pouchY);

        // Front band + leather pouch accent
        this.frontBand.lineStyle(bandWidth, bandColor, 1);
        this.frontBand.lineBetween(this.slingLeft.x, this.slingLeft.y, pouchX, pouchY);
        if (this.draggingPlayer) {
          this.frontBand.fillStyle(0x451a03, 0.95);
          this.frontBand.fillCircle(pouchX, pouchY, 8);
        }

        // Power ring
        this.playerRing.lineStyle(3.5, this.draggingPlayer ? bandColor : 0x38bdf8, 0.95);
        this.playerRing.strokeCircle(this.player.x, this.player.y, this.playerRadius + 1);
        if (this.draggingPlayer && ratio > 0.08) {
          this.playerRing.lineStyle(2.5, 0xffffff, 0.4);
          this.playerRing.strokeCircle(this.playerHome.x, this.playerHome.y, Math.max(14, pull));
        }
        if (this.playerLabel) {
          this.playerLabel.setVisible(true);
          this.playerLabel.setPosition(this.player.x, this.player.y + this.playerRadius + 10);
        }
      } else if (this.slingSnapBounce > 0.02) {
        const wobbleX = this.playerHome.x + Math.sin(this.slingSnapBounce * 26) * 18 * this.slingSnapBounce;
        this.backBand.lineStyle(5, 0xd97706, 0.85);
        this.backBand.lineBetween(this.slingLeft.x, this.slingLeft.y, wobbleX, this.slingLeft.y);
        this.backBand.lineBetween(this.slingRight.x, this.slingRight.y, wobbleX, this.slingRight.y);
      }

      // Trajectory preview
      this.aimGuide.clear();
      if (this.draggingPlayer && !this.playerFlying && Settings.get('trajectoryEnabled')) {
        const pulled = Math.hypot(this.playerHome.x - this.player.x, this.playerHome.y - this.player.y);
        if (pulled >= 14) {
          const velocity = this.kaifLaunchVelocity();
          let simX = this.player.x;
          let simY = this.player.y;
          let simVx = velocity.x;
          let simVy = velocity.y;
          const stepDt = 1 / 120;
          const dotEvery = 8; // every 0.066s

          for (let i = 1; i <= 96; i += 1) {
            simX += simVx * stepDt;
            simY += simVy * stepDt;
            simVy += this.gravity * stepDt;
            if (simX < 15 || simX > this.worldMaxX - 15 || simY < 15 || simY > this.groundTop - this.playerRadius) {
              break;
            }
            if (i % dotEvery === 0) {
              const dotIndex = i / dotEvery;
              const alpha = Math.max(0.18, 0.95 - dotIndex * 0.065);
              const radius = Math.max(2.2, 5.4 - dotIndex * 0.25);
              this.aimGuide.fillStyle(0x091428, alpha * 0.65);
              this.aimGuide.fillCircle(simX, simY, radius + 1.4);
              this.aimGuide.fillStyle(0xffffff, alpha);
              this.aimGuide.fillCircle(simX, simY, radius);
            }
          }
        }
      }
    }

    resetKaif() {
      if (!this.player) return;
      this.playerFlying = false;
      this.draggingPlayer = false;
      this.flightTimer = 0;
      this.playerVelocity = { x: 0, y: 0 };
      this.playerSpin = 0;
      this.player.setPosition(this.playerHome.x, this.playerHome.y);
      this.player.setRotation(0);
      this.player.setDisplaySize(this.playerRadius * 2, this.playerRadius * 2);
      this.player.clearTint();
      this.player.setAlpha(1);
      if (this.playerIdleTween) this.playerIdleTween.resume();
      this.cameraTargetX = this.baseCenterX;
      this.updateSlingVisuals();
    }

    restartLevel() {
      if (this._transitioning) return;
      this._transitioning = true;
      this.scene.start('GameScene', { level: this.level });
    }

    canShoot() {
      return !this.levelOver && !this.isPaused && this.shotsLeft > 0;
    }

    updateStatus() {
      const remainingTargets = this.targets.filter((t) => !t.hit).length;
      const totalTargets = this.targets.length;
      if (this.scoreText) this.scoreText.setText('Score: ' + this.score);
      if (this.targetsText) this.targetsText.setText('Targets: ' + (totalTargets - remainingTargets) + '/' + totalTargets);
      if (this.shotsText) {
        this.shotsText.setText('Shots: ' + this.shotsLeft);
        this.shotsText.setColor(this.shotsLeft <= 2 ? '#fca5a5' : '#7dd3fc');
      }
    }

    addScore(points, worldX, worldY) {
      if (this.levelOver) return;
      const pts = Number(points) || 0;
      this.score = (Number(this.score) || 0) + pts;
      this.updateStatus();
      if (worldX !== undefined && worldY !== undefined && pts > 0) {
        this.spawnFloatingScore(worldX, worldY, '+' + pts);
      }
    }

    spawnFloatingScore(x, y, label) {
      const txt = this.add.text(x, y, label, {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '18px',
        color: '#ffd166',
        fontStyle: 'bold',
        stroke: '#091428',
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(15);
      this.tweens.add({
        targets: txt,
        y: y - 40,
        alpha: 0,
        duration: 680,
        ease: 'Cubic.easeOut',
        onComplete: () => txt.destroy()
      });
    }

    checkLevelEnd() {
      if (this.levelOver) return;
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
      if (this.playerFlying) return true;
      if (this.blocks.some((b) => b.active && !b.destroyed)) return true;
      return this.targets.some((t) => t.active && !t.hit);
    }

    finishLevel(won) {
      if (this.levelOver) return;
      this.levelOver = true;
      this.draggingPlayer = false;
      this.aimGuide.clear();
      this.cameraTargetX = this.baseCenterX;

      if (Settings.get('screenShakeEnabled')) {
        this.cameras.main.shake(150, 0.004);
      }

      if (won) {
        const shotBonus = Math.max(0, this.shotsLeft) * 100;
        const baseScore = this.score;
        const finalScore = baseScore + shotBonus;
        this.score = finalScore;
        this.updateStatus();

        const stars = Progress.calculateStars(this.levelData, finalScore, this.shotsLeft, this.targets.length);
        const result = Progress.complete(this.level, finalScore, stars);

        // Kaif celebratory hop
        if (this.player) {
          this.tweens.add({
            targets: this.player,
            y: this.player.y - 24,
            duration: 240,
            yoyo: true,
            repeat: 2,
            ease: 'Quad.easeOut'
          });
        }

        GameAudio.playVictory();
        vibrate([70, 50, 70]);
        this.showVictoryPoster(baseScore, shotBonus, finalScore, stars, result.isNewBest);
      } else {
        GameAudio.playDefeat();
        vibrate(160);
        this.showDefeatPoster();
      }
    }

    showVictoryPoster(baseScore, shotBonus, finalScore, stars, isNewBest) {
      const vw = this.viewW || 1040;
      const vh = this.viewH || 640;
      const cx = vw / 2;
      const cy = vh / 2;
      const isFinal = this.level >= 20;

      const container = this.add.container(0, 0).setDepth(35).setScrollFactor(0);
      const overlay = this.add.rectangle(cx, cy, vw, vh, 0x040914, 0.78).setInteractive();

      const card = this.add.graphics();
      card.fillStyle(0x0f203c, 0.98);
      card.fillRoundedRect(cx - 300, cy - 240, 600, 480, 26);
      card.lineStyle(4, 0xffd166, 1);
      card.strokeRoundedRect(cx - 300, cy - 240, 600, 480, 26);
      card.fillStyle(0x162b4d, 1);
      card.fillRoundedRect(cx - 280, cy - 220, 560, 96, 18);

      // Confetti
      this.confetti = [];
      const confettiColors = [0xffd166, 0xff6b6b, 0x4ade80, 0x38bdf8, 0xf472b6, 0xfb923c];
      for (let i = 0; i < 64; i += 1) {
        this.confetti.push({
          x: Phaser.Math.Between(0, vw),
          y: Phaser.Math.Between(-vh, 0),
          vx: (Math.random() - 0.5) * 70,
          vy: 90 + Math.random() * 140,
          size: 4 + Math.random() * 5,
          color: confettiColors[i % confettiColors.length],
          age: 0,
          life: 4 + Math.random() * 2.5
        });
      }
      this.confettiLayer = this.add.graphics().setDepth(36).setScrollFactor(0);

      const booyah = this.add.text(cx, cy - 192, 'BOOYAH!', {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '36px',
        color: '#ffd166',
        fontStyle: 'bold',
        stroke: '#091428',
        strokeThickness: 6
      }).setOrigin(0.5);

      const heading = this.add.text(cx, cy - 148, isFinal ? 'ALL 20 LEVELS CONQUERED!' : 'CONGRATULATIONS!', {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '28px',
        color: '#ffffff',
        fontStyle: 'bold',
        stroke: '#091428',
        strokeThickness: 5
      }).setOrigin(0.5);

      const sub = this.add.text(cx, cy - 106, 'Level ' + this.level + ' · ' + getLevelName(this.level), {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '15px',
        color: '#93c5fd',
        fontStyle: 'bold'
      }).setOrigin(0.5);

      // Animated 3-Star Showcase
      const starSprites = [];
      for (let s = 0; s < 3; s += 1) {
        const sx = cx + (s - 1) * 72;
        const sy = cy - 54;
        const earned = s < stars;
        const starImg = this.add.image(sx, sy, earned ? 'fx-star-on' : 'fx-star-off')
          .setDisplaySize(54, 54)
          .setScale(earned ? 0.1 : 0.85);
        starSprites.push(starImg);
        if (earned) {
          this.tweens.add({
            targets: starImg,
            scale: 0.88,
            duration: 360,
            delay: 180 + s * 220,
            ease: 'Back.easeOut',
            onStart: () => GameAudio.playStar(s)
          });
        }
      }

      // Score Breakdown
      const breakdown = this.add.text(
        cx,
        cy + 24,
        'Base Score: ' + baseScore + '   +   Shot Bonus (' + this.shotsLeft + ' × 100): ' + shotBonus,
        {
          fontFamily: 'Segoe UI, Arial, sans-serif',
          fontSize: '15px',
          color: '#cbd5e1',
          fontStyle: 'bold'
        }
      ).setOrigin(0.5);

      const finalTxt = this.add.text(cx, cy + 62, 'Final Score: ' + finalScore + (isNewBest ? '  (NEW BEST!)' : ''), {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '26px',
        color: '#4ade80',
        fontStyle: 'bold'
      }).setOrigin(0.5);

      const btnY = cy + 148;
      const replayBtn = createArcadeButton(this, isFinal ? cx - 165 : cx - 195, btnY, 'Replay', () => {
        this.restartLevel();
      }, { width: 150, height: 48, fontSize: '17px', theme: 'amber' });

      const btns = [replayBtn];
      if (!isFinal) {
        const nextBtn = createArcadeButton(this, cx, btnY, 'Next Level', () => {
          if (this._transitioning) return;
          this._transitioning = true;
          GameAudio.startMusic();
          this.scene.start('GameScene', { level: this.level + 1 });
        }, { width: 175, height: 50, fontSize: '18px', theme: 'emerald' });
        btns.push(nextBtn);
      }

      const levelsBtn = createArcadeButton(this, isFinal ? cx : cx + 195, btnY, 'Levels', () => {
        fadeToScene(this, 'LevelSelectScene');
      }, { width: 150, height: 48, fontSize: '17px', theme: 'sky' });
      btns.push(levelsBtn);

      if (isFinal) {
        const menuBtn = createArcadeButton(this, cx + 165, btnY, 'Main Menu', () => {
          fadeToScene(this, 'TitleScene');
        }, { width: 150, height: 48, fontSize: '17px', theme: 'navy' });
        btns.push(menuBtn);
      } else {
        const menuLink = createArcadeButton(this, cx, cy + 206, 'Main Menu', () => {
          fadeToScene(this, 'TitleScene');
        }, { width: 140, height: 36, hitPad: 8, fontSize: '14px', theme: 'navy' });
        btns.push(menuLink);
      }

      container.add([overlay, card, booyah, heading, sub, ...starSprites, breakdown, finalTxt, ...btns]);
      container.list.forEach((child) => {
        if (child && typeof child.setScrollFactor === 'function') child.setScrollFactor(0);
      });
      this.outcomeOverlay = container;
    }

    showDefeatPoster() {
      const vw = this.viewW || 1040;
      const vh = this.viewH || 640;
      const cx = vw / 2;
      const cy = vh / 2;
      const remaining = this.targets.filter((t) => !t.hit).length;

      const container = this.add.container(0, 0).setDepth(35).setScrollFactor(0);
      const overlay = this.add.rectangle(cx, cy, vw, vh, 0x040914, 0.78).setInteractive();

      const card = this.add.graphics();
      card.fillStyle(0x111c33, 0.98);
      card.fillRoundedRect(cx - 260, cy - 190, 520, 380, 24);
      card.lineStyle(3.5, 0xef4444, 0.95);
      card.strokeRoundedRect(cx - 260, cy - 190, 520, 380, 24);

      const heading = this.add.text(cx, cy - 130, 'OUT OF SHOTS!', {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '34px',
        color: '#fca5a5',
        fontStyle: 'bold',
        stroke: '#091428',
        strokeThickness: 6
      }).setOrigin(0.5);

      const sub = this.add.text(cx, cy - 72, remaining + ' target' + (remaining === 1 ? '' : 's') + ' still standing in Level ' + this.level, {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '17px',
        color: '#e2e8f0',
        fontStyle: 'bold'
      }).setOrigin(0.5);

      const scoreTxt = this.add.text(cx, cy - 22, 'Score: ' + this.score, {
        fontFamily: 'Segoe UI, Arial, sans-serif',
        fontSize: '24px',
        color: '#ffd166',
        fontStyle: 'bold'
      }).setOrigin(0.5);

      const retryBtn = createArcadeButton(this, cx, cy + 56, 'Try Again', () => {
        GameAudio.startMusic();
        this.restartLevel();
      }, { width: 220, height: 50, fontSize: '19px', theme: 'emerald' });

      const levelsBtn = createArcadeButton(this, cx - 96, cy + 124, 'Levels', () => {
        fadeToScene(this, 'LevelSelectScene');
      }, { width: 164, height: 44, fontSize: '16px', theme: 'sky' });

      const menuBtn = createArcadeButton(this, cx + 96, cy + 124, 'Main Menu', () => {
        fadeToScene(this, 'TitleScene');
      }, { width: 164, height: 44, fontSize: '16px', theme: 'navy' });

      container.add([overlay, card, heading, sub, scoreTxt, retryBtn, levelsBtn, menuBtn]);
      container.list.forEach((child) => {
        if (child && typeof child.setScrollFactor === 'function') child.setScrollFactor(0);
      });
      this.outcomeOverlay = container;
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

    pushBlockFromCircle(block, cx, cy, hitSpeed) {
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
      block.vx += worldX * hitSpeed * 0.36;
      block.vy += worldY * hitSpeed * 0.36 - 36;
      block.spin += Phaser.Math.Clamp((worldX * (cy - block.y) - worldY * (cx - block.x)) * 0.0014, -1.4, 1.4);
    }

    wakeSupportChain(block) {
      if (!block) return;
      block.active = true;
      this.blocks.forEach((other) => {
        if (other === block || other.solid || other.destroyed || other.active) return;
        if (Math.abs(other.x - block.x) < (other.w + block.w) / 2 + 26 &&
            Math.abs(other.y - block.y) < (other.h + block.h) / 2 + 34) {
          other.active = true;
        }
      });
    }

    targetSupported(target) {
      return (target.supportIds || []).every((supportId) => {
        const support = this.blockLookup[supportId];
        if (!support || support.solid || support.destroyed) return false;
        return Math.abs(support.x - support.homeX) < 34 &&
               Math.abs(support.y - support.homeY) < 24 &&
               Math.abs(support.angle) < 0.34;
      });
    }

    damageBlock(block, points) {
      if (!block || block.solid || block.destroyed || this.levelOver) return;
      block.hp -= points;
      this.wakeSupportChain(block);

      if (block.hp <= 0) {
        block.destroyed = true;
        block.active = false;
        block.picture.setVisible(false);
        this.addScore(40, block.x, block.y - 12);
        GameAudio.playBreak(block.material === 'stone');
        this.spawnImpact(block.x, block.y, block.material === 'wood' ? 0xd97706 : 0x94a3b8, 12);
        if (Settings.get('screenShakeEnabled')) {
          this.cameras.main.shake(70, 0.0022);
        }
      } else {
        this.addScore(15);
        if (block.material === 'wood') {
          GameAudio.playHitWood(450);
        } else {
          GameAudio.playHitStone(450);
        }
        // Update crack texture smoothly
        const ratio = block.hp / block.maxHp;
        const nextCrack = ratio <= 0.34 ? 2 : (ratio <= 0.68 ? 1 : 0);
        if (nextCrack > block.crackLevel) {
          block.crackLevel = nextCrack;
          const texKey = getBlockTextureKey(this, block.w, block.h, block.material, nextCrack);
          if (texKey && block.picture && block.picture.setTexture) {
            block.picture.setTexture(texKey);
          }
        }
        if (block.picture && block.picture.setTintFill) {
          block.picture.setTintFill(0xffffff);
          this.time.delayedCall(60, () => {
            if (block.picture && block.picture.clearTint) block.picture.clearTint();
          });
        }
      }
    }

    damageTarget(target) {
      if (!target || target.hit || this.levelOver) return;
      target.hit = true;
      target.active = false;
      target.settled = true;
      if (target.idleTween) target.idleTween.stop();

      if (target.reactionText) {
        target.reactionText.setText('KO!');
        target.reactionText.setVisible(true);
      }

      this.playTargetFallSound(target);
      this.spawnImpact(target.x, target.y, 0xffe066, 12);
      this.addScore(150, target.x, target.y - 20);
      Progress.recordStats(1, 0);
      vibrate(70);
      if (Settings.get('screenShakeEnabled')) {
        this.cameras.main.shake(90, 0.0028);
      }

      if (target.holder) {
        this.tweens.add({
          targets: target.holder,
          scale: 0.1,
          angle: 25,
          alpha: 0,
          duration: 280,
          ease: 'Back.easeIn',
          onComplete: () => { if (target.holder) target.holder.destroy(); }
        });
      }
    }

    playTargetFallSound(target) {
      if (!target || target.fallSoundPlayed) return;
      target.fallSoundPlayed = true;
      GameAudio.playFall();
    }

    spawnImpact(x, y, color, count) {
      if (this.levelOver && count > 6) return;
      const cap = Settings.get('highQualityFx') ? count : Math.ceil(count * 0.5);
      for (let i = 0; i < cap; i += 1) {
        if (this.particles.length > 140) break;
        const angle = Math.random() * Math.PI * 2;
        const spd = 80 + Math.random() * 190;
        this.particles.push({
          x: x,
          y: y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 110,
          life: 0.4 + Math.random() * 0.3,
          age: 0,
          size: 2.5 + Math.random() * 3.5,
          color: color
        });
      }
    }

    updateImpactParticles(seconds) {
      if (!this.impactLayer) return;
      this.impactLayer.clear();
      if (!this.particles.length) return;
      this.particles = this.particles.filter((p) => {
        p.age += seconds;
        if (p.age >= p.life) return false;
        p.vy += 680 * seconds;
        p.x += p.vx * seconds;
        p.y += p.vy * seconds;
        const fade = 1 - p.age / p.life;
        this.impactLayer.fillStyle(p.color, 0.9 * fade);
        this.impactLayer.fillCircle(p.x, p.y, Math.max(p.size * fade, 0.8));
        return true;
      });
    }

    updateTrail(seconds) {
      if (!this.trailLayer) return;
      this.trailLayer.clear();
      if (this.playerFlying && Math.random() < 0.55 && this.trailDots.length < 36) {
        this.trailDots.push({ x: this.player.x, y: this.player.y, age: 0, life: 0.8 });
      }
      this.trailDots = this.trailDots.filter((dot) => {
        dot.age += seconds;
        if (dot.age >= dot.life) return false;
        const fade = 1 - dot.age / dot.life;
        this.trailLayer.fillStyle(0xffffff, 0.55 * fade);
        this.trailLayer.fillCircle(dot.x, dot.y, 4 * fade + 1);
        return true;
      });
    }

    updateDriftCloud(seconds) {
      if (!this.driftCloud) return;
      this.cloudDrift += seconds;
      const baseX = 520 + Math.sin(this.cloudDrift * 0.22) * 55;
      const baseY = 112 + Math.sin(this.cloudDrift * 0.42) * 6;
      this.driftCloud.clear();
      this.driftCloud.fillStyle(0xffffff, this.theme.isNight ? 0.16 : 0.65);
      this.driftCloud.fillEllipse(baseX, baseY, 155, 38);
      this.driftCloud.fillEllipse(baseX + 55, baseY - 10, 105, 30);
      this.driftCloud.fillEllipse(baseX - 55, baseY - 8, 95, 26);
    }

    updateConfetti(seconds) {
      if (!this.confetti || !this.confetti.length || !this.confettiLayer) return;
      this.confettiLayer.clear();
      this.confetti = this.confetti.filter((c) => {
        c.age += seconds;
        if (c.age >= c.life) return false;
        c.x += c.vx * seconds;
        c.y += c.vy * seconds;
        c.vy += 110 * seconds;
        const fade = 1 - c.age / c.life;
        this.confettiLayer.fillStyle(c.color, 0.92 * fade);
        this.confettiLayer.fillRect(c.x, c.y, c.size, c.size * 0.7);
        return true;
      });
    }

    handlePlayerBlockHit(block, speed) {
      if (!block || block.destroyed || this.levelOver) return;
      this.pushBlockFromCircle(block, this.player.x, this.player.y, speed);
      this.damageBlock(block, speed > 620 ? 2 : 1);
      if (speed > 200) {
        this.spawnImpact(this.player.x, this.player.y, 0xffe0b2, 6);
      }
      // Wake nearby targets on shaken structure
      this.targets.forEach((target) => {
        if (!target.hit && (target.supportIds || []).indexOf(block.id) !== -1) {
          target.active = true;
          target.settled = false;
        }
      });
      if (speed > 220) {
        this.playerVelocity.x *= 0.42;
        this.playerVelocity.y *= -0.26;
      }
      this.checkLevelEnd();
    }

    handlePlayerTargetHit(target) {
      if (!target || target.hit || this.levelOver) return;
      target.vx = this.playerVelocity.x * 0.54 + (target.x - this.player.x) * 0.9;
      target.vy = this.playerVelocity.y * 0.54 - 90;
      this.damageTarget(target);
      this.playerVelocity.x *= 0.36;
      this.playerVelocity.y *= -0.2;
      this.checkLevelEnd();
    }

    update(time, delta) {
      if (!this.player) return;
      const frameSec = Math.min(delta, 50) / 1000;

      if (this.isPaused) return;

      if (this.slingSnapBounce > 0) {
        this.slingSnapBounce = Math.max(0, this.slingSnapBounce - frameSec * 4.5);
      }

      // Deterministic fixed-timestep physics accumulator (120Hz)
      const FIXED_DT = 1 / 120;
      this.physicsAccum += frameSec;
      let steps = 0;
      while (this.physicsAccum >= FIXED_DT && steps < 6) {
        this.movePlayerStep(FIXED_DT);
        this.moveBlocksStep(FIXED_DT);
        this.moveTargetsStep(FIXED_DT);
        this.physicsAccum -= FIXED_DT;
        steps += 1;
      }

      // Smooth camera follow during flight
      if (this.playerFlying && !this.levelOver) {
        this.cameraTargetX = Phaser.Math.Clamp(this.player.x * 0.35 + 310, 440, 560);
      } else {
        this.cameraTargetX = this.baseCenterX;
      }
      const cam = this.cameras.main;
      const desiredScrollX = this.cameraTargetX - cam.width / 2;
      cam.scrollX = Phaser.Math.Linear(cam.scrollX, desiredScrollX, Math.min(1, frameSec * 6));

      this.updateDriftCloud(frameSec);
      this.updateImpactParticles(frameSec);
      this.updateTrail(frameSec);
      this.updateConfetti(frameSec);
      this.updateSlingVisuals();
      this.checkLevelEnd();
    }

    movePlayerStep(dt) {
      if (!this.playerFlying) return;
      this.flightTimer += dt;
      this.player.x += this.playerVelocity.x * dt;
      this.player.y += this.playerVelocity.y * dt;
      this.playerVelocity.y += this.gravity * dt;
      this.player.rotation += this.playerSpin * dt;

      const speed = Math.hypot(this.playerVelocity.x, this.playerVelocity.y);

      if (this.player.x < this.worldMinX + this.playerRadius) {
        this.player.x = this.worldMinX + this.playerRadius;
        this.playerVelocity.x = Math.abs(this.playerVelocity.x) * 0.55;
        GameAudio.playBounce(speed);
      }
      if (this.player.x > this.worldMaxX - this.playerRadius) {
        this.player.x = this.worldMaxX - this.playerRadius;
        this.playerVelocity.x = -Math.abs(this.playerVelocity.x) * 0.55;
        GameAudio.playBounce(speed);
      }
      if (this.player.y < this.playerRadius) {
        this.player.y = this.playerRadius;
        this.playerVelocity.y = Math.abs(this.playerVelocity.y) * 0.55;
      }

      const groundY = this.groundTop - this.playerRadius;
      if (this.player.y > groundY) {
        this.player.y = groundY;
        if (Math.abs(this.playerVelocity.y) > 90) {
          GameAudio.playBounce(Math.abs(this.playerVelocity.y));
          this.spawnImpact(this.player.x, this.groundTop, 0x86efac, 4);
        }
        this.playerVelocity.y = -Math.abs(this.playerVelocity.y) * 0.42;
        this.playerVelocity.x *= 0.88;
        this.playerSpin *= 0.72;
        if ((Math.abs(this.playerVelocity.y) < 120 && Math.abs(this.playerVelocity.x) < 85) || this.flightTimer > 6.5) {
          this.finishShotFlight();
          return;
        }
      }

      this.targets.forEach((target) => {
        if (target.hit || this.levelOver) return;
        if (Math.hypot(this.player.x - target.x, this.player.y - target.y) <= this.playerRadius + target.radius) {
          this.handlePlayerTargetHit(target);
        }
      });

      this.blocks.forEach((block) => {
        if (block.solid || block.destroyed || this.levelOver) return;
        if (this.circleHitsRotatedRect(this.player.x, this.player.y, this.playerRadius, block)) {
          this.handlePlayerBlockHit(block, speed);
        }
      });

      if (this.flightTimer > 8.0) {
        this.finishShotFlight();
      }
    }

    finishShotFlight() {
      if (!this.playerFlying) return;
      this.playerFlying = false;
      this.time.delayedCall(580, () => {
        if (!this.playerFlying && !this.levelOver && this.canShoot()) {
          this.resetKaif();
        }
        this.checkLevelEnd();
      });
    }

    moveBlocksStep(dt) {
      this.blocks.forEach((block) => {
        if (!block || block.solid || block.destroyed || !block.picture) return;
        if (!block.active) {
          if (Math.abs(block.y - block.homeY) > 5 || Math.abs(block.x - block.homeX) > 8) {
            block.active = true;
          } else {
            return;
          }
        }

        block.vy += this.gravity * 0.72 * dt;
        block.vx *= Math.pow(0.995, dt * 60);
        block.vy *= Math.pow(0.998, dt * 60);
        block.x += block.vx * dt;
        block.y += block.vy * dt;
        block.angle += block.spin * dt;
        block.spin *= Math.pow(0.985, dt * 60);

        const supported = Math.abs(block.y - block.homeY) < 3 && Math.abs(block.vy) < 30;
        if (block.y + block.h / 2 > this.floorTop && block.vy > 0) {
          block.y = this.floorTop - block.h / 2;
          block.vy = -Math.abs(block.vy) * 0.18;
          block.vx *= block.friction;
          block.spin *= 0.55;
          if (Math.abs(block.vy) < 55) {
            block.vy = 0;
            if (Math.abs(block.vx) < 24) block.vx = 0;
          }
        } else if (supported && block.hp > 0) {
          block.vx *= 0.92;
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

    moveTargetsStep(dt) {
      this.targets.forEach((target) => {
        if (!target || !target.holder || target.hit) return;
        if (!this.targetSupported(target)) {
          target.active = true;
          target.settled = false;
          if (target.reactionText && !target.reactionText.visible) {
            target.reactionText.setText('!');
            target.reactionText.setVisible(true);
          }
        }
        if (!target.active) return;

        target.vy += this.gravity * 0.72 * dt;
        target.vx *= Math.pow(0.992, dt * 60);
        target.x += target.vx * dt;
        target.y += target.vy * dt;

        const floorY = this.floorTop - target.radius;
        if (target.y > floorY) {
          target.y = floorY;
          target.vy = -Math.abs(target.vy) * 0.34;
          target.vx *= 0.84;
          target.fallen += 1;
          if (Math.abs(target.vy) < 70) target.vy = 0;
        }

        target.x = Phaser.Math.Clamp(target.x, this.worldMinX + target.radius, this.worldMaxX - target.radius);
        target.holder.setPosition(target.x, target.y);

        if (!target.hit && (target.fallen > 0 || Math.abs(target.y - target.homeY) > 34 || Math.abs(target.x - target.homeX) > 30)) {
          this.damageTarget(target);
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
   * 8. Initialize Phaser 3.60 Game
   * ------------------------------------------------------------------ */
  window.slingshotGame = new Phaser.Game({
    type: Phaser.AUTO,
    width: 900,
    height: 640,
    parent: 'game-container',
    backgroundColor: '#0d1b33',
    scene: [
      BootScene,
      TitleScene,
      LevelSelectScene,
      ProgressScene,
      GameScene,
      SettingsScene,
      HowToPlayScene
    ],
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      minWidth: 480,
      minHeight: 270
    },
    render: {
      antialias: true,
      pixelArt: false
    }
  });

  // Portrait orientation prompt for mobile devices
  (function () {
    const overlay = document.getElementById('rotate-overlay');
    function checkOrientation() {
      const isPortrait = window.innerHeight > window.innerWidth;
      if (overlay) {
        overlay.style.display = isPortrait ? 'flex' : 'none';
      }
    }
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);
    checkOrientation();
    if (screen.orientation && screen.orientation.lock) {
      screen.orientation.lock('landscape').catch(function () {});
    }
  })();
})();
