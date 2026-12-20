import * as THREE from 'three';

function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = true,
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

// Deterministic pseudo-random helper for crisp reproducible textures
function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export interface ZooTexturePack {
  grass: THREE.CanvasTexture;
  grassBump: THREE.CanvasTexture;
  cobble: THREE.CanvasTexture;
  cobbleBump: THREE.CanvasTexture;
  wood: THREE.CanvasTexture;
  bark: THREE.CanvasTexture;
  barkBump: THREE.CanvasTexture;
  stone: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  rock: THREE.CanvasTexture;
  rockBump: THREE.CanvasTexture;
  sand: THREE.CanvasTexture;
  water: THREE.CanvasTexture;
  elephantSkin: THREE.CanvasTexture;
  elephantBump: THREE.CanvasTexture;
  giraffe: THREE.CanvasTexture;
  tiger: THREE.CanvasTexture;
  furBump: THREE.CanvasTexture;
  deer: THREE.CanvasTexture;
  horseCoat: THREE.CanvasTexture;
  rabbitFur: THREE.CanvasTexture;
  foliage: THREE.CanvasTexture;
  signBoard: THREE.CanvasTexture;
  sky: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  zone1Sign: THREE.CanvasTexture;
  zone2Sign: THREE.CanvasTexture;
  zone3Sign: THREE.CanvasTexture;
  dispose: () => void;
}

