// Özel Yazı Dövmesi Üretici (HTML5 Canvas -> 1024x1024 şeffaf PNG Data URL)
// SVG <img> güvenlik izolasyonu nedeniyle dış Google Fontları yüklemez; bu yüzden
// doğrudan Canvas üzerinde document.fonts ile yüksek çözünürlüklü PNG üretiyoruz.

export const TATTOO_FONTS = [
  {
    id: 'gothic',
    name: 'Gotik',
    family: '"UnifrakturMaguntia", Georgia, serif',
    sample: 'Memento',
    weight: '400',
    letterSpacing: 2,
  },
  {
    id: 'calligraphy',
    name: 'Kaligrafi',
    family: '"Great Vibes", cursive',
    sample: 'Carpe Diem',
    weight: '400',
    letterSpacing: 1,
  },
  {
    id: 'script',
    name: 'El Yazısı',
    family: '"Dancing Script", cursive',
    sample: 'Sonsuzluk',
    weight: '700',
    letterSpacing: 1,
  },
  {
    id: 'roman',
    name: 'Roma / Klasik',
    family: '"Cinzel", Georgia, serif',
    sample: 'MMXXVI',
    weight: '600',
    letterSpacing: 10,
  },
  {
    id: 'typewriter',
    name: 'Daktilo',
    family: '"Special Elite", monospace',
    sample: '19.05.2003',
    weight: '400',
    letterSpacing: 3,
  },
];

export const TEXT_ORNAMENTS = [
  { id: 'none', name: 'Sade' },
  { id: 'line', name: 'İnce Çizgi' },
  { id: 'stars', name: 'Yıldızlar' },
];

export const TEXT_PRESETS = [
  'Carpe Diem',
  'MMXXVI',
  'Memento Mori',
  'Amor Fati',
  'Özgürlük',
];

function drawFourPointStar(ctx, cx, cy, r) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx, cy, cx + r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + r);
  ctx.quadraticCurveTo(cx, cy, cx - r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - r);
  ctx.closePath();
  ctx.fill();
}

export async function generateTextTattooPng({
  text,
  fontId = 'calligraphy',
  ornament = 'none',
}) {
  const cleanText = String(text || '').trim();
  if (!cleanText) return null;

  const fontDef =
    TATTOO_FONTS.find((f) => f.id === fontId) || TATTOO_FONTS[0];

  // Fontun tarayıcıda tamamen yüklendiğinden emin ol
  try {
    await document.fonts.load(`${fontDef.weight} 96px ${fontDef.family}`);
  } catch {
    // Font yüklenemezse yedek sistem fontuyla devam et
  }

  const SIZE = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, SIZE, SIZE);

  const lines = cleanText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 2);

  if (lines.length === 0) return null;

  const maxLineWidth = SIZE * 0.84;
  let fontSize = lines.length === 1 ? 168 : 132;

  // Metin yatay olarak taşmayacak şekilde en ideal puntoyu otomatik hesapla
  while (fontSize > 42) {
    ctx.font = `${fontDef.weight} ${fontSize}px ${fontDef.family}`;
    const widest = Math.max(
      ...lines.map((line) => {
        const baseW = ctx.measureText(line).width;
        const extraSpacing = Math.max(0, line.length - 1) * fontDef.letterSpacing;
        return baseW + extraSpacing;
      })
    );
    if (widest <= maxLineWidth) break;
    fontSize -= 6;
  }

  ctx.fillStyle = '#111111';
  ctx.strokeStyle = '#111111';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `${fontDef.weight} ${fontSize}px ${fontDef.family}`;

  const lineHeight = fontSize * 1.24;
  const startY =
    SIZE / 2 - ((lines.length - 1) * lineHeight) / 2 - (ornament === 'line' ? 14 : 0);

  // Harf aralığı (letterSpacing) desteğiyle çiz
  lines.forEach((line, idx) => {
    const y = startY + idx * lineHeight;
    if (fontDef.letterSpacing > 0 && 'letterSpacing' in ctx) {
      ctx.letterSpacing = `${fontDef.letterSpacing}px`;
      ctx.fillText(line, SIZE / 2, y);
      ctx.letterSpacing = '0px';
    } else {
      ctx.fillText(line, SIZE / 2, y);
    }
  });

  // İsteğe bağlı ince süsleme dokunuşları
  if (ornament === 'line') {
    const lineY = startY + (lines.length - 1) * lineHeight + fontSize * 0.68;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(SIZE * 0.24, lineY);
    ctx.lineTo(SIZE * 0.76, lineY);
    ctx.stroke();

    // Orta elmas nokta
    ctx.beginPath();
    ctx.moveTo(SIZE / 2, lineY - 9);
    ctx.lineTo(SIZE / 2 + 9, lineY);
    ctx.lineTo(SIZE / 2, lineY + 9);
    ctx.lineTo(SIZE / 2 - 9, lineY);
    ctx.closePath();
    ctx.fill();
  } else if (ornament === 'stars') {
    const topY = startY - fontSize * 0.78;
    const botY = startY + (lines.length - 1) * lineHeight + fontSize * 0.78;
    drawFourPointStar(ctx, SIZE / 2, topY, 22);
    drawFourPointStar(ctx, SIZE * 0.36, topY + 12, 11);
    drawFourPointStar(ctx, SIZE * 0.64, topY + 12, 11);
    drawFourPointStar(ctx, SIZE / 2, botY, 18);
  }

  return canvas.toDataURL('image/png');
}
