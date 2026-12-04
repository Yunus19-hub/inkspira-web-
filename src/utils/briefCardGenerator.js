// Yüksek çözünürlüklü (1200x1500) koyu-altın INKSPIRA Teklif Brifi Kartı (PNG) üreteci
// Dış kütüphane gerektirmeden saf HTML5 Canvas ile sanatçıya gönderilmeye hazır kart üretir.

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = String(text || '').trim().split(/\s+/);
  const lines = [];
  let current = '';

  for (const word of words) {
    if (!word) continue;
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

// Yerleştirilen dövmelerin toplam boyutuna göre yaklaşık seans süresi tahmini (kesin süre sanatçıya aittir)
export function estimateSessionDuration(placements) {
  if (!placements || placements.length === 0) return '—';
  const totalCm = placements.reduce((sum, p) => sum + Math.round((p.size || 0.2) * 100), 0);
  const minHours = Math.max(0.5, Math.round((totalCm * 0.08) * 2) / 2);
  const maxHours = Math.max(minHours + 0.5, Math.round((totalCm * 0.14) * 2) / 2);
  return `~${minHours} – ${maxHours} saat (tahmini)`;
}

export function buildBriefText({ placements, skinTone, city, customerNote }) {
  const lines = [
    'INKSPIRA — Dövme Teklif & Tasarım Brifi',
    '----------------------------------------',
  ];

  if (city?.trim()) {
    lines.push(`Şehir / Bölge: ${city.trim()}`);
  }
  lines.push(`Referans Ten Tonu: ${skinTone?.name || 'Buğday Ten'}`);
  lines.push(`Toplam Dövme Sayısı: ${placements.length}`);
  lines.push(`Tahmini Seans Süresi: ${estimateSessionDuration(placements)}`);
  lines.push('');

  placements.forEach((p, idx) => {
    const approxCm = Math.round(p.size * 100);
    const mirrorText =
      p.flipX || p.flipY
        ? ` | Aynalama: ${[p.flipX ? 'Yatay' : '', p.flipY ? 'Dikey' : '']
            .filter(Boolean)
            .join('+')}`
        : '';
    lines.push(
      `${idx + 1}. ${p.name} (${p.style}) — Bölge: ${p.bodyPart} | Yaklaşık Boyut: ~${approxCm} cm | Açı: ${p.rotation}°${mirrorText}`
    );
  });

  if (customerNote?.trim()) {
    lines.push('');
    lines.push(`Notum: ${customerNote.trim()}`);
  }

  lines.push('');
  lines.push(
    'Not: Bu brif, birebir kopya yerine sanatçının özgün yorumu için tarz, bölge ve boyut referansı olarak hazırlanmıştır.'
  );

  return lines.join('\n');
}

export async function generateBriefCardPng({
  screenshotUrl,
  placements,
  skinTone,
  city,
  customerNote,
}) {
  const W = 1200;
  const H = 1540;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 1. Koyu lüks arka plan gradyanı
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#0d0d10');
  bgGrad.addColorStop(0.5, '#131216');
  bgGrad.addColorStop(1, '#09090b');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Dış ince altın çerçeve
  drawRoundedRect(ctx, 28, 28, W - 56, H - 56, 28);
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 2. Üst Başlık Bandı
  ctx.fillStyle = '#f3d57b';
  ctx.font = '600 42px Cinzel, Georgia, serif';
  ctx.fillText('INKSPIRA', 72, 108);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = '500 18px Inter, system-ui, sans-serif';
  ctx.fillText('3B DÖVME KONUM & TEKLİF BRİFİ', 74, 140);

  const dateLabel = new Date().toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  ctx.textAlign = 'right';
  ctx.fillStyle = '#d4af37';
  ctx.font = '500 18px Inter, system-ui, sans-serif';
  ctx.fillText(dateLabel, W - 72, 102);
  if (city?.trim()) {
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '400 17px Inter, system-ui, sans-serif';
    ctx.fillText(`Konum: ${city.trim()}`, W - 72, 132);
  }
  ctx.textAlign = 'left';

  // Ayırıcı altın çizgi
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(72, 168);
  ctx.lineTo(W - 72, 168);
  ctx.stroke();

  // 3. 3B Ön İzleme Çerçevesi
  const previewX = 72;
  const previewY = 200;
  const previewW = W - 144;
  const previewH = 620;

  drawRoundedRect(ctx, previewX, previewY, previewW, previewH, 22);
  ctx.fillStyle = '#151419';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  if (screenshotUrl) {
    try {
      const previewImg = await loadImage(screenshotUrl);
      ctx.save();
      drawRoundedRect(ctx, previewX + 2, previewY + 2, previewW - 4, previewH - 4, 20);
      ctx.clip();

      const scale = Math.max(previewW / previewImg.width, previewH / previewImg.height);
      const drawW = previewImg.width * scale;
      const drawH = previewImg.height * scale;
      const dx = previewX + (previewW - drawW) / 2;
      const dy = previewY + (previewH - drawH) / 2;
      ctx.drawImage(previewImg, dx, dy, drawW, drawH);
      ctx.restore();
    } catch {
      // Görsel yüklenemezse çerçeve temiz kalır
    }
  }

  // Ön izleme köşe rozeti (Ten Tonu)
  drawRoundedRect(ctx, previewX + 20, previewY + 20, 230, 42, 21);
  ctx.fillStyle = 'rgba(11, 11, 13, 0.82)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(previewX + 44, previewY + 41, 10, 0, Math.PI * 2);
  ctx.fillStyle = skinTone?.color || '#cca082';
  ctx.fill();

  ctx.fillStyle = '#e4e4e7';
  ctx.font = '500 16px Inter, system-ui, sans-serif';
  ctx.fillText(`Ten: ${skinTone?.name || 'Buğday Ten'}`, previewX + 64, previewY + 47);

  // 4. Seçilen Dövme Detayları Bölümü
  let cursorY = previewY + previewH + 56;
  ctx.fillStyle = '#f3d57b';
  ctx.font = '600 22px Inter, system-ui, sans-serif';
  ctx.fillText(`YERLEŞTİRİLEN TASARIMLAR (${placements.length})`, 72, cursorY);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#a1a1aa';
  ctx.font = '500 17px Inter, system-ui, sans-serif';
  ctx.fillText(`Seans: ${estimateSessionDuration(placements)}`, W - 72, cursorY);
  ctx.textAlign = 'left';
  cursorY += 24;

  const visiblePlacements = placements.slice(0, 4);
  for (const item of visiblePlacements) {
    drawRoundedRect(ctx, 72, cursorY, W - 144, 86, 16);
    ctx.fillStyle = '#17171c';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Küçük şablon kutusu
    drawRoundedRect(ctx, 88, cursorY + 13, 60, 60, 12);
    ctx.fillStyle = '#e7d6c6';
    ctx.fill();
    try {
      const thumb = await loadImage(item.imageSrc);
      ctx.drawImage(thumb, 94, cursorY + 19, 48, 48);
    } catch {
      // Küçük görsel atlanabilir
    }

    ctx.fillStyle = '#f4f4f5';
    ctx.font = '600 21px Inter, system-ui, sans-serif';
    ctx.fillText(item.name, 168, cursorY + 38);

    ctx.fillStyle = '#d4af37';
    ctx.font = '500 16px Inter, system-ui, sans-serif';
    ctx.fillText(
      `Bölge: ${item.bodyPart}   ·   Tarz: ${item.style}`,
      168,
      cursorY + 66
    );

    const approxCm = Math.round(item.size * 100);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#f4f4f5';
    ctx.font = '600 20px Inter, system-ui, sans-serif';
    ctx.fillText(`~${approxCm} cm`, W - 96, cursorY + 38);

    ctx.fillStyle = '#a1a1aa';
    ctx.font = '400 15px Inter, system-ui, sans-serif';
    ctx.fillText(
      `Açı: ${item.rotation}°  ·  Yoğunluk: %${Math.round(item.opacity * 100)}`,
      W - 96,
      cursorY + 65
    );
    ctx.textAlign = 'left';

    cursorY += 100;
  }

  if (placements.length > 4) {
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '400 16px Inter, system-ui, sans-serif';
    ctx.fillText(`+ ${placements.length - 4} ek tasarım daha`, 76, cursorY + 14);
    cursorY += 32;
  }

  // 5. Müşteri Notu Kutusu
  const noteText =
    customerNote?.trim() ||
    'Bu tarza ve yerleşime yakın, sanatçının özgün çizimiyle hazırlanacak dövme için yaklaşık süre ve fiyat bilgisi rica ediyorum.';

  const noteBoxY = Math.max(cursorY + 16, H - 230);
  const noteBoxH = 124;
  drawRoundedRect(ctx, 72, noteBoxY, W - 144, noteBoxH, 16);
  ctx.fillStyle = 'rgba(212, 175, 55, 0.08)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.28)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#f3d57b';
  ctx.font = '600 15px Inter, system-ui, sans-serif';
  ctx.fillText('SANATÇIYA NOT / İLHAM REFERANSI', 94, noteBoxY + 32);

  ctx.fillStyle = '#e4e4e7';
  ctx.font = '400 17px Inter, system-ui, sans-serif';
  const wrapped = wrapText(ctx, noteText, W - 188).slice(0, 3);
  wrapped.forEach((line, idx) => {
    ctx.fillText(line, 94, noteBoxY + 62 + idx * 24);
  });

  // 6. Alt Etik Damga
  ctx.fillStyle = '#71717a';
  ctx.font = '400 14px Inter, system-ui, sans-serif';
  ctx.fillText(
    'INKSPIRA 3B Stüdyo · Özgün sanatçı yorumu için konum ve boyut referansıdır (kopya değildir).',
    72,
    H - 54
  );

  return canvas.toDataURL('image/png');
}
