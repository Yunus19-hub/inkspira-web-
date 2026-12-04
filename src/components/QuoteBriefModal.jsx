import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileText,
  MapPin,
  RefreshCw,
  X,
} from 'lucide-react';
import {
  buildBriefText,
  estimateSessionDuration,
  generateBriefCardPng,
} from '../utils/briefCardGenerator';

export default function QuoteBriefModal({
  isOpen,
  onClose,
  screenshotUrl,
  onRefreshScreenshot,
  placements,
  skinTone,
  onToast,
}) {
  const [city, setCity] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleDownloadCard = async () => {
    setIsGenerating(true);
    try {
      const cardDataUrl = await generateBriefCardPng({
        screenshotUrl,
        placements,
        skinTone,
        city,
        customerNote,
      });
      const link = document.createElement('a');
      link.href = cardDataUrl;
      link.download = `inkspira-teklif-brifi-${Date.now()}.png`;
      link.click();
      onToast?.('Teklif Brifi Kartı (1200×1540 PNG) indirildi.');
    } catch (err) {
      console.error('Brif kartı oluşturma hatası:', err);
      onToast?.('Kart oluşturulurken bir hata oluştu.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyText = async () => {
    const text = buildBriefText({
      placements,
      skinTone,
      city,
      customerNote,
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onToast?.('Teklif özeti panoya kopyalandı (WhatsApp / DM için hazır).');
      setTimeout(() => setCopied(false), 2200);
    } catch {
      onToast?.('Panoya kopyalanamadı, tarayıcı iznini kontrol et.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-amber-400/30 bg-[#111115] shadow-[0_25px_80px_rgba(0,0,0,0.85)]">
        {/* Başlık */}
        <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/15">
              <FileText className="h-4 w-4 text-amber-300" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold tracking-wider text-zinc-100">
                TEKLİF BRİFİ KARTI
              </h2>
              <p className="text-[11px] text-zinc-400">
                Sanatçıya kopya yerine temiz konum, boyut ve tarz referansı gönder
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Gövde */}
        <div className="grid gap-5 overflow-y-auto p-6 md:grid-cols-2">
          {/* Sol: 3B Ön İzleme Karesi */}
          <div className="flex flex-col gap-3">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-amber-400/25 bg-[#16151a]">
              {screenshotUrl ? (
                <img
                  src={screenshotUrl}
                  alt="3B Dövme Ön İzlemesi"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-zinc-500">
                  Ön izleme hazırlanamadı
                </div>
              )}
              <button
                onClick={onRefreshScreenshot}
                className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-black/75 px-3 py-1.5 text-[11px] font-medium text-zinc-200 backdrop-blur-md transition hover:border-amber-400/60 hover:text-amber-300"
              >
                <RefreshCw className="h-3 w-3" />
                Kareyi Yenile
              </button>
            </div>

            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-3.5 py-2.5 text-[11px] leading-relaxed text-amber-200/90">
              <strong>Etik Referans Notu:</strong> İndirilen kartın altında bu
              görselin birebir kopya değil, sanatçının özgün yorumu için konum ve
              boyut referansı olduğu otomatik yer alır.
            </div>
          </div>

          {/* Sağ: Bilgiler ve Tasarım Listesi */}
          <div className="flex flex-col gap-4">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-300">
                <MapPin className="h-3.5 w-3.5 text-amber-400" />
                Şehir / Bölge (Opsiyonel)
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Örn. Mersin, İstanbul / Kadıköy"
                maxLength={60}
                className="w-full rounded-xl border border-zinc-800 bg-[#18181e] px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:border-amber-400/60"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Sanatçıya Notun (Opsiyonel)
              </label>
              <textarea
                rows={3}
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder="Örn. Bu tarza yakın özgün bir siyah-gri ejderha çalışması düşünüyorum. Yaklaşık seans süresi ve fiyat aralığı nedir?"
                maxLength={280}
                className="w-full resize-none rounded-xl border border-zinc-800 bg-[#18181e] px-3.5 py-2 text-xs leading-relaxed text-zinc-100 placeholder-zinc-500 outline-none focus:border-amber-400/60"
              />
            </div>

            {/* Yerleştirilen Dövme Özeti */}
            <div className="flex-1">
              <div className="mb-2 flex items-center justify-between text-xs font-medium text-zinc-300">
                <span>Seçilen Tasarımlar ({placements.length})</span>
                <span className="text-[11px] text-amber-300/90">
                  {estimateSessionDuration(placements)}
                </span>
              </div>
              <div className="max-h-44 space-y-2 overflow-y-auto pr-1">
                {placements.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-2.5 rounded-xl border border-zinc-800 bg-[#17171d] p-2"
                  >
                    <div className="h-9 w-9 shrink-0 rounded-lg bg-[#e7d6c6] p-1">
                      <img
                        src={item.imageSrc}
                        alt={item.name}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold text-zinc-100">
                        {item.name}
                      </div>
                      <div className="truncate text-[11px] text-amber-300/85">
                        {item.bodyPart} · {item.style}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-xs font-semibold text-zinc-100">
                        ~{Math.round(item.size * 100)} cm
                      </div>
                      <div className="text-[10px] text-zinc-400">
                        {item.rotation}°
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Alt Aksiyon Butonları */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 bg-[#0d0d11] px-6 py-4">
          <button
            onClick={handleCopyText}
            className="flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs font-medium text-zinc-200 transition hover:border-amber-400/50 hover:text-amber-200"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Kopyalandı
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                DM / WhatsApp Metnini Kopyala
              </>
            )}
          </button>

          <button
            onClick={handleDownloadCard}
            disabled={isGenerating}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-5 py-2.5 text-xs font-bold text-zinc-950 shadow-[0_0_24px_rgba(245,158,11,0.3)] transition hover:brightness-110 disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            {isGenerating ? 'Kart Hazırlanıyor...' : 'Teklif Brifi Kartını İndir (PNG)'}
          </button>
        </div>
      </div>
    </div>
  );
}
