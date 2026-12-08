import React, { useEffect, useState } from 'react';
import { Sparkles, Type } from 'lucide-react';
import {
  TATTOO_FONTS,
  TEXT_ORNAMENTS,
  TEXT_PRESETS,
  generateTextTattooPng,
} from '../utils/textTattooGenerator';

export default function TextTattooBuilder({ onCreateTextTattoo }) {
  const [text, setText] = useState('Carpe Diem');
  const [fontId, setFontId] = useState('calligraphy');
  const [ornament, setOrnament] = useState('none');
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isBusy, setIsBusy] = useState(false);

  // Metin, yazı tipi veya süsleme değiştikçe canlı ön izleme üret
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      if (!text.trim()) {
        setPreviewUrl(null);
        return;
      }
      const url = await generateTextTattooPng({ text, fontId, ornament });
      if (!cancelled) setPreviewUrl(url);
    }, 120);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [text, fontId, ornament]);

  const handleApply = async () => {
    if (!text.trim()) return;
    setIsBusy(true);
    try {
      const imageSrc = await generateTextTattooPng({ text, fontId, ornament });
      if (!imageSrc) return;
      const fontName =
        TATTOO_FONTS.find((f) => f.id === fontId)?.name || 'Yazı';
      onCreateTextTattoo({
        id: `text-${Date.now()}`,
        name: text.trim().replace(/\s+/g, ' ').slice(0, 26),
        style: 'Yazı',
        defaultSize: 0.2,
        description: `${fontName} yazı tipiyle özel metin dövmesi.`,
        imageSrc,
      });
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto p-4">
      {/* Metin Girişi */}
      <div>
        <label className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-zinc-300">
          <span className="flex items-center gap-1.5">
            <Type className="h-3.5 w-3.5 text-amber-400" />
            Dövme Metnin (1-2 satır)
          </span>
          <span className="font-mono text-[10px] text-zinc-500">
            {text.length}/40
          </span>
        </label>
        <textarea
          rows={2}
          maxLength={40}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Örn. Carpe Diem, MMXXVI veya bir isim..."
          className="w-full resize-none rounded-xl border border-zinc-800 bg-[#15151a] px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:border-amber-400/60"
        />

        {/* Hızlı İlham Örnekleri */}
        <div className="mt-2 flex flex-wrap gap-1">
          {TEXT_PRESETS.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setText(sample)}
              className="rounded-full border border-zinc-800 bg-zinc-900/80 px-2.5 py-0.5 text-[10px] text-zinc-400 transition hover:border-amber-400/40 hover:text-amber-200"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      {/* Canlı Ten Üstü Ön İzleme */}
      <div className="flex h-28 items-center justify-center overflow-hidden rounded-2xl border border-amber-400/25 bg-[#e7d6c6] p-2">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt="Yazı dövmesi ön izleme"
            className="h-full w-full object-contain"
          />
        ) : (
          <span className="text-xs text-zinc-600">
            Ön izleme için yukarıya bir metin yaz
          </span>
        )}
      </div>

      {/* Yazı Tipi Seçimi */}
      <div>
        <div className="mb-1.5 text-[11px] font-medium text-zinc-400">
          Yazı Tipi
        </div>
        <div className="space-y-1.5">
          {TATTOO_FONTS.map((font) => {
            const active = font.id === fontId;
            return (
              <button
                key={font.id}
                type="button"
                onClick={() => setFontId(font.id)}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left transition ${
                  active
                    ? 'border-amber-400/80 bg-amber-500/10 text-amber-200'
                    : 'border-zinc-800 bg-[#15151a] text-zinc-300 hover:border-zinc-700'
                }`}
              >
                <span className="text-[11px] font-medium">{font.name}</span>
                <span
                  className="text-base text-zinc-100"
                  style={{ fontFamily: font.family }}
                >
                  {font.sample}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Süsleme */}
      <div>
        <div className="mb-1.5 text-[11px] font-medium text-zinc-400">
          Süsleme Dokunuşu
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {TEXT_ORNAMENTS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setOrnament(item.id)}
              className={`rounded-xl border py-1.5 text-[11px] font-medium transition ${
                ornament === item.id
                  ? 'border-amber-400 bg-amber-400 text-zinc-950'
                  : 'border-zinc-800 bg-[#15151a] text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>

      {/* 3B'ye Aktar Butonu */}
      <button
        type="button"
        disabled={!text.trim() || isBusy}
        onClick={handleApply}
        className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 py-2.5 text-xs font-bold text-zinc-950 shadow-[0_0_20px_rgba(245,158,11,0.28)] transition hover:brightness-110 disabled:opacity-40"
      >
        <Sparkles className="h-3.5 w-3.5" />
        {isBusy ? 'Hazırlanıyor...' : "Şablonu Oluştur ve 3B'ye Al"}
      </button>
    </div>
  );
}