function makeRealisticSignTexture(
  title: string,
  subtitle: string,
  bgTop: string,
  bgBot: string,
  trimHex: string,
  textHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(1024, 256);
  const rand = seededRandom(title.length * 91);

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 256);

  // Fine hardwood grain
  for (let i = 0; i < 60; i++) {
    const y = i * 4.4;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(0,0,0,0.12)' : 'rgba(255,235,205,0.06)';
    ctx.lineWidth = 1.5 + rand() * 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(320, y + (rand() - 0.5) * 10, 680, y + (rand() - 0.5) * 10, 1024, y);
    ctx.stroke();
  }

  // Brushed brass outer inlay border
  ctx.strokeStyle = trimHex;
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 988, 220);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, 968, 200);

  // Brass corner rivets
  ctx.fillStyle = trimHex;
  [
    [46, 46],
    [978, 46],
    [46, 210],
    [978, 210],
  ].forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 62px Outfit, Georgia, serif';
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillText(title, 514, subtitle ? 108 : 132);
  ctx.fillStyle = textHex;
  ctx.fillText(title, 512, subtitle ? 104 : 128);

  if (subtitle) {
    ctx.font = '600 30px Plus Jakarta Sans, Arial, sans-serif';
    ctx.fillStyle = '#E7E0CE';
    ctx.fillText(subtitle, 512, 178);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

export function createZooTextures(maxAnisotropy = 4): ZooTexturePack {
  const rand = seededRandom(2026);

  // 1. Realistic sunlit tropical zoo grass & bump
  const [grassC, gCtx] = createCanvas(512, 512);
  const [grassBC, gbCtx] = createCanvas(512, 512);
  gCtx.fillStyle = '#568B39';
  gCtx.fillRect(0, 0, 512, 512);
  gbCtx.fillStyle = '#7A7A7A';
  gbCtx.fillRect(0, 0, 512, 512);

  // Patchy sunlit organic grass/clover variations
  for (let i = 0; i < 420; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 10 + rand() * 28;
    const colors = ['#4B7E30', '#609840', '#70A64B', '#678E41', '#538637'];
    gCtx.fillStyle = colors[Math.floor(rand() * colors.length)];
    gCtx.globalAlpha = 0.24;
    gCtx.beginPath();
    gCtx.arc(x, y, r, 0, Math.PI * 2);
    gCtx.fill();
  }
  // Fine individual grass blades
  gCtx.globalAlpha = 0.55;
  gbCtx.globalAlpha = 0.45;
  for (let i = 0; i < 4500; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const ang = rand() * Math.PI * 2;
    const len = 3 + rand() * 8;
    gCtx.strokeStyle = rand() > 0.3 ? '#77B04E' : rand() > 0.5 ? '#43702B' : '#95C25C';
    gCtx.lineWidth = 1.1;
    gCtx.beginPath();
    gCtx.moveTo(x, y);
    gCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    gCtx.stroke();

    gbCtx.strokeStyle = rand() > 0.5 ? '#C5C5C5' : '#404040';
    gbCtx.lineWidth = 1.2;
    gbCtx.beginPath();
    gbCtx.moveTo(x, y);
    gbCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    gbCtx.stroke();
  }
  gCtx.globalAlpha = 1;
  gbCtx.globalAlpha = 1;
  const grass = finalizeTexture(grassC, 24, 24, true, maxAnisotropy);
  const grassBump = finalizeTexture(grassBC, 24, 24, false, maxAnisotropy);

  // 2. Weathered sandstone/granite cobblestone path & mortar bump
  const [cobC, cCtx] = createCanvas(512, 512);
  const [cobBC, cbCtx] = createCanvas(512, 512);
  cCtx.fillStyle = '#6D6557';
  cCtx.fillRect(0, 0, 512, 512);
  cbCtx.fillStyle = '#222222';
  cbCtx.fillRect(0, 0, 512, 512);

  const stoneTones = ['#B5A996', '#A79B88', '#C0B5A3', '#9D917E', '#B1A490'];
  const rows = 8;
  const rH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const off = r % 2 === 0 ? 0 : 42;
    for (let c = -1; c <= 6; c++) {
      const w = 512 / 6 - 9;
      const h = rH - 9;
      const x = c * (512 / 6) + off + 4.5 + (rand() - 0.5) * 3;
      const y = r * rH + 4.5 + (rand() - 0.5) * 2;
      cCtx.fillStyle = stoneTones[Math.floor(rand() * stoneTones.length)];
      cCtx.beginPath();
      cCtx.roundRect(x, y, w, h, 8);
      cCtx.fill();

      // Subtle mineral speckle
      for (let s = 0; s < 14; s++) {
        cCtx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(30,25,20,0.16)';
        cCtx.fillRect(x + rand() * w, y + rand() * h, 2.5, 2.5);
      }

      cbCtx.fillStyle = `rgb(${180 + Math.floor(rand() * 55)},${180 + Math.floor(rand() * 55)},${180 + Math.floor(rand() * 55)})`;
      cbCtx.beginPath();
      cbCtx.roundRect(x + 2, y + 2, w - 4, h - 4, 7);
      cbCtx.fill();
    }
  }
  const cobble = finalizeTexture(cobC, 2, 10, true, maxAnisotropy);
  const cobbleBump = finalizeTexture(cobBC, 2, 10, false, maxAnisotropy);

  // 3. Natural teak timber grain
  const [woodC, wCtx] = createCanvas(256, 256);
  wCtx.fillStyle = '#5C4028';
  wCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) {
    const y = i * 2.9;
    wCtx.strokeStyle = i % 3 === 0 ? 'rgba(32,19,10,0.34)' : 'rgba(138,98,60,0.22)';
    wCtx.lineWidth = 1 + rand() * 2.5;
    wCtx.beginPath();
    wCtx.moveTo(0, y);
    wCtx.bezierCurveTo(80, y + (rand() - 0.5) * 6, 170, y + (rand() - 0.5) * 6, 256, y);
    wCtx.stroke();
  }
  const wood = finalizeTexture(woodC, 1, 2, true, maxAnisotropy);

  // 4. Deep furrowed realistic tree bark & bump
  const [barkC, bkCtx] = createCanvas(256, 512);
  const [barkBC, bkbCtx] = createCanvas(256, 512);
  bkCtx.fillStyle = '#4B3929';
  bkCtx.fillRect(0, 0, 256, 512);
  bkbCtx.fillStyle = '#707070';
  bkbCtx.fillRect(0, 0, 256, 512);
  for (let x = 0; x < 256; x += 6) {
    const dark = rand() > 0.45;
    bkCtx.strokeStyle = dark ? '#2D2117' : '#654F3B';
    bkCtx.lineWidth = 2 + rand() * 4;
    bkCtx.beginPath();
    bkCtx.moveTo(x, 0);
    for (let y = 0; y <= 512; y += 32) {
      bkCtx.lineTo(x + (rand() - 0.5) * 5, y);
    }
    bkCtx.stroke();

    bkbCtx.strokeStyle = dark ? '#262626' : '#C8C8C8';
    bkbCtx.lineWidth = 3 + rand() * 3;
    bkbCtx.beginPath();
    bkbCtx.moveTo(x, 0);
    for (let y = 0; y <= 512; y += 32) {
      bkbCtx.lineTo(x + (rand() - 0.5) * 5, y);
    }
    bkbCtx.stroke();
  }
  const bark = finalizeTexture(barkC, 2, 2, true, maxAnisotropy);
  const barkBump = finalizeTexture(barkBC, 2, 2, false, maxAnisotropy);

  // 5. Realistic carved limestone masonry for pillars & walls
  const [stoneC, stCtx] = createCanvas(512, 512);
  const [stoneBC, stbCtx] = createCanvas(512, 512);
  stCtx.fillStyle = '#6E695E';
  stCtx.fillRect(0, 0, 512, 512);
  stbCtx.fillStyle = '#252525';
  stbCtx.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 6; r++) {
    const h = 512 / 6;
    const off = r % 2 === 0 ? 0 : 64;
    for (let c = -1; c < 5; c++) {
      const x = c * 128 + off + 4;
      const y = r * h + 4;
      const shade = 152 + Math.floor((rand() - 0.5) * 28);
      stCtx.fillStyle = `rgb(${shade + 10}, ${shade + 4}, ${shade - 10})`;
      stCtx.fillRect(x, y, 120, h - 8);
      for (let d = 0; d < 28; d++) {
        stCtx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.09)' : 'rgba(25,22,18,0.12)';
        stCtx.fillRect(x + rand() * 120, y + rand() * (h - 8), 3, 3);
      }
      stbCtx.fillStyle = '#D4D4D4';
      stbCtx.fillRect(x + 2, y + 2, 116, h - 12);
    }
  }
  const stone = finalizeTexture(stoneC, 1, 2, true, maxAnisotropy);
  const stoneBump = finalizeTexture(stoneBC, 1, 2, false, maxAnisotropy);

  // 6. Stratified natural boulder rock & bump
  const [rockC, rkCtx] = createCanvas(512, 512);
  const [rockBC, rkbCtx] = createCanvas(512, 512);
  rkCtx.fillStyle = '#6A655C';
  rkCtx.fillRect(0, 0, 512, 512);
  rkbCtx.fillStyle = '#808080';
  rkbCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 65; i++) {
    const y = rand() * 512;
    const h = 8 + rand() * 28;
    rkCtx.fillStyle = i % 3 === 0 ? 'rgba(84,96,70,0.22)' : i % 2 === 0 ? 'rgba(42,39,35,0.28)' : 'rgba(145,136,120,0.25)';
    rkCtx.fillRect(0, y, 512, h);
    rkbCtx.fillStyle = i % 2 === 0 ? 'rgba(200,200,200,0.28)' : 'rgba(45,45,45,0.32)';
    rkbCtx.fillRect(0, y, 512, h);
  }
  for (let i = 0; i < 1600; i++) {
    rkCtx.fillStyle = rand() > 0.5 ? 'rgba(255,250,240,0.08)' : 'rgba(20,18,16,0.16)';
    rkCtx.fillRect(rand() * 512, rand() * 512, 2 + rand() * 5, 2 + rand() * 4);
  }
  const rock = finalizeTexture(rockC, 2, 2, true, maxAnisotropy);
  const rockBump = finalizeTexture(rockBC, 2, 2, false, maxAnisotropy);

  // 7. Realistic earthy river sand
  const [sandC, sdCtx] = createCanvas(512, 512);
  sdCtx.fillStyle = '#C6AE87';
  sdCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3200; i++) {
    sdCtx.fillStyle = rand() > 0.5 ? '#D5BF99' : '#AE946C';
    sdCtx.globalAlpha = 0.35;
    sdCtx.fillRect(rand() * 512, rand() * 512, 3, 2);
  }
  sdCtx.globalAlpha = 1;
  const sand = finalizeTexture(sandC, 3, 3, true, maxAnisotropy);

  // 8. Natural deep turquoise-teal pool water caustics
  const [watC, waCtx] = createCanvas(512, 512);
  waCtx.fillStyle = '#1D6B7C';
  waCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 65; i++) {
    waCtx.strokeStyle = 'rgba(185,235,245,0.2)';
    waCtx.lineWidth = 2 + rand() * 3;
    waCtx.beginPath();
    waCtx.ellipse(rand() * 512, rand() * 512, 18 + rand() * 46, 8 + rand() * 18, rand() * Math.PI, 0, Math.PI * 2);
    waCtx.stroke();
  }
  const water = finalizeTexture(watC, 2, 2, true, maxAnisotropy);

  // 9. Realistic wrinkled elephant hide & deep crease bump map
  const [elC, elCtx] = createCanvas(512, 512);
  const [elBC, elbCtx] = createCanvas(512, 512);
  elCtx.fillStyle = '#6E6B66';
  elCtx.fillRect(0, 0, 512, 512);
  elbCtx.fillStyle = '#909090';
  elbCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 140; i++) {
    const y = rand() * 512;
    elCtx.strokeStyle = i % 2 === 0 ? 'rgba(40,38,35,0.34)' : 'rgba(145,138,128,0.22)';
    elCtx.lineWidth = 1.5 + rand() * 3;
    elCtx.beginPath();
    elCtx.moveTo(0, y);
    elCtx.bezierCurveTo(140, y + (rand() - 0.5) * 18, 360, y + (rand() - 0.5) * 18, 512, y);
    elCtx.stroke();

    elbCtx.strokeStyle = i % 2 === 0 ? '#282828' : '#E0E0E0';
    elbCtx.lineWidth = 2 + rand() * 2.5;
    elbCtx.beginPath();
    elbCtx.moveTo(0, y);
    elbCtx.bezierCurveTo(140, y + (rand() - 0.5) * 18, 360, y + (rand() - 0.5) * 18, 512, y);
    elbCtx.stroke();
  }
  for (let i = 0; i < 2000; i++) {
    elCtx.fillStyle = rand() > 0.5 ? 'rgba(165,148,125,0.12)' : 'rgba(40,38,35,0.15)';
    elCtx.fillRect(rand() * 512, rand() * 512, 2, 2);
  }
  const elephantSkin = finalizeTexture(elC, 2, 2, true, maxAnisotropy);
  const elephantBump = finalizeTexture(elBC, 2, 2, false, maxAnisotropy);

  // 10. Fine directional fur bump map (shared by Tiger, Deer, Horse, Rabbit)
  const [fbC, fbCtx] = createCanvas(256, 256);
  fbCtx.fillStyle = '#808080';
  fbCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5500; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    fbCtx.strokeStyle = rand() > 0.5 ? 'rgba(235,235,235,0.4)' : 'rgba(30,30,30,0.4)';
    fbCtx.lineWidth = 1;
    fbCtx.beginPath();
    fbCtx.moveTo(x, y);
    fbCtx.lineTo(x + (rand() - 0.5) * 2, y + 6 + rand() * 5);
    fbCtx.stroke();
  }
  const furBump = finalizeTexture(fbC, 3, 3, false, maxAnisotropy);

  // 11. Realistic reticulated giraffe coat (organic polygonal patches)
  const [girC, giCtx] = createCanvas(512, 512);
  giCtx.fillStyle = '#D9BE94';
  giCtx.fillRect(0, 0, 512, 512);
  const centers: [number, number][] = [];
  for (let i = 0; i < 42; i++) {
    centers.push([rand() * 512, rand() * 512]);
  }
  // Simple Voronoi-style patch coloring
  const step = 6;
  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      let d1 = 1e9;
      let d2 = 1e9;
      let best = 0;
      for (let i = 0; i < centers.length; i++) {
        const dx = Math.min(Math.abs(x - centers[i][0]), 512 - Math.abs(x - centers[i][0]));
        const dy = Math.min(Math.abs(y - centers[i][1]), 512 - Math.abs(y - centers[i][1]));
        const d = Math.hypot(dx, dy);
        if (d < d1) {
          d2 = d1;
          d1 = d;
          best = i;
        } else if (d < d2) {
          d2 = d;
        }
      }
      if (d2 - d1 > 6.5) {
        giCtx.fillStyle = best % 3 === 0 ? '#7D4B24' : best % 2 === 0 ? '#8B5529' : '#6F401C';
        giCtx.fillRect(x, y, step, step);
      }
    }
  }
  const giraffe = finalizeTexture(girC, 1, 1, true, maxAnisotropy);

  // 12. Realistic tiger striped fur (natural tawny amber + charcoal hair strokes)
  const [tigC, tiCtx] = createCanvas(512, 512);
  tiCtx.fillStyle = '#B86A28';
  tiCtx.fillRect(0, 0, 512, 512);
  // Subtle cream underbelly gradient along bottom
  const bellyGrad = tiCtx.createLinearGradient(0, 0, 0, 512);
  bellyGrad.addColorStop(0, '#9E541C');
  bellyGrad.addColorStop(0.55, '#C47730');
  bellyGrad.addColorStop(1, '#E6D6BE');
  tiCtx.fillStyle = bellyGrad;
  tiCtx.fillRect(0, 0, 512, 512);
  // Natural irregular tiger stripes
  tiCtx.fillStyle = '#1D1510';
  for (let x = 18; x < 512; x += 38) {
    const w = 8 + rand() * 8;
    tiCtx.beginPath();
    tiCtx.moveTo(x, 0);
    tiCtx.quadraticCurveTo(x + (rand() - 0.5) * 32, 160, x + (rand() - 0.5) * 18, 340);
    tiCtx.lineTo(x + w * 0.4, 480);
    tiCtx.lineTo(x + w, 340);
    tiCtx.quadraticCurveTo(x + w + (rand() - 0.5) * 28, 160, x + w, 0);
    tiCtx.closePath();
    tiCtx.fill();
  }
  // Fine fur hair overlay
  for (let i = 0; i < 3500; i++) {
    tiCtx.strokeStyle = rand() > 0.5 ? 'rgba(255,225,180,0.16)' : 'rgba(20,12,8,0.18)';
    tiCtx.lineWidth = 1;
    const fx = rand() * 512;
    const fy = rand() * 512;
    tiCtx.beginPath();
    tiCtx.moveTo(fx, fy);
    tiCtx.lineTo(fx + 5, fy + 2);
    tiCtx.stroke();
  }
  const tiger = finalizeTexture(tigC, 1, 1, true, maxAnisotropy);

  // 13. Realistic spotted deer coat
  const [deerC, drCtx] = createCanvas(512, 512);
  drCtx.fillStyle = '#8F6039';
  drCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3000; i++) {
    drCtx.fillStyle = rand() > 0.5 ? 'rgba(180,130,85,0.2)' : 'rgba(65,40,22,0.2)';
    drCtx.fillRect(rand() * 512, rand() * 512, 4, 2);
  }
  for (let i = 0; i < 48; i++) {
    drCtx.fillStyle = 'rgba(232,216,188,0.78)';
    drCtx.beginPath();
    drCtx.ellipse(rand() * 512, 70 + rand() * 340, 7 + rand() * 5, 5 + rand() * 4, 0.2, 0, Math.PI * 2);
    drCtx.fill();
  }
  const deer = finalizeTexture(deerC, 1, 1, true, maxAnisotropy);

  // 14. Realistic bay chestnut horse coat
  const [hsC, hsCtx] = createCanvas(256, 256);
  hsCtx.fillStyle = '#6A381D';
  hsCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    hsCtx.strokeStyle = rand() > 0.45 ? 'rgba(140,78,42,0.22)' : 'rgba(42,20,10,0.22)';
    hsCtx.lineWidth = 1;
    const hx = rand() * 256;
    const hy = rand() * 256;
    hsCtx.beginPath();
    hsCtx.moveTo(hx, hy);
    hsCtx.lineTo(hx + 6, hy + 1);
    hsCtx.stroke();
  }
  const horseCoat = finalizeTexture(hsC, 2, 2, true, maxAnisotropy);

  // 15. Realistic soft agouti rabbit fur
  const [rbC, rbCtx] = createCanvas(256, 256);
  rbCtx.fillStyle = '#9C8A76';
  rbCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    rbCtx.fillStyle = rand() > 0.5 ? 'rgba(220,210,195,0.25)' : 'rgba(65,55,44,0.25)';
    rbCtx.fillRect(rand() * 256, rand() * 256, 3, 2);
  }
  const rabbitFur = finalizeTexture(rbC, 2, 2, true, maxAnisotropy);

  // 16. Leafy organic foliage texture for realistic tree canopies (cutout alpha)
  const [folC, fCtx] = createCanvas(256, 256);
  fCtx.clearRect(0, 0, 256, 256);
  const greens = ['#376A2B', '#488235', '#5C9B42', '#2E5824', '#70B14C'];
  for (let i = 0; i < 85; i++) {
    const a = rand() * Math.PI * 2;
    const rad = Math.sqrt(rand()) * 92;
    const lx = 128 + Math.cos(a) * rad;
    const ly = 128 + Math.sin(a) * rad;
    fCtx.fillStyle = greens[Math.floor(rand() * greens.length)];
    fCtx.save();
    fCtx.translate(lx, ly);
    fCtx.rotate(rand() * Math.PI * 2);
    fCtx.beginPath();
    fCtx.ellipse(0, 0, 14 + rand() * 14, 7 + rand() * 7, 0, 0, Math.PI * 2);
    fCtx.fill();
    fCtx.restore();
  }
  const foliage = new THREE.CanvasTexture(folC);
  foliage.colorSpace = THREE.SRGBColorSpace;
  foliage.anisotropy = Math.min(8, maxAnisotropy);
  foliage.needsUpdate = true;

  // 17. Realistic carved walnut & brass Zoo signboards
  const signBoard = makeRealisticSignTexture(
    'SELAMAT DATANG KE ZOO',
    'TAMAN HIDUPAN LIAR',
    '#4A3321',
    '#2F1F12',
    '#C8A24B',
    '#F5EFE0',
    maxAnisotropy
  );
  const zone1Sign = makeRealisticSignTexture(
    'ZON KUDA, RUSA & ARNAB',
    'Padang Rumput Semula Jadi',
    '#2E4A2C',
    '#1D301C',
    '#B89B54',
    '#F2EFE6',
    maxAnisotropy
  );
  const zone2Sign = makeRealisticSignTexture(
    'ZON GAJAH',
    'Habitat Kolam & Pasir',
    '#264454',
    '#1A2E39',
    '#B89B54',
    '#F2EFE6',
    maxAnisotropy
  );
  const zone3Sign = makeRealisticSignTexture(
    'ZON HARIMAU',
    'Kawasan Batu Hutan Tropika',
    '#523821',
    '#342313',
    '#B89B54',
    '#F2EFE6',
    maxAnisotropy
  );

  // 18. Cheerful sunlit tropical morning sky gradient dome
  const [skyC, skCtx] = createCanvas(512, 512);
  const sGrad = skCtx.createLinearGradient(0, 0, 0, 512);
  sGrad.addColorStop(0, '#2B7FD6');
  sGrad.addColorStop(0.32, '#6AB4F0');
  sGrad.addColorStop(0.56, '#B0DCF7');
  sGrad.addColorStop(0.76, '#E4F3FC');
  sGrad.addColorStop(1, '#FBF3E0');
  skCtx.fillStyle = sGrad;
  skCtx.fillRect(0, 0, 512, 512);
  const sky = new THREE.CanvasTexture(skyC);
  sky.colorSpace = THREE.SRGBColorSpace;
  sky.needsUpdate = true;

  // 19. Soft radial contact shadow
  const [shC, shCtx] = createCanvas(128, 128);
  const shGrad = shCtx.createRadialGradient(64, 64, 6, 64, 64, 62);
  shGrad.addColorStop(0, 'rgba(15,20,12,0.52)');
  shGrad.addColorStop(0.55, 'rgba(15,20,12,0.22)');
  shGrad.addColorStop(1, 'rgba(15,20,12,0)');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(shC);
  contactShadow.needsUpdate = true;

  const all = [
    grass,
    grassBump,
    cobble,
    cobbleBump,
    wood,
    bark,
    barkBump,
    stone,
    stoneBump,
    rock,
    rockBump,
    sand,
    water,
    elephantSkin,
    elephantBump,
    giraffe,
    tiger,
    furBump,
    deer,
    horseCoat,
    rabbitFur,
    foliage,
    signBoard,
    sky,
    contactShadow,
    zone1Sign,
    zone2Sign,
    zone3Sign,
  ];

  return {
    grass,
    grassBump,
    cobble,
    cobbleBump,
    wood,
    bark,
    barkBump,
    stone,
    stoneBump,
    rock,
    rockBump,
    sand,
    water,
    elephantSkin,
    elephantBump,
    giraffe,
    tiger,
    furBump,
    deer,
    horseCoat,
    rabbitFur,
    foliage,
    signBoard,
    sky,
    contactShadow,
    zone1Sign,
    zone2Sign,
    zone3Sign,
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}
