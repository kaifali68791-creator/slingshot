/**
 * All 20 preserved levels and environment chapter themes for Mini Slingshot Challenge.
 * Every target, block, support ID, and shot count from the original game is preserved verbatim.
 */
(function (global) {
  'use strict';

  const LEVEL_THEMES = [
    {
      name: 'Sunny Foothills',
      skyTint: 0x3b82f6,
      skyAlpha: 0.10,
      hillFar: 0x3b6e8c,
      hillNear: 0x2f7d4f,
      groundTop: 0x3aa357,
      groundDark: 0x1d5e34,
      sunColor: 0xfff3a1,
      sunGlow: 0xffd166,
      isNight: false
    },
    {
      name: 'Golden Sunset Valley',
      skyTint: 0xf97316,
      skyAlpha: 0.22,
      hillFar: 0x7c4d6b,
      hillNear: 0x4b5340,
      groundTop: 0x528f44,
      groundDark: 0x2a4e26,
      sunColor: 0xffb703,
      sunGlow: 0xfb8500,
      isNight: false
    },
    {
      name: 'Alpine Dusk Peak',
      skyTint: 0x6366f1,
      skyAlpha: 0.26,
      hillFar: 0x3b3f73,
      hillNear: 0x2c4a52,
      groundTop: 0x357a62,
      groundDark: 0x1a4238,
      sunColor: 0xfde68a,
      sunGlow: 0xa78bfa,
      isNight: false
    },
    {
      name: 'Emerald Misty Highlands',
      skyTint: 0x0d9488,
      skyAlpha: 0.18,
      hillFar: 0x285e61,
      hillNear: 0x22543d,
      groundTop: 0x2f9e66,
      groundDark: 0x18573b,
      sunColor: 0xe0f2fe,
      sunGlow: 0x5eead4,
      isNight: false
    },
    {
      name: 'Starlit Royal Citadel',
      skyTint: 0x0f172a,
      skyAlpha: 0.42,
      hillFar: 0x1e293b,
      hillNear: 0x1b3a4b,
      groundTop: 0x2a6f5b,
      groundDark: 0x13382e,
      sunColor: 0xf8fafc,
      sunGlow: 0x93c5fd,
      isNight: true
    }
  ];

  const LEVEL_NAMES = [
    'Wooden Fortress',
    'Stone Outpost',
    'Mega Stone Keep',
    'Mini Target Bastion',
    'Triple Tower',
    'Extreme Spire',
    'Sky Fortress',
    'Mega Grid',
    'Double Castle',
    'Ultimate Bastion',
    'Twin Tower Trap',
    'Mega Pyramid',
    'Hanging Bridge',
    'Diamond Fortress',
    'Timber Cascade',
    'Grand Span',
    'Tri-Tower Citadel',
    'Fortress Gate',
    'Skyline Bastion',
    'Friends Final Boss'
  ];

  function getThemeForLevel(levelNumber) {
    const idx = Math.min(LEVEL_THEMES.length - 1, Math.floor((Math.max(1, levelNumber) - 1) / 4));
    return LEVEL_THEMES[idx];
  }

  function getLevelName(levelNumber) {
    return LEVEL_NAMES[Math.max(0, Math.min(LEVEL_NAMES.length - 1, (levelNumber || 1) - 1))];
  }

  const LEVELS = new Array(20);

  // Level 1 - Wooden Fortress
  LEVELS[0] = {
    shots: 9,
    targets: [
      { key: "ik", name: "Ik", color: 16740518, face: 62, x: 470, y: 480, supports: ["base1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 66, x: 640, y: 480, supports: ["base2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 62, x: 810, y: 480, supports: ["base3"] },
      { key: "ik", name: "Ik", color: 16740518, face: 62, x: 550, y: 380, supports: ["mid1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 66, x: 730, y: 380, supports: ["mid2"] }
    ],
    blocks: [
      { id: "base1", x: 470, y: 526, w: 140, h: 18, color: 12876611, edge: 5977111, hp: 5 },
      { id: "base2", x: 640, y: 526, w: 140, h: 18, color: 12876611, edge: 5977111, hp: 5 },
      { id: "base3", x: 810, y: 526, w: 140, h: 18, color: 12876611, edge: 5977111, hp: 5 },
      { id: "left1", x: 410, y: 470, w: 18, h: 94, color: 12876611, edge: 5977111, hp: 4 },
      { id: "left2", x: 530, y: 470, w: 18, h: 94, color: 12876611, edge: 5977111, hp: 4 },
      { id: "center1", x: 580, y: 470, w: 18, h: 94, color: 12876611, edge: 5977111, hp: 4 },
      { id: "center2", x: 700, y: 470, w: 18, h: 94, color: 12876611, edge: 5977111, hp: 4 },
      { id: "right1", x: 750, y: 470, w: 18, h: 94, color: 12876611, edge: 5977111, hp: 4 },
      { id: "right2", x: 870, y: 470, w: 18, h: 94, color: 12876611, edge: 5977111, hp: 4 },
      { id: "mid1", x: 550, y: 420, w: 150, h: 18, color: 12876611, edge: 5977111, hp: 5 },
      { id: "mid2", x: 730, y: 420, w: 150, h: 18, color: 12876611, edge: 5977111, hp: 5 },
      { id: "top1", x: 500, y: 390, w: 18, h: 42, color: 12876611, edge: 5977111, hp: 4 },
      { id: "top2", x: 600, y: 390, w: 18, h: 42, color: 12876611, edge: 5977111, hp: 4 },
      { id: "top3", x: 680, y: 390, w: 18, h: 42, color: 12876611, edge: 5977111, hp: 4 },
      { id: "top4", x: 780, y: 390, w: 18, h: 42, color: 12876611, edge: 5977111, hp: 4 }
    ]
  };

  // Level 2 - Hard Stone Castle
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

  // Level 3 - Mega Stone Fortress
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

  // Level 4 - Mini Target Fortress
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

  // Level 5 - Triple Tower Challenge
  LEVELS[4] = {
    shots: 11,
    targets: [
      { key: "ik", name: "Ik", color: 16740518, face: 42, x: 420, y: 480, supports: ["base1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 42, x: 560, y: 480, supports: ["base2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 42, x: 700, y: 480, supports: ["base3"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 42, x: 420, y: 350, supports: ["mid1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 42, x: 560, y: 350, supports: ["mid2"] },
      { key: "ik", name: "Ik", color: 16740518, face: 42, x: 700, y: 350, supports: ["mid3"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 42, x: 420, y: 210, supports: ["top1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 42, x: 560, y: 210, supports: ["top2"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 42, x: 700, y: 210, supports: ["top3"] }
    ],
    blocks: [
      { id: "base1", x: 420, y: 526, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 12 },
      { id: "base2", x: 560, y: 526, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 12 },
      { id: "base3", x: 700, y: 526, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 12 },
      { id: "wall1", x: 360, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 12 },
      { id: "wall2", x: 480, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 12 },
      { id: "wall3", x: 500, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 12 },
      { id: "wall4", x: 620, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 12 },
      { id: "wall5", x: 640, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 12 },
      { id: "wall6", x: 760, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 12 },
      { id: "mid1", x: 420, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 12 },
      { id: "mid2", x: 560, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 12 },
      { id: "mid3", x: 700, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 12 },
      { id: "pillar1", x: 360, y: 320, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 12 },
      { id: "pillar2", x: 480, y: 320, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 12 },
      { id: "pillar3", x: 500, y: 320, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 12 },
      { id: "pillar4", x: 620, y: 320, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 12 },
      { id: "pillar5", x: 640, y: 320, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 12 },
      { id: "pillar6", x: 760, y: 320, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 12 },
      { id: "top1", x: 420, y: 250, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 12 },
      { id: "top2", x: 560, y: 250, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 12 },
      { id: "top3", x: 700, y: 250, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 12 }
    ]
  };

  // Level 6 - Extreme Tower Challenge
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

  // Level 7 - Sky Fortress Challenge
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

  // Level 8 - Mega Fortress Challenge
  LEVELS[7] = {
    shots: 14,
    targets: [
      { key: "ik", name: "Ik", color: 16740518, face: 30, x: 390, y: 480, supports: ["base1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 30, x: 530, y: 480, supports: ["base2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 30, x: 670, y: 480, supports: ["base3"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 30, x: 460, y: 350, supports: ["mid1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 30, x: 600, y: 350, supports: ["mid2"] },
      { key: "ik", name: "Ik", color: 16740518, face: 30, x: 740, y: 350, supports: ["mid3"] },
      { key: "ik", name: "Ik", color: 16740518, face: 30, x: 460, y: 220, supports: ["top1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 30, x: 600, y: 220, supports: ["top2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 30, x: 740, y: 220, supports: ["top3"] },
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

  // Level 9 - Double Castle Challenge
  LEVELS[8] = {
    shots: 15,
    targets: [
      { key: "ik", name: "Ik", color: 16740518, face: 28, x: 380, y: 480, supports: ["base1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 28, x: 500, y: 480, supports: ["base2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 28, x: 620, y: 480, supports: ["base3"] },
      { key: "ik", name: "Ik", color: 16740518, face: 28, x: 740, y: 480, supports: ["base4"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 28, x: 440, y: 350, supports: ["mid1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 28, x: 560, y: 350, supports: ["mid2"] },
      { key: "ik", name: "Ik", color: 16740518, face: 28, x: 680, y: 350, supports: ["mid3"] },
      { key: "ik", name: "Ik", color: 16740518, face: 28, x: 440, y: 220, supports: ["top1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 28, x: 560, y: 220, supports: ["top2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 28, x: 680, y: 220, supports: ["top3"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 28, x: 440, y: 90, supports: ["crown1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 28, x: 560, y: 90, supports: ["crown2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 28, x: 680, y: 90, supports: ["crown3"] }
    ],
    blocks: [
      { id: "base1", x: 380, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 16 },
      { id: "base2", x: 500, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 16 },
      { id: "base3", x: 620, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 16 },
      { id: "base4", x: 740, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 16 },
      { id: "wall1", x: 330, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 16 },
      { id: "wall2", x: 430, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 16 },
      { id: "wall3", x: 450, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 16 },
      { id: "wall4", x: 550, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 16 },
      { id: "wall5", x: 570, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 16 },
      { id: "wall6", x: 670, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 16 },
      { id: "wall7", x: 690, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 16 },
      { id: "wall8", x: 790, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 16 },
      { id: "mid1", x: 440, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 16 },
      { id: "mid2", x: 560, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 16 },
      { id: "mid3", x: 680, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 16 },
      { id: "top1", x: 440, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 16 },
      { id: "top2", x: 560, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 16 },
      { id: "top3", x: 680, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 16 },
      { id: "crown1", x: 440, y: 130, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 16 },
      { id: "crown2", x: 560, y: 130, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 16 },
      { id: "crown3", x: 680, y: 130, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 16 },
      { id: "pillar1", x: 400, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 16 },
      { id: "pillar2", x: 520, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 16 },
      { id: "pillar3", x: 640, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 16 },
      { id: "pillar4", x: 760, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 16 }
    ]
  };

  // Level 10 - Ultimate Fortress
  LEVELS[9] = {
    shots: 16,
    targets: [
      { key: "ik", name: "Ik", color: 16740518, face: 26, x: 370, y: 480, supports: ["base1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 26, x: 490, y: 480, supports: ["base2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 26, x: 610, y: 480, supports: ["base3"] },
      { key: "ik", name: "Ik", color: 16740518, face: 26, x: 730, y: 480, supports: ["base4"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 26, x: 430, y: 350, supports: ["mid1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 26, x: 550, y: 350, supports: ["mid2"] },
      { key: "ik", name: "Ik", color: 16740518, face: 26, x: 670, y: 350, supports: ["mid3"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 26, x: 790, y: 350, supports: ["mid4"] },
      { key: "ik", name: "Ik", color: 16740518, face: 26, x: 430, y: 220, supports: ["top1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 26, x: 610, y: 220, supports: ["top2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 26, x: 790, y: 220, supports: ["top3"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 26, x: 430, y: 90, supports: ["crown1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 26, x: 610, y: 90, supports: ["crown2"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 26, x: 790, y: 90, supports: ["crown3"] }
    ],
    blocks: [
      { id: "base1", x: 370, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 18 },
      { id: "base2", x: 490, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 18 },
      { id: "base3", x: 610, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 18 },
      { id: "base4", x: 730, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 18 },
      { id: "wall1", x: 320, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 18 },
      { id: "wall2", x: 420, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 18 },
      { id: "wall3", x: 440, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 18 },
      { id: "wall4", x: 540, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 18 },
      { id: "wall5", x: 560, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 18 },
      { id: "wall6", x: 660, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 18 },
      { id: "wall7", x: 680, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 18 },
      { id: "wall8", x: 780, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 18 },
      { id: "mid1", x: 430, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 18 },
      { id: "mid2", x: 550, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 18 },
      { id: "mid3", x: 670, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 18 },
      { id: "mid4", x: 790, y: 390, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 18 },
      { id: "top1", x: 430, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 18 },
      { id: "top2", x: 610, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 18 },
      { id: "top3", x: 790, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 18 },
      { id: "crown1", x: 430, y: 130, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 18 },
      { id: "crown2", x: 610, y: 130, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 18 },
      { id: "crown3", x: 790, y: 130, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 18 },
      { id: "pillar1", x: 390, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 18 },
      { id: "pillar2", x: 510, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 18 },
      { id: "pillar3", x: 570, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 18 },
      { id: "pillar4", x: 690, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 18 },
      { id: "pillar5", x: 750, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 18 }
    ]
  };

  // Level 11 - Twin Tower Trap
  LEVELS[10] = {
    shots: 17,
    targets: [
      { key: "ik", name: "Ik", color: 16740518, face: 26, x: 350, y: 480, supports: ["Lbase1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 26, x: 450, y: 480, supports: ["Lbase2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 26, x: 350, y: 350, supports: ["Lmid1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 26, x: 450, y: 350, supports: ["Lmid2"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 26, x: 750, y: 480, supports: ["Rbase1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 26, x: 850, y: 480, supports: ["Rbase2"] },
      { key: "ik", name: "Ik", color: 16740518, face: 26, x: 750, y: 350, supports: ["Rmid1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 26, x: 850, y: 350, supports: ["Rmid2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 26, x: 350, y: 220, supports: ["Ltop1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 26, x: 450, y: 220, supports: ["Ltop2"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 26, x: 750, y: 220, supports: ["Rtop1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 26, x: 850, y: 220, supports: ["Rtop2"] },
      { key: "ik", name: "Ik", color: 16740518, face: 26, x: 550, y: 350, supports: ["bridge1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 26, x: 610, y: 220, supports: ["bridge2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 26, x: 670, y: 350, supports: ["bridge3"] }
    ],
    blocks: [
      { id: "Lbase1", x: 350, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 22 },
      { id: "Lbase2", x: 450, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 22 },
      { id: "Lwall1", x: 300, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 22 },
      { id: "Lwall2", x: 500, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 22 },
      { id: "Lmid1", x: 350, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 22 },
      { id: "Lmid2", x: 450, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 22 },
      { id: "Ltop1", x: 350, y: 260, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 22 },
      { id: "Ltop2", x: 450, y: 260, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 22 },
      { id: "Lpillar1", x: 310, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 22 },
      { id: "Lpillar2", x: 490, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 22 },
      { id: "Rbase1", x: 750, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 22 },
      { id: "Rbase2", x: 850, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 22 },
      { id: "Rwall1", x: 700, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 22 },
      { id: "Rwall2", x: 900, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 22 },
      { id: "Rmid1", x: 750, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 22 },
      { id: "Rmid2", x: 850, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 22 },
      { id: "Rtop1", x: 750, y: 260, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 22 },
      { id: "Rtop2", x: 850, y: 260, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 22 },
      { id: "Rpillar1", x: 710, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 22 },
      { id: "Rpillar2", x: 890, y: 180, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 22 },
      { id: "bridge1", x: 550, y: 460, w: 100, h: 16, color: 10053171, edge: 6636321, hp: 12 },
      { id: "bridge2", x: 610, y: 330, w: 100, h: 16, color: 10053171, edge: 6636321, hp: 12 },
      { id: "bridge3", x: 670, y: 460, w: 100, h: 16, color: 10053171, edge: 6636321, hp: 12 },
      { id: "bridgeSupport1", x: 550, y: 410, w: 16, h: 100, color: 10053171, edge: 6636321, hp: 12 },
      { id: "bridgeSupport2", x: 670, y: 410, w: 16, h: 100, color: 10053171, edge: 6636321, hp: 12 }
    ]
  };

  // Level 12 - Mega Pyramid Challenge
  LEVELS[11] = {
    shots: 18,
    targets: [
      { key: "ik", name: "Ik", color: 16740518, face: 24, x: 350, y: 480, supports: ["base1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 24, x: 450, y: 480, supports: ["base2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 24, x: 550, y: 480, supports: ["base3"] },
      { key: "ik", name: "Ik", color: 16740518, face: 24, x: 650, y: 480, supports: ["base4"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 24, x: 750, y: 480, supports: ["base5"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 24, x: 850, y: 480, supports: ["base6"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 24, x: 400, y: 350, supports: ["mid1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 24, x: 500, y: 350, supports: ["mid2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 24, x: 700, y: 350, supports: ["mid3"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 24, x: 800, y: 350, supports: ["mid4"] },
      { key: "ik", name: "Ik", color: 16740518, face: 24, x: 450, y: 220, supports: ["top1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 24, x: 600, y: 220, supports: ["top2"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 24, x: 750, y: 220, supports: ["top3"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 24, x: 500, y: 90, supports: ["crown1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 24, x: 650, y: 90, supports: ["crown2"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 24, x: 600, y: 40, supports: ["crownTop"] }
    ],
    blocks: [
      { id: "base1", x: 350, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
      { id: "base2", x: 450, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
      { id: "base3", x: 550, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
      { id: "base4", x: 650, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
      { id: "base5", x: 750, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
      { id: "base6", x: 850, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
      { id: "wall1", x: 300, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 24 },
      { id: "wall2", x: 900, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 24 },
      { id: "mid1", x: 400, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
      { id: "mid2", x: 500, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
      { id: "mid3", x: 700, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
      { id: "mid4", x: 800, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
      { id: "midWall1", x: 360, y: 330, w: 20, h: 120, color: 8421504, edge: 5263440, hp: 24 },
      { id: "midWall2", x: 540, y: 330, w: 20, h: 120, color: 8421504, edge: 5263440, hp: 24 },
      { id: "midWall3", x: 760, y: 330, w: 20, h: 120, color: 8421504, edge: 5263440, hp: 24 },
      { id: "midWall4", x: 840, y: 330, w: 20, h: 120, color: 8421504, edge: 5263440, hp: 24 },
      { id: "top1", x: 450, y: 260, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
      { id: "top2", x: 600, y: 260, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
      { id: "top3", x: 750, y: 260, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
      { id: "topWall1", x: 420, y: 200, w: 20, h: 120, color: 8421504, edge: 5263440, hp: 24 },
      { id: "topWall2", x: 570, y: 200, w: 20, h: 120, color: 8421504, edge: 5263440, hp: 24 },
      { id: "topWall3", x: 720, y: 200, w: 20, h: 120, color: 8421504, edge: 5263440, hp: 24 },
      { id: "topWall4", x: 870, y: 200, w: 20, h: 120, color: 8421504, edge: 5263440, hp: 24 },
      { id: "crown1", x: 500, y: 130, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
      { id: "crown2", x: 650, y: 130, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 },
      { id: "crownTop", x: 600, y: 60, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 24 }
    ]
  };

  // Level 13 - Hanging Bridge Fortress
  LEVELS[12] = {
    shots: 19,
    targets: [
      { key: "ik", name: "Ik", color: 16740518, face: 23, x: 350, y: 480, supports: ["Lbase1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 23, x: 450, y: 480, supports: ["Lbase2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 23, x: 350, y: 350, supports: ["Lmid1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 23, x: 450, y: 350, supports: ["Lmid2"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 23, x: 400, y: 220, supports: ["Ltop"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 23, x: 750, y: 480, supports: ["Rbase1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 23, x: 850, y: 480, supports: ["Rbase2"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 23, x: 750, y: 350, supports: ["Rmid1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 23, x: 850, y: 350, supports: ["Rmid2"] },
      { key: "ik", name: "Ik", color: 16740518, face: 23, x: 800, y: 220, supports: ["Rtop"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 23, x: 520, y: 440, supports: ["bridge1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 23, x: 610, y: 440, supports: ["bridge2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 23, x: 700, y: 440, supports: ["bridge3"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 23, x: 610, y: 310, supports: ["bridgeTop"] },
      { key: "ik", name: "Ik", color: 16740518, face: 23, x: 550, y: 180, supports: ["crown1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 23, x: 670, y: 180, supports: ["crown2"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 23, x: 610, y: 90, supports: ["crownTop"] }
    ],
    blocks: [
      { id: "Lbase1", x: 350, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 25 },
      { id: "Lbase2", x: 450, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 25 },
      { id: "Lwall1", x: 300, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 25 },
      { id: "Lwall2", x: 500, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 25 },
      { id: "Lmid1", x: 350, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 25 },
      { id: "Lmid2", x: 450, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 25 },
      { id: "Ltop", x: 400, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 25 },
      { id: "Rbase1", x: 750, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 25 },
      { id: "Rbase2", x: 850, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 25 },
      { id: "Rwall1", x: 700, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 25 },
      { id: "Rwall2", x: 900, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 25 },
      { id: "Rmid1", x: 750, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 25 },
      { id: "Rmid2", x: 850, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 25 },
      { id: "Rtop", x: 800, y: 260, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 25 },
      { id: "bridge1", x: 520, y: 480, w: 90, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "bridge2", x: 610, y: 480, w: 90, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "bridge3", x: 700, y: 480, w: 90, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "rope1", x: 540, y: 400, w: 12, h: 90, color: 10053171, edge: 6636321, hp: 14 },
      { id: "rope2", x: 680, y: 400, w: 12, h: 90, color: 10053171, edge: 6636321, hp: 14 },
      { id: "bridgeTop", x: 610, y: 350, w: 140, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "crown1", x: 550, y: 220, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 25 },
      { id: "crown2", x: 670, y: 220, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 25 },
      { id: "crownTop", x: 610, y: 130, w: 120, h: 20, color: 8421504, edge: 5263440, hp: 25 },
      { id: "centerPillar1", x: 530, y: 170, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 25 },
      { id: "centerPillar2", x: 770, y: 170, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 25 }
    ]
  };

  // Level 14 - Diamond Fortress
  LEVELS[13] = {
    shots: 20,
    targets: [
      { key: "ik", name: "Ik", color: 16740518, face: 23, x: 350, y: 480, supports: ["base1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 23, x: 450, y: 480, supports: ["base2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 23, x: 550, y: 480, supports: ["base3"] },
      { key: "ik", name: "Ik", color: 16740518, face: 23, x: 650, y: 480, supports: ["base4"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 23, x: 750, y: 480, supports: ["base5"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 23, x: 850, y: 480, supports: ["base6"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 23, x: 400, y: 350, supports: ["mid1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 23, x: 500, y: 350, supports: ["mid2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 23, x: 600, y: 350, supports: ["mid3"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 23, x: 700, y: 350, supports: ["mid4"] },
      { key: "ik", name: "Ik", color: 16740518, face: 23, x: 800, y: 350, supports: ["mid5"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 23, x: 450, y: 220, supports: ["top1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 23, x: 550, y: 220, supports: ["top2"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 23, x: 650, y: 220, supports: ["top3"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 23, x: 750, y: 220, supports: ["top4"] },
      { key: "ik", name: "Ik", color: 16740518, face: 23, x: 500, y: 90, supports: ["crown1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 23, x: 600, y: 90, supports: ["crown2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 23, x: 700, y: 90, supports: ["crown3"] }
    ],
    blocks: [
      { id: "base1", x: 350, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
      { id: "base2", x: 450, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
      { id: "base3", x: 550, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
      { id: "base4", x: 650, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
      { id: "base5", x: 750, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
      { id: "base6", x: 850, y: 526, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
      { id: "wall1", x: 300, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 26 },
      { id: "wall2", x: 900, y: 460, w: 20, h: 130, color: 8421504, edge: 5263440, hp: 26 },
      { id: "mid1", x: 400, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
      { id: "mid2", x: 500, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
      { id: "mid3", x: 600, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
      { id: "mid4", x: 700, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
      { id: "mid5", x: 800, y: 390, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
      { id: "diag1", x: 350, y: 320, w: 20, h: 140, color: 8421504, edge: 5263440, hp: 26 },
      { id: "diag2", x: 850, y: 320, w: 20, h: 140, color: 8421504, edge: 5263440, hp: 26 },
      { id: "top1", x: 450, y: 260, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
      { id: "top2", x: 550, y: 260, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
      { id: "top3", x: 650, y: 260, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
      { id: "top4", x: 750, y: 260, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
      { id: "crown1", x: 500, y: 130, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
      { id: "crown2", x: 600, y: 130, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
      { id: "crown3", x: 700, y: 130, w: 100, h: 20, color: 8421504, edge: 5263440, hp: 26 },
      { id: "pillar1", x: 480, y: 190, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 26 },
      { id: "pillar2", x: 780, y: 190, w: 20, h: 100, color: 8421504, edge: 5263440, hp: 26 }
    ]
  };

  // Level 15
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
      { id: "base1", x: 370, y: 510, w: 150, h: 20, color: 8421504, edge: 5263440, hp: 24 },
      { id: "base2", x: 570, y: 510, w: 150, h: 20, color: 8421504, edge: 5263440, hp: 24 },
      { id: "base3", x: 770, y: 510, w: 150, h: 20, color: 8421504, edge: 5263440, hp: 24 },
      { id: "pillar1", x: 370, y: 475, w: 18, h: 50, color: 10053171, edge: 6636321, hp: 13 },
      { id: "pillar2", x: 570, y: 475, w: 18, h: 50, color: 10053171, edge: 6636321, hp: 13 },
      { id: "pillar3", x: 770, y: 475, w: 18, h: 50, color: 10053171, edge: 6636321, hp: 13 },
      { id: "shelf1", x: 370, y: 490, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },
      { id: "shelf2", x: 570, y: 490, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },
      { id: "shelf3", x: 770, y: 490, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },
      { id: "wall1", x: 420, y: 435, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 20 },
      { id: "wall2", x: 670, y: 435, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 20 },
      { id: "shelf4", x: 420, y: 410, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },
      { id: "shelf5", x: 670, y: 410, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },
      { id: "cross1", x: 545, y: 365, w: 260, h: 18, color: 8421504, edge: 5263440, hp: 23 },
      { id: "shelf6", x: 520, y: 330, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },
      { id: "shelf7", x: 620, y: 330, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },
      { id: "pillar4", x: 470, y: 285, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
      { id: "pillar5", x: 720, y: 285, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
      { id: "shelf8", x: 470, y: 250, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },
      { id: "shelf9", x: 720, y: 250, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },
      { id: "top1", x: 620, y: 190, w: 220, h: 18, color: 8421504, edge: 5263440, hp: 24 },
      { id: "shelf10", x: 620, y: 170, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },
      { id: "brace1", x: 320, y: 430, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
      { id: "brace2", x: 820, y: 430, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 }
    ]
  };

  // Level 16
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
      { id: "leftBase", x: 395, y: 510, w: 180, h: 20, color: 8421504, edge: 5263440, hp: 24 },
      { id: "leftWall1", x: 325, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 20 },
      { id: "leftWall2", x: 465, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 20 },
      { id: "leftShelf1", x: 395, y: 490, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 13 },
      { id: "leftPillar", x: 395, y: 385, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
      { id: "leftShelf2", x: 395, y: 400, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 13 },
      { id: "rightBase", x: 805, y: 510, w: 180, h: 20, color: 8421504, edge: 5263440, hp: 24 },
      { id: "rightWall1", x: 735, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 20 },
      { id: "rightWall2", x: 875, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 20 },
      { id: "rightShelf1", x: 805, y: 490, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 13 },
      { id: "rightPillar", x: 805, y: 385, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
      { id: "rightShelf2", x: 805, y: 400, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 13 },
      { id: "bridge1", x: 600, y: 345, w: 430, h: 18, color: 8421504, edge: 5263440, hp: 25 },
      { id: "bridgeSupport1", x: 470, y: 365, w: 18, h: 60, color: 10053171, edge: 6636321, hp: 13 },
      { id: "bridgeSupport2", x: 730, y: 365, w: 18, h: 60, color: 10053171, edge: 6636321, hp: 13 },
      { id: "centerPillar1", x: 495, y: 280, w: 18, h: 130, color: 8421504, edge: 5263440, hp: 22 },
      { id: "centerPillar2", x: 695, y: 280, w: 18, h: 130, color: 8421504, edge: 5263440, hp: 22 },
      { id: "centerShelf1", x: 595, y: 310, w: 230, h: 18, color: 10053171, edge: 6636321, hp: 14 },
      { id: "centerPillar3", x: 545, y: 190, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
      { id: "centerPillar4", x: 645, y: 190, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
      { id: "centerShelf2", x: 595, y: 220, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },
      { id: "topPillar1", x: 495, y: 100, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
      { id: "topPillar2", x: 695, y: 100, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
      { id: "topShelf", x: 595, y: 130, w: 230, h: 18, color: 10053171, edge: 6636321, hp: 14 }
    ]
  };

  // Level 17
  LEVELS[16] = {
    shots: 23,
    targets: [
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 325, y: 465, supports: ["leftShelf1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 375, y: 465, supports: ["leftShelf1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 425, y: 465, supports: ["leftShelf1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 375, y: 375, supports: ["leftShelf2"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 425, y: 375, supports: ["leftShelf2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 555, y: 465, supports: ["middleShelf1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 605, y: 465, supports: ["middleShelf1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 655, y: 465, supports: ["middleShelf1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 580, y: 375, supports: ["middleShelf2"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 630, y: 375, supports: ["middleShelf2"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 785, y: 465, supports: ["rightShelf1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 835, y: 465, supports: ["rightShelf1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 885, y: 465, supports: ["rightShelf1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 835, y: 375, supports: ["rightShelf2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 885, y: 375, supports: ["rightShelf2"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 455, y: 275, supports: ["upperShelf1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 505, y: 275, supports: ["upperShelf1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 555, y: 275, supports: ["upperShelf1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 655, y: 275, supports: ["upperShelf2"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 705, y: 275, supports: ["upperShelf2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 555, y: 165, supports: ["crownShelf"] }
    ],
    blocks: [
      { id: "leftBase", x: 375, y: 510, w: 180, h: 20, color: 8421504, edge: 5263440, hp: 24 },
      { id: "leftWall1", x: 305, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 20 },
      { id: "leftWall2", x: 445, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 20 },
      { id: "leftShelf1", x: 375, y: 490, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 13 },
      { id: "leftPillar", x: 375, y: 385, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
      { id: "leftShelf2", x: 400, y: 400, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 13 },
      { id: "middleBase", x: 605, y: 510, w: 180, h: 20, color: 8421504, edge: 5263440, hp: 24 },
      { id: "middleWall1", x: 535, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 20 },
      { id: "middleWall2", x: 675, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 20 },
      { id: "middleShelf1", x: 605, y: 490, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 13 },
      { id: "middlePillar", x: 605, y: 385, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
      { id: "middleShelf2", x: 605, y: 400, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 13 },
      { id: "rightBase", x: 835, y: 510, w: 180, h: 20, color: 8421504, edge: 5263440, hp: 24 },
      { id: "rightWall1", x: 765, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 20 },
      { id: "rightWall2", x: 905, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 20 },
      { id: "rightShelf1", x: 835, y: 490, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 13 },
      { id: "rightPillar", x: 835, y: 385, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
      { id: "rightShelf2", x: 835, y: 400, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 13 },
      { id: "bridgeLeft", x: 490, y: 350, w: 160, h: 18, color: 8421504, edge: 5263440, hp: 23 },
      { id: "bridgeRight", x: 720, y: 350, w: 160, h: 18, color: 8421504, edge: 5263440, hp: 23 },
      { id: "upperPillar1", x: 455, y: 290, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
      { id: "upperPillar2", x: 705, y: 290, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
      { id: "upperShelf1", x: 505, y: 310, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },
      { id: "upperShelf2", x: 705, y: 310, w: 130, h: 16, color: 10053171, edge: 6636321, hp: 13 },
      { id: "crownPillar1", x: 505, y: 185, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
      { id: "crownPillar2", x: 605, y: 185, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 20 },
      { id: "crownShelf", x: 555, y: 205, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 13 }
    ]
  };

  // Level 18
  LEVELS[17] = {
    shots: 24,
    targets: [
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 325, y: 465, supports: ["leftShelf1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 375, y: 465, supports: ["leftShelf1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 425, y: 465, supports: ["leftShelf1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 375, y: 375, supports: ["leftShelf2"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 425, y: 375, supports: ["leftShelf2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 515, y: 465, supports: ["gateShelf1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 565, y: 465, supports: ["gateShelf1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 615, y: 465, supports: ["gateShelf1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 665, y: 465, supports: ["gateShelf1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 755, y: 465, supports: ["rightShelf1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 805, y: 465, supports: ["rightShelf1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 855, y: 465, supports: ["rightShelf1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 805, y: 375, supports: ["rightShelf2"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 855, y: 375, supports: ["rightShelf2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 425, y: 275, supports: ["upperShelf1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 475, y: 275, supports: ["upperShelf1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 525, y: 275, supports: ["upperShelf1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 675, y: 275, supports: ["upperShelf2"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 725, y: 275, supports: ["upperShelf2"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 775, y: 275, supports: ["upperShelf2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 555, y: 165, supports: ["crownShelf"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 605, y: 165, supports: ["crownShelf"] }
    ],
    blocks: [
      { id: "leftBase", x: 375, y: 510, w: 180, h: 20, color: 8421504, edge: 5263440, hp: 25 },
      { id: "leftWall1", x: 305, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 21 },
      { id: "leftWall2", x: 445, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 21 },
      { id: "leftShelf1", x: 375, y: 490, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "leftPillar", x: 375, y: 385, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
      { id: "leftShelf2", x: 400, y: 400, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "gateBase", x: 590, y: 510, w: 260, h: 20, color: 8421504, edge: 5263440, hp: 26 },
      { id: "gateWall1", x: 495, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 21 },
      { id: "gateWall2", x: 685, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 21 },
      { id: "gateShelf1", x: 590, y: 490, w: 200, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "rightBase", x: 805, y: 510, w: 180, h: 20, color: 8421504, edge: 5263440, hp: 25 },
      { id: "rightWall1", x: 735, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 21 },
      { id: "rightWall2", x: 875, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 21 },
      { id: "rightShelf1", x: 805, y: 490, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "rightPillar", x: 805, y: 385, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
      { id: "rightShelf2", x: 830, y: 400, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "roofLeft", x: 400, y: 335, w: 180, h: 18, color: 8421504, edge: 5263440, hp: 24 },
      { id: "roofRight", x: 780, y: 335, w: 180, h: 18, color: 8421504, edge: 5263440, hp: 24 },
      { id: "upperPillar1", x: 425, y: 290, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
      { id: "upperPillar2", x: 775, y: 290, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
      { id: "upperShelf1", x: 475, y: 310, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "upperShelf2", x: 725, y: 310, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "crownPillar1", x: 525, y: 185, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
      { id: "crownPillar2", x: 635, y: 185, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
      { id: "crownShelf", x: 580, y: 205, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 }
    ]
  };

  // Level 19
  LEVELS[18] = {
    shots: 25,
    targets: [
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 325, y: 465, supports: ["leftShelf1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 375, y: 465, supports: ["leftShelf1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 425, y: 465, supports: ["leftShelf1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 775, y: 465, supports: ["rightShelf1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 825, y: 465, supports: ["rightShelf1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 875, y: 465, supports: ["rightShelf1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 525, y: 465, supports: ["centerShelf1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 575, y: 465, supports: ["centerShelf1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 625, y: 465, supports: ["centerShelf1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 375, y: 365, supports: ["leftShelf2"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 425, y: 365, supports: ["leftShelf2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 825, y: 365, supports: ["rightShelf2"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 875, y: 365, supports: ["rightShelf2"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 525, y: 355, supports: ["centerShelf2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 575, y: 355, supports: ["centerShelf2"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 625, y: 355, supports: ["centerShelf2"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 425, y: 255, supports: ["upperShelf1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 475, y: 255, supports: ["upperShelf1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 725, y: 255, supports: ["upperShelf2"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 775, y: 255, supports: ["upperShelf2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 525, y: 155, supports: ["crownShelf"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 575, y: 155, supports: ["crownShelf"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 625, y: 155, supports: ["crownShelf"] }
    ],
    blocks: [
      { id: "leftBase", x: 375, y: 510, w: 180, h: 20, color: 8421504, edge: 5263440, hp: 25 },
      { id: "centerBase", x: 575, y: 510, w: 180, h: 20, color: 8421504, edge: 5263440, hp: 25 },
      { id: "rightBase", x: 825, y: 510, w: 180, h: 20, color: 8421504, edge: 5263440, hp: 25 },
      { id: "leftWall1", x: 305, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 21 },
      { id: "leftWall2", x: 445, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 21 },
      { id: "leftShelf1", x: 375, y: 490, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "centerWall1", x: 505, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 21 },
      { id: "centerWall2", x: 645, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 21 },
      { id: "centerShelf1", x: 575, y: 490, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "rightWall1", x: 755, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 21 },
      { id: "rightWall2", x: 895, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 21 },
      { id: "rightShelf1", x: 825, y: 490, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "leftPillar", x: 375, y: 390, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
      { id: "leftShelf2", x: 400, y: 390, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "rightPillar", x: 825, y: 390, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
      { id: "rightShelf2", x: 850, y: 390, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "centerPillar1", x: 525, y: 390, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
      { id: "centerPillar2", x: 625, y: 390, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
      { id: "centerShelf2", x: 575, y: 380, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "crossBeam1", x: 575, y: 310, w: 480, h: 18, color: 8421504, edge: 5263440, hp: 25 },
      { id: "crossBeam2", x: 575, y: 275, w: 18, h: 100, color: 10053171, edge: 6636321, hp: 14 },
      { id: "upperPillar1", x: 425, y: 290, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
      { id: "upperPillar2", x: 775, y: 290, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
      { id: "upperShelf1", x: 475, y: 290, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "upperShelf2", x: 775, y: 290, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "crownPillar1", x: 525, y: 185, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
      { id: "crownPillar2", x: 625, y: 185, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 21 },
      { id: "crownShelf", x: 575, y: 195, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 }
    ]
  };

  // Level 20
  LEVELS[19] = {
    shots: 26,
    targets: [
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 305, y: 465, supports: ["leftShelf1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 355, y: 465, supports: ["leftShelf1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 405, y: 465, supports: ["leftShelf1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 355, y: 365, supports: ["leftShelf2"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 405, y: 365, supports: ["leftShelf2"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 795, y: 465, supports: ["rightShelf1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 845, y: 465, supports: ["rightShelf1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 895, y: 465, supports: ["rightShelf1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 795, y: 365, supports: ["rightShelf2"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 845, y: 365, supports: ["rightShelf2"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 505, y: 465, supports: ["centerShelf1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 555, y: 465, supports: ["centerShelf1"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 605, y: 465, supports: ["centerShelf1"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 655, y: 465, supports: ["centerShelf1"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 505, y: 285, supports: ["middleShelf"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 555, y: 285, supports: ["middleShelf"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 605, y: 285, supports: ["middleShelf"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 655, y: 285, supports: ["middleShelf"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 405, y: 195, supports: ["upperLeftShelf"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 455, y: 195, supports: ["upperLeftShelf"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 745, y: 195, supports: ["upperRightShelf"] },
      { key: "ik", name: "Ik", color: 16740518, face: 21, x: 795, y: 195, supports: ["upperRightShelf"] },
      { key: "biku", name: "Biku Pal", color: 7064575, face: 21, x: 505, y: 105, supports: ["bossShelf"] },
      { key: "vikash", name: "Vikash Babu", color: 16765503, face: 21, x: 555, y: 105, supports: ["bossShelf"] }
    ],
    blocks: [
      { id: "leftBase", x: 355, y: 510, w: 190, h: 20, color: 8421504, edge: 5263440, hp: 26 },
      { id: "leftWall1", x: 275, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 22 },
      { id: "leftWall2", x: 435, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 22 },
      { id: "leftShelf1", x: 355, y: 490, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "leftPillar", x: 355, y: 385, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 22 },
      { id: "leftShelf2", x: 380, y: 390, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "rightBase", x: 845, y: 510, w: 190, h: 20, color: 8421504, edge: 5263440, hp: 26 },
      { id: "rightWall1", x: 765, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 22 },
      { id: "rightWall2", x: 925, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 22 },
      { id: "rightShelf1", x: 845, y: 490, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "rightPillar", x: 845, y: 385, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 22 },
      { id: "rightShelf2", x: 820, y: 390, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "centerBase", x: 580, y: 510, w: 300, h: 20, color: 8421504, edge: 5263440, hp: 28 },
      { id: "centerWall1", x: 475, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 23 },
      { id: "centerWall2", x: 685, y: 455, w: 18, h: 110, color: 8421504, edge: 5263440, hp: 23 },
      { id: "centerShelf1", x: 580, y: 490, w: 240, h: 16, color: 10053171, edge: 6636321, hp: 15 },
      { id: "leftBridge", x: 455, y: 425, w: 180, h: 18, color: 8421504, edge: 5263440, hp: 24 },
      { id: "rightBridge", x: 705, y: 425, w: 180, h: 18, color: 8421504, edge: 5263440, hp: 24 },
      { id: "middlePillar1", x: 505, y: 320, w: 18, h: 180, color: 8421504, edge: 5263440, hp: 24 },
      { id: "middlePillar2", x: 655, y: 320, w: 18, h: 180, color: 8421504, edge: 5263440, hp: 24 },
      { id: "middleShelf", x: 580, y: 310, w: 220, h: 18, color: 10053171, edge: 6636321, hp: 15 },
      { id: "upperLeftPillar", x: 405, y: 225, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 22 },
      { id: "upperLeftShelf", x: 430, y: 220, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "upperRightPillar", x: 795, y: 225, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 22 },
      { id: "upperRightShelf", x: 770, y: 220, w: 150, h: 16, color: 10053171, edge: 6636321, hp: 14 },
      { id: "bossPillar1", x: 505, y: 135, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 24 },
      { id: "bossPillar2", x: 605, y: 135, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 24 },
      { id: "bossShelf", x: 555, y: 130, w: 150, h: 18, color: 10053171, edge: 6636321, hp: 16 },
      { id: "crownBrace1", x: 455, y: 160, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 22 },
      { id: "crownBrace2", x: 655, y: 160, w: 18, h: 100, color: 8421504, edge: 5263440, hp: 22 }
    ]
  };

  global.LEVELS = LEVELS;
  global.LEVEL_THEMES = LEVEL_THEMES;
  global.getThemeForLevel = getThemeForLevel;
  global.getLevelName = getLevelName;
})(window);
