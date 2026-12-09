/**
 * Shared UI components, procedural textures, avatar helpers, and PWA install/offline support.
 */
(function (global) {
  'use strict';

  const BUTTON_THEMES = {
    emerald: { base: 0x168049, top: 0x2ec476, border: 0xcfffe5, text: '#ffffff' },
    amber:   { base: 0xc47b09, top: 0xf59e0b, border: 0xfff3c4, text: '#0f172a' },
    sky:     { base: 0x0284c7, top: 0x38bdf8, border: 0xe0f2fe, text: '#ffffff' },
    coral:   { base: 0xb91c1c, top: 0xef4444, border: 0xfee2e2, text: '#ffffff' },
    navy:    { base: 0x162b4d, top: 0x254476, border: 0x7dd3fc, text: '#ffffff' },
    slate:   { base: 0x334155, top: 0x475569, border: 0x94a3b8, text: '#f8fafc' }
  };

  function makeCircularFaceTexture(scene, key, diameter, hiResMultiplier) {
    const mult = hiResMultiplier || 2;
    const texSize = Math.max(48, Math.round(diameter * mult));
    const faceKey = key + '-face-' + diameter + '-x' + mult;
    if (scene.textures.exists(faceKey)) {
      return faceKey;
    }
    const original = scene.textures.get(key);
    const source = original ? original.getSourceImage() : null;
    if (!source || !(source.width > 0) || !(source.height > 0)) {
      return null;
    }
    if (typeof scene.textures.createCanvas !== 'function') {
      return null;
    }
    const faceTexture = scene.textures.createCanvas(faceKey, texSize, texSize);
    if (!faceTexture) return null;
    const ctx = faceTexture.context || (typeof faceTexture.getContext === 'function' ? faceTexture.getContext() : null);
    if (!ctx) {
      scene.textures.remove(faceKey);
      return null;
    }

    const portraitFocus = Math.min(0.42, Math.max(0.28, source.height / (source.width + source.height)));
    const cover = Math.max(texSize / source.width, texSize / source.height);
    const drawWidth = source.width * cover;
    const drawHeight = source.height * cover;
    const cx = texSize / 2;
    const cy = texSize * portraitFocus + (texSize / 2 - texSize * portraitFocus) * 0.35;

    ctx.clearRect(0, 0, texSize, texSize);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, texSize / 2, texSize / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(source, cx - drawWidth / 2, cy - drawHeight / 2, drawWidth, drawHeight);
    ctx.restore();

    if (typeof faceTexture.refresh === 'function') {
      faceTexture.refresh();
    }
    return faceKey;
  }

  function fittedPhoto(scene, key, x, y, maxWidth, maxHeight) {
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
    frame.lineStyle(6, 0xffffff, 0.92);
    frame.strokeRect(x - displayWidth / 2, y - displayHeight / 2, displayWidth, displayHeight);
    return { photo: photo, frame: frame };
  }

  function drawStarPath(ctx, cx, cy, spikes, outerRadius, innerRadius) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i += 1) {
      ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
  }

  function generateGameTextures(scene) {
    if (!scene || !scene.textures || typeof scene.textures.createCanvas !== 'function') return;

    // Soft radial dust puff
    if (!scene.textures.exists('fx-dust')) {
      const tex = scene.textures.createCanvas('fx-dust', 32, 32);
      const ctx = tex && tex.getContext ? tex.getContext() : null;
      if (ctx) {
        const grad = ctx.createRadialGradient(16, 16, 2, 16, 16, 16);
        grad.addColorStop(0, 'rgba(255,255,255,0.95)');
        grad.addColorStop(0.55, 'rgba(240,235,220,0.55)');
        grad.addColorStop(1, 'rgba(240,235,220,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 32, 32);
        tex.refresh();
      }
    }

    // Bright impact spark
    if (!scene.textures.exists('fx-spark')) {
      const tex = scene.textures.createCanvas('fx-spark', 16, 16);
      const ctx = tex && tex.getContext ? tex.getContext() : null;
      if (ctx) {
        const grad = ctx.createRadialGradient(8, 8, 1, 8, 8, 8);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.5, 'rgba(255,230,130,0.9)');
        grad.addColorStop(1, 'rgba(255,180,60,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 16, 16);
        tex.refresh();
      }
    }

    // Gold & muted stars (64x64)
    ['fx-star-on', 'fx-star-off'].forEach((key) => {
      if (scene.textures.exists(key)) return;
      const isOn = key === 'fx-star-on';
      const tex = scene.textures.createCanvas(key, 64, 64);
      const ctx = tex && tex.getContext ? tex.getContext() : null;
      if (!ctx) return;
      ctx.clearRect(0, 0, 64, 64);
      drawStarPath(ctx, 32, 33, 5, 26, 12);
      if (isOn) {
        const grad = ctx.createLinearGradient(0, 6, 0, 58);
        grad.addColorStop(0, '#fff7ae');
        grad.addColorStop(0.5, '#ffd166');
        grad.addColorStop(1, '#f59e0b');
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#78350f';
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
        ctx.stroke();
      }
      tex.refresh();
    });
  }

  function getBlockTextureKey(scene, w, h, material, crackLevel) {
    const rw = Math.max(8, Math.round(w));
    const rh = Math.max(8, Math.round(h));
    const c = Math.min(2, Math.max(0, crackLevel || 0));
    const key = 'blk-' + material + '-' + rw + 'x' + rh + '-c' + c;
    if (scene.textures.exists(key)) {
      return key;
    }
    if (typeof scene.textures.createCanvas !== 'function') {
      return null;
    }
    const tex = scene.textures.createCanvas(key, rw, rh);
    if (!tex) return null;
    const ctx = tex.getContext();

    if (material === 'wood') {
      const grad = ctx.createLinearGradient(0, 0, rw > rh ? 0 : rw, rw > rh ? rh : 0);
      grad.addColorStop(0, '#d89452');
      grad.addColorStop(0.5, '#be7436');
      grad.addColorStop(1, '#985522');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, rw, rh);

      // Subtle wood grain lines
      ctx.strokeStyle = 'rgba(72, 34, 10, 0.24)';
      ctx.lineWidth = 1.2;
      if (rw >= rh) {
        for (let y = 4; y < rh - 2; y += 5) {
          ctx.beginPath();
          ctx.moveTo(2, y);
          ctx.bezierCurveTo(rw * 0.33, y + 1.5, rw * 0.66, y - 1.5, rw - 2, y);
          ctx.stroke();
        }
      } else {
        for (let x = 4; x < rw - 2; x += 5) {
          ctx.beginPath();
          ctx.moveTo(x, 2);
          ctx.bezierCurveTo(x + 1.5, rh * 0.33, x - 1.5, rh * 0.66, x, rh - 2);
          ctx.stroke();
        }
      }

      // Highlight bevel & dark border
      ctx.fillStyle = 'rgba(255, 232, 196, 0.28)';
      ctx.fillRect(2, 2, rw - 4, 3);
      ctx.strokeStyle = '#4e270e';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(1.25, 1.25, rw - 2.5, rh - 2.5);

      // Corner rivets
      ctx.fillStyle = '#3d200c';
      [[5, 5], [rw - 5, 5], [5, rh - 5], [rw - 5, rh - 5]].forEach(([nx, ny]) => {
        if (nx > 2 && ny > 2 && nx < rw - 2 && ny < rh - 2) {
          ctx.beginPath();
          ctx.arc(nx, ny, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    } else {
      // Stone masonry block
      const grad = ctx.createLinearGradient(0, 0, 0, rh);
      grad.addColorStop(0, '#9aa5b4');
      grad.addColorStop(0.55, '#7c8798');
      grad.addColorStop(1, '#5c6677');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, rw, rh);

      // Stone seam lines
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.32)';
      ctx.lineWidth = 1.2;
      if (rw >= rh) {
        for (let sx = 28; sx < rw - 10; sx += 30) {
          ctx.beginPath();
          ctx.moveTo(sx, 2);
          ctx.lineTo(sx, rh - 2);
          ctx.stroke();
        }
      } else {
        for (let sy = 24; sy < rh - 10; sy += 26) {
          ctx.beginPath();
          ctx.moveTo(2, sy);
          ctx.lineTo(rw - 2, sy);
          ctx.stroke();
        }
      }

      // Specular top bevel + dark stone outline
      ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.fillRect(2, 2, rw - 4, 3);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
      ctx.fillRect(2, rh - 4, rw - 4, 2);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(1.25, 1.25, rw - 2.5, rh - 2.5);
    }

    // Progressive fracture cracks
    if (c >= 1) {
      ctx.strokeStyle = material === 'wood' ? 'rgba(46, 20, 6, 0.78)' : 'rgba(15, 23, 42, 0.8)';
      ctx.lineWidth = c === 2 ? 2 : 1.4;
      ctx.beginPath();
      ctx.moveTo(rw * 0.35, 2);
      ctx.lineTo(rw * 0.45, rh * 0.45);
      ctx.lineTo(rw * 0.38, rh * 0.75);
      if (c === 2) {
        ctx.lineTo(rw * 0.55, rh - 2);
        ctx.moveTo(rw * 0.45, rh * 0.45);
        ctx.lineTo(rw * 0.72, rh * 0.62);
        ctx.moveTo(rw * 0.7, 2);
        ctx.lineTo(rw * 0.6, rh * 0.38);
      }
      ctx.stroke();
    }

    tex.refresh();
    return key;
  }

  function createArcadeButton(scene, x, y, label, onClick, opts) {
    const o = opts || {};
    const width = o.width || 180;
    const height = o.height || 48;
    const hitPad = typeof o.hitPad === 'number' ? o.hitPad : 6;
    const radius = o.radius || Math.min(16, Math.round(height / 3));
    const theme = BUTTON_THEMES[o.theme || 'emerald'] || BUTTON_THEMES.emerald;
    const fontSize = o.fontSize || '19px';

    // Outer container holds the static unscaled hit area so press/hover scaling
    // never shrinks the button out from under a cursor or fingertip.
    const container = scene.add.container(x, y);
    const visual = scene.add.container(0, 0);
    const g = scene.add.graphics();

    const hasDownloadIcon = o.icon === 'download';

    function drawButton(pressed) {
      g.clear();
      const offsetY = pressed ? 2 : 0;
      // Drop shadow
      if (!pressed) {
        g.fillStyle(0x050b16, 0.45);
        g.fillRoundedRect(-width / 2, -height / 2 + 4, width, height, radius);
      }
      // Base bevel
      g.fillStyle(theme.base, 1);
      g.fillRoundedRect(-width / 2, -height / 2 + offsetY, width, height, radius);
      // Top highlight half
      g.fillStyle(theme.top, 1);
      g.fillRoundedRect(-width / 2 + 2, -height / 2 + 2 + offsetY, width - 4, Math.max(10, height * 0.55), Math.max(4, radius - 2));
      // Subtle gloss line
      g.fillStyle(0xffffff, 0.18);
      g.fillRoundedRect(-width / 2 + 6, -height / 2 + 4 + offsetY, width - 12, 4, 2);
      // Crisp border
      g.lineStyle(2.5, theme.border, 0.92);
      g.strokeRoundedRect(-width / 2, -height / 2 + offsetY, width, height, radius);

      if (hasDownloadIcon) {
        const ix = -width / 2 + 20;
        const iy = offsetY;
        g.lineStyle(2.3, 0xffffff, 0.96);
        g.beginPath();
        g.moveTo(ix, iy - 6);
        g.lineTo(ix, iy + 3);
        g.moveTo(ix - 4, iy - 1);
        g.lineTo(ix, iy + 3);
        g.lineTo(ix + 4, iy - 1);
        g.moveTo(ix - 6, iy + 4);
        g.lineTo(ix - 6, iy + 6);
        g.lineTo(ix + 6, iy + 6);
        g.lineTo(ix + 6, iy + 4);
        g.strokePath();
      }
    }

    drawButton(false);

    const text = scene.add.text(hasDownloadIcon ? 10 : 0, 0, label, {
      fontFamily: 'Segoe UI, Arial, sans-serif',
      fontSize: fontSize,
      color: theme.text,
      fontStyle: 'bold'
    }).setOrigin(0.5);

    visual.add([g, text]);
    container.add(visual);

    const hitW = width + hitPad * 2;
    const hitH = height + hitPad * 2;
    container.setSize(hitW, hitH);
    container.setInteractive({ useHandCursor: true });

    let isDown = false;
    let activePointerId = null;
    let lastActivatedAt = 0;
    const cooldownMs = typeof o.cooldownMs === 'number' ? o.cooldownMs : 120;

    function tweenVisualScale(targetScale, duration) {
      if (!scene || !scene.tweens || !visual.scene) return;
      scene.tweens.killTweensOf(visual);
      scene.tweens.add({
        targets: visual,
        scale: targetScale,
        duration: duration,
        ease: 'Sine.easeOut'
      });
    }

    function resetPressedState(animateBack) {
      isDown = false;
      activePointerId = null;
      drawButton(false);
      text.y = 0;
      if (animateBack) {
        tweenVisualScale(1, 95);
      } else if (visual.scene) {
        if (scene && scene.tweens) scene.tweens.killTweensOf(visual);
        visual.setScale(1);
      }
    }

    function triggerClick() {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (now - lastActivatedAt < cooldownMs) return;
      lastActivatedAt = now;
      if (typeof onClick === 'function') {
        onClick();
      }
    }

    container.on('pointerover', (pointer) => {
      if (o.disabled || (pointer && pointer.pointerType === 'touch')) return;
      if (!isDown) {
        tweenVisualScale(1.045, 95);
      }
    });

    container.on('pointerout', (pointer) => {
      if (pointer && pointer.pointerType === 'touch') return;
      if (!isDown) {
        tweenVisualScale(1, 100);
      }
    });

    container.on('pointerdown', (pointer) => {
      if (o.disabled) return;
      if (isDown) return;
      isDown = true;
      activePointerId = pointer && pointer.id !== undefined ? pointer.id : null;
      if (scene && scene.tweens) scene.tweens.killTweensOf(visual);
      drawButton(true);
      text.y = 2;
      visual.setScale(0.96);
      if (global.GameAudio) global.GameAudio.playButtonClick();
    });

    container.on('pointerup', (pointer) => {
      if (o.disabled || !isDown) return;
      if (activePointerId !== null && pointer && pointer.id !== undefined && pointer.id !== activePointerId) {
        return;
      }
      const isTouch = pointer && pointer.pointerType === 'touch';
      resetPressedState(false);
      if (!isTouch && visual.scene) {
        tweenVisualScale(1.03, 75);
      }
      triggerClick();
    });

    const onGlobalPointerUp = (pointer) => {
      if (!isDown) return;
      if (activePointerId !== null && pointer && pointer.id !== undefined && pointer.id !== activePointerId) {
        return;
      }
      resetPressedState(true);
    };

    const onGlobalCancel = () => {
      if (isDown) {
        resetPressedState(false);
      }
    };

    if (scene && scene.input) {
      scene.input.on('pointerup', onGlobalPointerUp);
      scene.input.on('pointercancel', onGlobalCancel);
      scene.input.on('gameout', onGlobalCancel);
    }

    container.once('destroy', () => {
      if (scene && scene.tweens) scene.tweens.killTweensOf(visual);
      if (scene && scene.input) {
        scene.input.off('pointerup', onGlobalPointerUp);
        scene.input.off('pointercancel', onGlobalCancel);
        scene.input.off('gameout', onGlobalCancel);
      }
    });

    container.labelText = text;
    container.setButtonText = function (nextLabel) {
      text.setText(nextLabel);
    };

    return container;
  }

  function createToggleRow(scene, x, y, width, label, initialValue, onChange) {
    const row = scene.add.container(x, y);
    let value = !!initialValue;

    const bg = scene.add.graphics();
    bg.fillStyle(0x162a4a, 0.85);
    bg.fillRoundedRect(-width / 2, -23, width, 46, 12);
    bg.lineStyle(1.5, 0x3b5984, 0.7);
    bg.strokeRoundedRect(-width / 2, -23, width, 46, 12);

    const labelText = scene.add.text(-width / 2 + 16, 0, label, {
      fontFamily: 'Segoe UI, Arial, sans-serif',
      fontSize: '16px',
      color: '#f1f5f9',
      fontStyle: 'bold'
    }).setOrigin(0, 0.5);

    const switchX = width / 2 - 52;
    const switchG = scene.add.graphics();
    const stateText = scene.add.text(switchX, 0, value ? 'ON' : 'OFF', {
      fontFamily: 'Segoe UI, Arial, sans-serif',
      fontSize: '13px',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    function redraw() {
      switchG.clear();
      switchG.fillStyle(value ? 0x16a34a : 0x475569, 1);
      switchG.fillRoundedRect(switchX - 38, -15, 76, 30, 15);
      switchG.lineStyle(2, value ? 0x86efac : 0x94a3b8, 0.9);
      switchG.strokeRoundedRect(switchX - 38, -15, 76, 30, 15);
      stateText.setText(value ? 'ON' : 'OFF');
      stateText.x = value ? switchX - 10 : switchX + 10;
      const knobX = value ? switchX + 21 : switchX - 21;
      switchG.fillStyle(0xffffff, 1);
      switchG.fillCircle(knobX, 0, 11);
    }
    redraw();

    const hit = scene.add.rectangle(0, 0, width, 48, 0x000000, 0).setInteractive({ useHandCursor: true });
    let lastToggleAt = 0;
    hit.on('pointerdown', () => {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (now - lastToggleAt < 90) return;
      lastToggleAt = now;
      value = !value;
      redraw();
      if (global.GameAudio) global.GameAudio.playButtonClick();
      if (typeof onChange === 'function') onChange(value);
    });

    row.add([bg, labelText, switchG, stateText, hit]);
    row.setValue = function (next) {
      value = !!next;
      redraw();
    };
    return row;
  }

  function createSliderRow(scene, x, y, width, label, initialValue, onChange) {
    const row = scene.add.container(x, y);
    let value = Math.min(1, Math.max(0, Number(initialValue) || 0));

    const bg = scene.add.graphics();
    bg.fillStyle(0x162a4a, 0.85);
    bg.fillRoundedRect(-width / 2, -25, width, 50, 12);
    bg.lineStyle(1.5, 0x3b5984, 0.7);
    bg.strokeRoundedRect(-width / 2, -25, width, 50, 12);

    const labelText = scene.add.text(-width / 2 + 16, 0, label, {
      fontFamily: 'Segoe UI, Arial, sans-serif',
      fontSize: '15px',
      color: '#f1f5f9',
      fontStyle: 'bold'
    }).setOrigin(0, 0.5);

    const trackLeft = -width / 2 + 175;
    const trackWidth = Math.max(100, width - 250);

    const pctText = scene.add.text(width / 2 - 16, 0, Math.round(value * 100) + '%', {
      fontFamily: 'Segoe UI, Arial, sans-serif',
      fontSize: '14px',
      color: '#ffd166',
      fontStyle: 'bold'
    }).setOrigin(1, 0.5);

    const trackG = scene.add.graphics();

    function redraw() {
      trackG.clear();
      trackG.fillStyle(0x0f172a, 0.9);
      trackG.fillRoundedRect(trackLeft, -5, trackWidth, 10, 5);
      const fillW = Math.max(8, trackWidth * value);
      trackG.fillStyle(0x38bdf8, 1);
      trackG.fillRoundedRect(trackLeft, -5, fillW, 10, 5);
      const knobX = trackLeft + trackWidth * value;
      trackG.fillStyle(0xffffff, 1);
      trackG.fillCircle(knobX, 0, 11);
      trackG.lineStyle(2.5, 0x0284c7, 1);
      trackG.strokeCircle(knobX, 0, 11);
      pctText.setText(Math.round(value * 100) + '%');
    }
    redraw();

    const hit = scene.add.rectangle(trackLeft + trackWidth / 2, 0, trackWidth + 32, 48, 0x000000, 0)
      .setInteractive({ useHandCursor: true, draggable: true });

    function updateFromPointer(pointer) {
      const px = pointer && pointer.worldX !== undefined ? pointer.worldX : (pointer ? pointer.x : row.x);
      const localX = px - row.x;
      const ratio = (localX - trackLeft) / trackWidth;
      value = Math.min(1, Math.max(0, ratio));
      redraw();
      if (typeof onChange === 'function') onChange(value);
    }

    hit.on('pointerdown', (pointer) => {
      updateFromPointer(pointer);
    });
    scene.input.setDraggable(hit);
    hit.on('drag', (pointer) => {
      updateFromPointer(pointer);
    });

    row.add([bg, labelText, trackG, pctText, hit]);
    return row;
  }

  function fadeToScene(scene, targetScene, data) {
    if (!scene || scene._transitioning) return;
    scene._transitioning = true;
    const cam = scene.cameras && scene.cameras.main;
    if (!cam) {
      if (scene.scene && typeof scene.scene.start === 'function') {
        scene.scene.start(targetScene, data);
      }
      return;
    }

    let started = false;
    let fallbackTimer = null;
    const go = () => {
      if (started) return;
      started = true;
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      if (scene.sys && scene.scene && typeof scene.scene.start === 'function') {
        scene.scene.start(targetScene, data);
      }
    };

    if (scene.events && typeof scene.events.once === 'function') {
      scene.events.once('shutdown', () => {
        started = true;
        if (fallbackTimer) {
          clearTimeout(fallbackTimer);
          fallbackTimer = null;
        }
      });
    }

    // Reset any in-progress fadeIn so fadeOut is never ignored by Phaser
    if (cam.fadeEffect && cam.fadeEffect.isRunning) {
      cam.fadeEffect.reset();
    }
    cam.once('camerafadeoutcomplete', go);
    cam.fadeOut(170, 10, 18, 36);
    // Guarantee transition even if rAF is throttled
    fallbackTimer = setTimeout(go, 240);
  }

  // Browser-Only PWA Installation & Offline indicator manager
  const PWAManager = {
    deferredPrompt: null,
    isInstalled: false,
    isIOS: false,
    isNative: false,
    _initialized: false,
    _prompting: false,
    listeners: [],

    isNativeApp() {
      if (typeof window === 'undefined') return false;
      try {
        const cap = window.Capacitor;
        if (cap) {
          if (typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()) return true;
          if (typeof cap.getPlatform === 'function' && cap.getPlatform() !== 'web') return true;
          if (cap.platform && cap.platform !== 'web') return true;
          if (cap.isNative === true) return true;
        }
        if (typeof window.cordova !== 'undefined' || typeof window.AndroidBridge !== 'undefined') {
          return true;
        }
        const proto = window.location && window.location.protocol;
        if (proto === 'capacitor:' || proto === 'ionic:' || proto === 'file:') {
          return true;
        }
        const ua = (window.navigator && window.navigator.userAgent) || '';
        if (/;\s*wv\)/i.test(ua) || /\bCapacitor\b/i.test(ua)) {
          return true;
        }
      } catch (e) {
        // Ignore environment probe errors
      }
      return false;
    },

    isStandaloneMode() {
      if (typeof window === 'undefined') return false;
      try {
        if (window.navigator && window.navigator.standalone === true) return true;
        if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
        if (typeof document !== 'undefined' && document.referrer && document.referrer.indexOf('android-app://') === 0) {
          return true;
        }
      } catch (e) {
        // Ignore matchMedia errors
      }
      return false;
    },

    detectIOS() {
      if (typeof window === 'undefined' || !window.navigator) return false;
      const ua = (window.navigator.userAgent || '').toLowerCase();
      if (/iphone|ipad|ipod/.test(ua)) return true;
      // iPadOS 13+ reports Macintosh user-agent with touch points
      return window.navigator.platform === 'MacIntel' && Number(window.navigator.maxTouchPoints || 0) > 1;
    },

    isIOSSafariBrowser() {
      if (!this.isIOS || typeof window === 'undefined' || !window.navigator) return true;
      const ua = (window.navigator.userAgent || '').toLowerCase();
      return !/crios|fxios|edgios|opios/.test(ua);
    },

    init() {
      if (typeof window === 'undefined' || this._initialized) return;
      this._initialized = true;

      this.refreshEnvironment();

      const onBeforeInstallPrompt = (e) => {
        if (this.isNativeApp() || this.isStandaloneMode() || this.isInstalled) {
          this.deferredPrompt = null;
          this.notify();
          return;
        }
        e.preventDefault();
        this.deferredPrompt = e;
        this.notify();
      };

      const onAppInstalled = () => {
        this.isInstalled = true;
        this.deferredPrompt = null;
        this.notify();
      };

      window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.addEventListener('appinstalled', onAppInstalled);

      if (window.matchMedia) {
        try {
          const mq = window.matchMedia('(display-mode: standalone)');
          const onModeChange = () => {
            this.refreshEnvironment();
            this.notify();
          };
          if (typeof mq.addEventListener === 'function') {
            mq.addEventListener('change', onModeChange);
          } else if (typeof mq.addListener === 'function') {
            mq.addListener(onModeChange);
          }
        } catch (e) {
          // Ignore legacy matchMedia errors
        }
      }

      this.initOfflineBanner();
    },

    refreshEnvironment() {
      this.isNative = this.isNativeApp();
      this.isIOS = this.detectIOS();
      if (this.isStandaloneMode()) {
        this.isInstalled = true;
        this.deferredPrompt = null;
      }
      if (this.isNative) {
        this.deferredPrompt = null;
      }
    },

    initOfflineBanner() {
      if (typeof document === 'undefined' || this._offlineInit) return;
      this._offlineInit = true;
      const badge = document.getElementById('offline-badge');
      if (!badge) return;
      const sync = () => {
        badge.style.display = navigator.onLine ? 'none' : 'flex';
      };
      window.addEventListener('online', sync);
      window.addEventListener('offline', sync);
      sync();
    },

    canShowBrowserInstall() {
      this.refreshEnvironment();
      if (this.isNative || this.isInstalled) return false;
      return !!this.deferredPrompt;
    },

    canShowIOSGuide() {
      this.refreshEnvironment();
      if (this.isNative || this.isInstalled) return false;
      return this.isIOS && !this.deferredPrompt;
    },

    canShowInstall() {
      return this.canShowBrowserInstall() || this.canShowIOSGuide();
    },

    async promptInstall() {
      this.refreshEnvironment();
      if (this.isNative || this.isInstalled) {
        return { outcome: 'blocked' };
      }
      if (this.deferredPrompt && !this._prompting) {
        this._prompting = true;
        const promptEvent = this.deferredPrompt;
        this.deferredPrompt = null;
        try {
          // Invoke prompt() before destroying/rebuilding button to keep user gesture intact
          await promptEvent.prompt();
          const choice = await promptEvent.userChoice;
          const outcome = choice && choice.outcome === 'accepted' ? 'accepted' : 'dismissed';
          if (outcome === 'accepted') {
            this.isInstalled = true;
          }
          this.notify();
          return { outcome: outcome };
        } catch (err) {
          this.notify();
          return { outcome: 'error' };
        } finally {
          this._prompting = false;
        }
      }
      if (this.canShowIOSGuide()) {
        return { outcome: 'ios-guide' };
      }
      return { outcome: 'unavailable' };
    },

    subscribe(fn) {
      if (typeof fn === 'function' && this.listeners.indexOf(fn) === -1) {
        this.listeners.push(fn);
      }
    },

    unsubscribe(fn) {
      this.listeners = this.listeners.filter((item) => item !== fn);
    },

    notify() {
      this.listeners.slice().forEach((fn) => {
        try { fn(); } catch (e) { /* ignore */ }
      });
    }
  };

  PWAManager.init();

  global.makeCircularFaceTexture = makeCircularFaceTexture;
  global.fittedPhoto = fittedPhoto;
  global.generateGameTextures = generateGameTextures;
  global.getBlockTextureKey = getBlockTextureKey;
  global.createArcadeButton = createArcadeButton;
  global.createPremiumButton = createArcadeButton;
  global.createToggleRow = createToggleRow;
  global.createSliderRow = createSliderRow;
  global.fadeToScene = fadeToScene;
  global.PWAManager = PWAManager;
})(window);
