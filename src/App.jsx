import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Camera,
  Eye,
  FileText,
  Layers,
  RotateCcw,
  RotateCw,
  Save,
  Search,
  Sparkles,
  Sun,
  Trash2,
  Undo2,
  Upload,
  Crosshair,
  Sliders,
  FlipHorizontal2,
  FlipVertical2,
  Move,
  RefreshCw,
  Palette,
  Type,
} from 'lucide-react';
import TattooCanvas3D from './components/TattooCanvas3D';
import QuoteBriefModal from './components/QuoteBriefModal';
import TextTattooBuilder from './components/TextTattooBuilder';
import {
  INK_COLORS,
  LIGHTING_PRESETS,
  SKIN_TONES,
  TATTOO_CATALOG,
  TATTOO_STYLES,
  svgToDataUrl,
} from './data/tattoos';
import {
  loadDraft,
  loadSavedLooks,
  persistSavedLooks,
  saveDraft,
} from './utils/storage';

const CAMERA_BUTTONS = [
  { key: 'full', label: 'Tam Boy' },
  { key: 'front', label: 'Göğüs / Ön' },
  { key: 'back', label: 'Sırt' },
  { key: 'rightArm', label: 'Sağ Kol' },
  { key: 'leftArm', label: 'Sol Kol' },
];

// Güvenli şablon yükleme sınırları (Siber güvenlik temel pratiği: dosya tipi & boyut kontrolü)
const ALLOWED_MIME_TYPES = ['image/png', 'image/svg+xml', 'image/webp'];
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB

function normalizeAngle(deg) {
  const a = (((deg + 180) % 360) + 360) % 360 - 180;
  return Math.round(a);
}

export default function App() {
  const canvas3DRef = useRef(null);
  const fileInputRef = useRef(null);

  const initialDraft = useMemo(() => loadDraft(), []);

  const [selectedStyle, setSelectedStyle] = useState('Tümü');
  const [searchQuery, setSearchQuery] = useState('');
  const [customTattoos, setCustomTattoos] = useState(
    () => initialDraft?.customTattoos || []
  );
  const [activeTattooId, setActiveTattooId] = useState(TATTOO_CATALOG[0].id);
  const [mode, setMode] = useState('place'); // 'place' | 'move' | 'inspect'
  const [skinTone, setSkinTone] = useState(() => {
    const savedToneId = initialDraft?.skinToneId;
    return SKIN_TONES.find((t) => t.id === savedToneId) || SKIN_TONES[1];
  });
  const [lightingPreset, setLightingPreset] = useState('studio');
  const [autoRotate, setAutoRotate] = useState(false);

  const [placements, setPlacements] = useState(
    () => initialDraft?.placements || []
  );
  const [selectedPlacementId, setSelectedPlacementId] = useState(() => {
    const list = initialDraft?.placements || [];
    return list.length > 0 ? list[list.length - 1].id : null;
  });

  // Sol panel sekmesi ('catalog' | 'text'), sağ panel sekmesi ve mobil alt sekme
  const [leftTab, setLeftTab] = useState('catalog');
  const [savedLooks, setSavedLooks] = useState(() => loadSavedLooks());
  const [rightTab, setRightTab] = useState('layers');
  const [mobileTab, setMobileTab] = useState('stage');
  const [lookNameInput, setLookNameInput] = useState('');

  // Teklif Brifi penceresi
  const [isBriefOpen, setIsBriefOpen] = useState(false);
  const [briefScreenshot, setBriefScreenshot] = useState(null);

  const [toast, setToast] = useState(null);
  const [draftSyncStatus, setDraftSyncStatus] = useState('saved');

  useEffect(() => {
    const res = saveDraft({
      placements,
      skinToneId: skinTone.id,
      customTattoos,
      updatedAt: Date.now(),
    });
    setDraftSyncStatus(res.ok ? 'saved' : 'quota');
  }, [placements, skinTone, customTattoos]);

  const allTattoos = useMemo(() => {
    const builtIn = TATTOO_CATALOG.map((t) => ({
      ...t,
      imageSrc: svgToDataUrl(t.svg),
    }));
    return [...customTattoos, ...builtIn];
  }, [customTattoos]);

  const filteredTattoos = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    return allTattoos.filter((t) => {
      const styleMatch = selectedStyle === 'Tümü' || t.style === selectedStyle;
      if (!styleMatch) return false;
      if (!q) return true;
      return (
        t.name.toLocaleLowerCase('tr-TR').includes(q) ||
        t.style.toLocaleLowerCase('tr-TR').includes(q) ||
        (t.description || '').toLocaleLowerCase('tr-TR').includes(q)
      );
    });
  }, [allTattoos, selectedStyle, searchQuery]);

  const activeTattoo = useMemo(
    () => allTattoos.find((t) => t.id === activeTattooId) || allTattoos[0],
    [allTattoos, activeTattooId]
  );

  const selectedPlacement = useMemo(
    () => placements.find((p) => p.id === selectedPlacementId) || null,
    [placements, selectedPlacementId]
  );

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(window.__inkspiraToastTimer);
    window.__inkspiraToastTimer = window.setTimeout(() => setToast(null), 2800);
  };

  const handlePlaceTattoo = ({ position, normal, bodyPart }) => {
    if (!activeTattoo) return;
    const newId = `ink-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newPlacement = {
      id: newId,
      tattooId: activeTattoo.id,
      name: activeTattoo.name,
      style: activeTattoo.style,
      imageSrc: activeTattoo.imageSrc,
      position,
      normal,
      bodyPart,
      size: activeTattoo.defaultSize || 0.22,
      rotation: 0,
      flipX: false,
      flipY: false,
      inkColor: INK_COLORS[0].hex,
      opacity: 0.88,
    };

    setPlacements((prev) => [...prev, newPlacement]);
    setSelectedPlacementId(newId);
    setRightTab('layers');
    showToast(`"${activeTattoo.name}" → ${bodyPart} bölgesine yerleştirildi.`);
  };

  const handleMoveSelectedTattoo = ({ position, normal, bodyPart }) => {
    if (!selectedPlacementId) return;
    setPlacements((prev) =>
      prev.map((item) =>
        item.id === selectedPlacementId
          ? { ...item, position, normal, bodyPart }
          : item
      )
    );
    showToast(`Dövme → ${bodyPart} bölgesine taşındı.`);
  };

  const updateSelectedPlacement = (patch) => {
    if (!selectedPlacementId) return;
    setPlacements((prev) =>
      prev.map((item) =>
        item.id === selectedPlacementId ? { ...item, ...patch } : item
      )
    );
  };

  const handleDeletePlacement = (id) => {
    setPlacements((prev) => {
      const next = prev.filter((p) => p.id !== id);
      if (selectedPlacementId === id) {
        const nextId = next.length > 0 ? next[next.length - 1].id : null;
        setSelectedPlacementId(nextId);
        if (!nextId && mode === 'move') setMode('place');
      }
      return next;
    });
  };

  const handleUndo = () => {
    setPlacements((prev) => {
      if (prev.length === 0) return prev;
      const next = prev.slice(0, -1);
      const nextId = next.length > 0 ? next[next.length - 1].id : null;
      setSelectedPlacementId(nextId);
      if (!nextId && mode === 'move') setMode('place');
      return next;
    });
  };

  const handleClearAll = () => {
    setPlacements([]);
    setSelectedPlacementId(null);
    if (mode === 'move') setMode('place');
    showToast('Tüm dövmeler temizlendi.');
  };

  const handleSaveCurrentLook = () => {
    if (placements.length === 0) {
      showToast('Kaydetmek için önce vücuda en az 1 dövme yerleştir.');
      return;
    }

    const title =
      lookNameInput.trim() ||
      `${placements[0].name} · ${placements[0].bodyPart}`;
    const thumb = canvas3DRef.current?.captureScreenshot() || null;

    const newLook = {
      id: `look-${Date.now()}`,
      name: title.slice(0, 42),
      createdAt: new Date().toLocaleDateString('tr-TR', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }),
      skinToneId: skinTone.id,
      placements,
      thumbnail: thumb,
    };

    const nextList = [newLook, ...savedLooks];
    const result = persistSavedLooks(nextList);

    if (!result.ok) {
      const lightweightLook = { ...newLook, thumbnail: null };
      const retry = persistSavedLooks([lightweightLook, ...savedLooks]);
      if (retry.ok) {
        setSavedLooks(retry.looks);
        setLookNameInput('');
        setRightTab('saved');
        showToast(`"${newLook.name}" kaydedildi (alan tasarrufu modu).`);
      } else {
        showToast('Tarayıcı kayıt alanı doldu; eski bir kombini silip tekrar dene.');
      }
      return;
    }

    setSavedLooks(result.looks);
    setLookNameInput('');
    setRightTab('saved');
    showToast(`"${newLook.name}" kayıtlı kombinlere eklendi.`);
  };

  const handleLoadSavedLook = (look) => {
    setPlacements(look.placements || []);
    const lastId =
      look.placements && look.placements.length > 0
        ? look.placements[look.placements.length - 1].id
        : null;
    setSelectedPlacementId(lastId);
    const tone = SKIN_TONES.find((t) => t.id === look.skinToneId);
    if (tone) setSkinTone(tone);
    setMobileTab('stage');
    showToast(`"${look.name}" yüklendi.`);
  };

  const handleDeleteSavedLook = (lookId) => {
    const next = savedLooks.filter((l) => l.id !== lookId);
    persistSavedLooks(next);
    setSavedLooks(next);
    showToast('Kayıtlı kombin silindi.');
  };

  const handleOpenBriefModal = () => {
    if (placements.length === 0) {
      showToast('Teklif Brifi oluşturmak için önce en az 1 dövme yerleştir.');
      return;
    }
    const shot = canvas3DRef.current?.captureScreenshot() || null;
    setBriefScreenshot(shot);
    setIsBriefOpen(true);
  };

  const handleCreateTextTattoo = (textItem) => {
    setCustomTattoos((prev) => [textItem, ...prev]);
    setActiveTattooId(textItem.id);
    setSelectedStyle('Tümü');
    setSearchQuery('');
    setMode('place');
    setLeftTab('catalog');
    setMobileTab('stage');
    showToast(`"${textItem.name}" hazır — vücutta istediğin noktaya tıkla!`);
  };

  const handleCustomUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      showToast('Yalnızca arka plansız PNG, SVG veya WEBP yükleyebilirsin.');
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      showToast('Dosya boyutu 4 MB sınırını aşmamalı.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const cleanName = file.name.replace(/\.[^/.]+$/, '').slice(0, 26);
      const customItem = {
        id: `custom-${Date.now()}`,
        name: cleanName || 'Özel Tasarım',
        style: 'Özel',
        defaultSize: 0.22,
        description: 'Kendi yüklediğin özel şablon.',
        imageSrc: reader.result,
      };
      setCustomTattoos((prev) => [customItem, ...prev]);
      setActiveTattooId(customItem.id);
      setSelectedStyle('Tümü');
      setSearchQuery('');
      setMode('place');
      setMobileTab('stage');
      showToast(`"${customItem.name}" eklendi. Vücutta istediğin yere tıkla!`);
    };
    reader.readAsDataURL(file);
  };

  const handleScreenshot = () => {
    const dataUrl = canvas3DRef.current?.captureScreenshot();
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `inkspira-3d-onizleme-${Date.now()}.png`;
    link.click();
    showToast('3B ön izleme PNG olarak indirildi.');
  };

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#0b0b0d] text-zinc-100">
      {/* ÜST MENÜ */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-b border-amber-500/15 bg-[#101014]/95 px-4 py-2.5 backdrop-blur-md lg:px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-400/30 bg-gradient-to-br from-amber-500/20 to-zinc-900 shadow-[0_0_20px_rgba(212,175,55,0.18)] lg:h-9 lg:w-9">
            <Sparkles className="h-4 w-4 text-amber-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-base font-semibold tracking-[0.22em] text-zinc-50 lg:text-lg">
                INKSPIRA
              </h1>
              <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-amber-300">
                3B Stüdyo V2.5
              </span>
            </div>
            <p className="hidden text-[11px] text-zinc-400 sm:block">
              {draftSyncStatus === 'saved'
                ? 'Otomatik tarayıcı kaydı aktif'
                : 'Büyük dosya: tarayıcı kayıt kotası dolu'}
            </p>
          </div>
        </div>

        {/* Mod Seçici (Masaüstü) */}
        <div className="hidden items-center rounded-xl border border-zinc-800 bg-[#15151a] p-1 md:flex">
          <button
            onClick={() => setMode('place')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              mode === 'place'
                ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-zinc-950 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Crosshair className="h-3.5 w-3.5" />
            Yerleştir
          </button>
          <button
            onClick={() => {
              if (!selectedPlacement) {
                showToast('Taşımak için önce vücuda bir dövme yerleştir.');
                return;
              }
              setMode('move');
            }}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              mode === 'move'
                ? 'bg-sky-400 text-zinc-950 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Move className="h-3.5 w-3.5" />
            Seçiliyi Taşı
          </button>
          <button
            onClick={() => setMode('inspect')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              mode === 'inspect'
                ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-zinc-950 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            İncele
          </button>
        </div>

        {/* Ten Rengi + Ön İzleme + Teklif Brifi */}
        <div className="flex items-center gap-2">
          <div
            className="hidden items-center gap-1.5 rounded-xl border border-zinc-800 bg-[#15151a] px-2.5 py-1.5 xl:flex"
            title="Ten tonu seçimi"
          >
            <span className="mr-1 text-[11px] text-zinc-400">Ten:</span>
            {SKIN_TONES.map((tone) => (
              <button
                key={tone.id}
                onClick={() => setSkinTone(tone)}
                title={tone.name}
                className={`h-5 w-5 rounded-full border-2 transition ${
                  skinTone.id === tone.id
                    ? 'scale-110 border-amber-300 shadow-[0_0_8px_rgba(245,158,11,0.6)]'
                    : 'border-zinc-700 hover:scale-105'
                }`}
                style={{ backgroundColor: tone.color }}
              />
            ))}
          </div>

          <button
            onClick={handleScreenshot}
            title="3B ekran görüntüsünü PNG indir"
            className="flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-[#15151a] px-2.5 py-2 text-xs font-medium text-zinc-200 transition hover:border-amber-400/50 hover:text-amber-200"
          >
            <Camera className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">PNG Al</span>
          </button>

          <button
            onClick={handleOpenBriefModal}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-3 py-2 text-xs font-bold text-zinc-950 shadow-[0_0_20px_rgba(245,158,11,0.28)] transition hover:brightness-110"
          >
            <FileText className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Teklif Brifi Kartı</span>
            <span className="sm:hidden">Brif</span>
          </button>
        </div>
      </header>

      {/* ANA ÇALIŞMA ALANI */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* SOL PANEL: DÖVME KATALOĞU & ÖZEL YAZI ÜRETİCİ */}
        <aside
          className={`${
            mobileTab === 'catalog' ? 'flex' : 'hidden'
          } min-h-0 flex-1 flex-col bg-[#101014] lg:flex lg:w-80 lg:flex-none lg:border-r lg:border-zinc-800/80`}
        >
          {/* Sol Sekme Geçişi: Şablonlar | Yazı Üret */}
          <div className="border-b border-zinc-800/80 p-3.5 pb-3">
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-zinc-800 bg-[#15151a] p-1">
              <button
                onClick={() => setLeftTab('catalog')}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-semibold transition ${
                  leftTab === 'catalog'
                    ? 'bg-zinc-800 text-amber-300'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Sparkles className="h-3 w-3" />
                Şablonlar ({allTattoos.length})
              </button>
              <button
                onClick={() => setLeftTab('text')}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-semibold transition ${
                  leftTab === 'text'
                    ? 'bg-zinc-800 text-amber-300'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Type className="h-3 w-3" />
                Yazı Üret
              </button>
            </div>
          </div>

          {leftTab === 'text' ? (
            <TextTattooBuilder onCreateTextTattoo={handleCreateTextTattoo} />
          ) : (
            <>
              <div className="border-b border-zinc-800/80 p-4 pt-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-semibold uppercase tracking-widest text-amber-300/90">
                    Katalog ({filteredTattoos.length})
                  </h2>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition hover:border-amber-400/50 hover:text-amber-300"
                  >
                    <Upload className="h-3 w-3" />
                    PNG Yükle
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/svg+xml,image/webp"
                    onChange={handleCustomUpload}
                    className="hidden"
                  />
                </div>

                {/* Arama Kutusu */}
                <div className="relative mt-3">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Model veya tarz ara (ör. ejderha, anka)..."
                    className="w-full rounded-xl border border-zinc-800 bg-[#15151a] py-1.5 pr-3 pl-8 text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:border-amber-400/50"
                  />
                </div>

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {TATTOO_STYLES.map((style) => (
                    <button
                      key={style}
                      onClick={() => setSelectedStyle(style)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                        selectedStyle === style
                          ? 'bg-amber-400 text-zinc-950'
                          : 'border border-zinc-800 bg-zinc-900/70 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid flex-1 grid-cols-2 content-start gap-2.5 overflow-y-auto p-3.5 sm:grid-cols-3 lg:grid-cols-2">
                {filteredTattoos.map((tattoo) => {
                  const isActive = activeTattoo?.id === tattoo.id;
                  return (
                    <button
                      key={tattoo.id}
                      onClick={() => {
                        setActiveTattooId(tattoo.id);
                        setMode('place');
                        setMobileTab('stage');
                      }}
                      className={`group flex flex-col overflow-hidden rounded-2xl border p-2 text-left transition ${
                        isActive
                          ? 'border-amber-400/80 bg-amber-500/10 shadow-[0_0_20px_rgba(212,175,55,0.14)]'
                          : 'border-zinc-800/90 bg-[#15151a] hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex aspect-square w-full items-center justify-center rounded-xl bg-[#e7d6c6] p-2.5 transition group-hover:scale-[1.02]">
                        <img
                          src={tattoo.imageSrc}
                          alt={tattoo.name}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="mt-2 px-0.5">
                        <div className="truncate text-xs font-semibold text-zinc-100">
                          {tattoo.name}
                        </div>
                        <div className="mt-0.5 text-[10px] text-amber-300/80">
                          {tattoo.style}
                        </div>
                      </div>
                    </button>
                  );
                })}
                {filteredTattoos.length === 0 && (
                  <div className="col-span-full py-10 text-center text-xs text-zinc-500">
                    Aramana uygun dövme bulunamadı.
                  </div>
                )}
              </div>
            </>
          )}
        </aside>

        {/* ORTA ALAN: 3B SAHNE */}
        <main
          className={`${
            mobileTab === 'stage' ? 'relative flex' : 'hidden'
          } min-h-0 flex-1 lg:relative lg:flex`}
        >
          <TattooCanvas3D
            ref={canvas3DRef}
            placements={placements}
            selectedPlacementId={selectedPlacementId}
            activeTattoo={activeTattoo}
            mode={mode}
            skinTone={skinTone}
            lightingPreset={lightingPreset}
            autoRotate={autoRotate}
            onPlaceTattoo={handlePlaceTattoo}
            onMoveSelectedTattoo={handleMoveSelectedTattoo}
            onSelectPlacement={setSelectedPlacementId}
          />

          {/* Üst Bilgi Bandı */}
          <div className="pointer-events-none absolute top-3 left-1/2 z-10 w-[92%] max-w-md -translate-x-1/2">
            <div className="rounded-full border border-amber-400/25 bg-[#0e0e12]/85 px-4 py-1.5 text-center text-[11px] text-zinc-200 backdrop-blur-md">
              {mode === 'place' && (
                <span>
                  Seçili:{' '}
                  <strong className="text-amber-300">{activeTattoo?.name}</strong> —
                  vücutta istediğin noktaya tıkla
                </span>
              )}
              {mode === 'move' && (
                <span>
                  Taşıma:{' '}
                  <strong className="text-sky-300">{selectedPlacement?.name}</strong>{' '}
                  — yeni konum için vücuda tıkla
                </span>
              )}
              {mode === 'inspect' && (
                <span>
                  İnceleme modu — tekerlekle imlecin olduğu yere yakınlaş
                </span>
              )}
            </div>
          </div>

          {/* Sağ Üst Stüdyo Işık & 360° Vitrin Dönüşü */}
          <div className="absolute top-14 right-3 z-10 flex flex-col items-end gap-1.5 sm:top-4">
            <div className="flex items-center gap-1 rounded-xl border border-zinc-800/90 bg-[#101014]/85 p-1 backdrop-blur-md">
              <Sun className="ml-1.5 h-3.5 w-3.5 text-amber-400/80" />
              {LIGHTING_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => setLightingPreset(preset.id)}
                  className={`rounded-lg px-2 py-1 text-[10px] font-medium transition ${
                    lightingPreset === preset.id
                      ? 'bg-amber-400 text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>

            <button
              onClick={() => setAutoRotate((v) => !v)}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-medium backdrop-blur-md transition ${
                autoRotate
                  ? 'border-amber-400/70 bg-amber-400/20 text-amber-200 shadow-[0_0_16px_rgba(245,158,11,0.25)]'
                  : 'border-zinc-800/90 bg-[#101014]/85 text-zinc-300 hover:border-amber-400/40 hover:text-amber-200'
              }`}
            >
              <RefreshCw
                className={`h-3 w-3 ${autoRotate ? 'animate-spin' : ''}`}
              />
              360° Vitrin
            </button>
          </div>

          {/* Alt Kamera Kısayolları */}
          <div className="absolute bottom-3 left-1/2 z-10 flex max-w-[94%] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-2xl border border-zinc-800/90 bg-[#101014]/85 p-1.5 backdrop-blur-md">
            {CAMERA_BUTTONS.map((btn) => (
              <button
                key={btn.key}
                onClick={() => canvas3DRef.current?.setCameraPreset(btn.key)}
                className="shrink-0 rounded-xl px-2.5 py-1.5 text-[11px] font-medium text-zinc-300 transition hover:bg-amber-400/15 hover:text-amber-300"
              >
                {btn.label}
              </button>
            ))}
          </div>

          {toast && (
            <div className="pointer-events-none absolute bottom-16 left-1/2 z-20 -translate-x-1/2 rounded-xl border border-amber-400/40 bg-[#141210]/95 px-4 py-2 text-center text-xs font-medium text-amber-200 shadow-lg backdrop-blur-md">
              {toast}
            </div>
          )}
        </main>

        {/* SAĞ PANEL: DÖVME AYARLARI + KATMANLAR / KAYITLI KOMBİNLER */}
        <aside
          className={`${
            mobileTab === 'controls' ? 'flex' : 'hidden'
          } min-h-0 flex-1 flex-col bg-[#101014] lg:flex lg:w-84 lg:flex-none lg:border-l lg:border-zinc-800/80`}
        >
          <div className="border-b border-zinc-800/80 p-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-amber-300/90">
                <Sliders className="h-3.5 w-3.5" />
                Dövme Ayarları
              </h2>
              <div className="flex items-center gap-1">
                <button
                  onClick={handleUndo}
                  disabled={placements.length === 0}
                  title="Son dövmeyi geri al"
                  className="rounded-lg border border-zinc-800 p-1.5 text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-100 disabled:opacity-30"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={handleClearAll}
                  disabled={placements.length === 0}
                  title="Tümünü temizle"
                  className="rounded-lg border border-zinc-800 p-1.5 text-zinc-400 transition hover:border-red-500/40 hover:text-red-300 disabled:opacity-30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Mobilde Ten Rengi Seçici */}
            <div className="mt-3 flex items-center justify-between rounded-xl border border-zinc-800/80 bg-[#15151a] px-3 py-2 xl:hidden">
              <span className="text-[11px] text-zinc-400">Ten Tonu:</span>
              <div className="flex items-center gap-2">
                {SKIN_TONES.map((tone) => (
                  <button
                    key={tone.id}
                    onClick={() => setSkinTone(tone)}
                    title={tone.name}
                    className={`h-5 w-5 rounded-full border-2 transition ${
                      skinTone.id === tone.id
                        ? 'scale-110 border-amber-300'
                        : 'border-zinc-700'
                    }`}
                    style={{ backgroundColor: tone.color }}
                  />
                ))}
              </div>
            </div>

            {selectedPlacement ? (
              <div className="mt-3.5 space-y-3.5">
                <div className="flex items-center justify-between rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2">
                  <div>
                    <div className="text-xs font-semibold text-zinc-100">
                      {selectedPlacement.name}
                    </div>
                    <div className="text-[11px] text-amber-300/80">
                      Bölge: {selectedPlacement.bodyPart}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setMode(mode === 'move' ? 'place' : 'move');
                        setMobileTab('stage');
                      }}
                      className={`rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                        mode === 'move'
                          ? 'bg-sky-400 text-zinc-950'
                          : 'border border-zinc-700 text-zinc-300 hover:border-sky-400/50 hover:text-sky-300'
                      }`}
                    >
                      Taşı
                    </button>
                    <button
                      onClick={() => handleDeletePlacement(selectedPlacement.id)}
                      className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-500/15 hover:text-red-300"
                      title="Bu dövmeyi sil"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Mürekkep Rengi Seçici (V2) */}
                <div className="flex items-center justify-between rounded-xl border border-zinc-800/90 bg-[#15151a] px-3 py-2">
                  <span className="flex items-center gap-1.5 text-xs text-zinc-400">
                    <Palette className="h-3.5 w-3.5 text-amber-400/80" />
                    Mürekkep
                  </span>
                  <div className="flex items-center gap-2">
                    {INK_COLORS.map((ink) => {
                      const activeInk =
                        (selectedPlacement.inkColor || '#111111') === ink.hex;
                      return (
                        <button
                          key={ink.id}
                          onClick={() =>
                            updateSelectedPlacement({ inkColor: ink.hex })
                          }
                          title={ink.name}
                          className={`h-5 w-5 rounded-full border-2 transition ${
                            activeInk
                              ? 'scale-110 border-amber-300 shadow-[0_0_8px_rgba(245,158,11,0.55)]'
                              : 'border-zinc-600 hover:scale-105'
                          }`}
                          style={{ backgroundColor: ink.hex }}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Çevirme ve Aynalama */}
                <div className="grid grid-cols-5 gap-1.5">
                  <button
                    onClick={() =>
                      updateSelectedPlacement({
                        flipX: !selectedPlacement.flipX,
                      })
                    }
                    title="Yatay Aynala"
                    className={`flex items-center justify-center rounded-lg border py-1.5 text-xs transition ${
                      selectedPlacement.flipX
                        ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                        : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <FlipHorizontal2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() =>
                      updateSelectedPlacement({
                        flipY: !selectedPlacement.flipY,
                      })
                    }
                    title="Dikey Aynala"
                    className={`flex items-center justify-center rounded-lg border py-1.5 text-xs transition ${
                      selectedPlacement.flipY
                        ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                        : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <FlipVertical2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() =>
                      updateSelectedPlacement({
                        rotation: normalizeAngle(selectedPlacement.rotation - 45),
                      })
                    }
                    title="45° Sola Döndür"
                    className="flex items-center justify-center gap-0.5 rounded-lg border border-zinc-800 bg-zinc-900 py-1.5 text-[11px] text-zinc-300 transition hover:border-amber-400/50 hover:text-amber-300"
                  >
                    <RotateCcw className="h-3 w-3" />
                    45°
                  </button>
                  <button
                    onClick={() =>
                      updateSelectedPlacement({
                        rotation: normalizeAngle(selectedPlacement.rotation + 45),
                      })
                    }
                    title="45° Sağa Döndür"
                    className="flex items-center justify-center gap-0.5 rounded-lg border border-zinc-800 bg-zinc-900 py-1.5 text-[11px] text-zinc-300 transition hover:border-amber-400/50 hover:text-amber-300"
                  >
                    <RotateCw className="h-3 w-3" />
                    45°
                  </button>
                  <button
                    onClick={() =>
                      updateSelectedPlacement({
                        rotation: 0,
                        flipX: false,
                        flipY: false,
                      })
                    }
                    title="Sıfırla"
                    className="rounded-lg border border-zinc-800 bg-zinc-900 py-1.5 text-[11px] font-medium text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-100"
                  >
                    0°
                  </button>
                </div>

                {/* Hassas Açı */}
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-zinc-400">Hassas Açı</span>
                    <span className="font-mono text-amber-300">
                      {selectedPlacement.rotation}°
                    </span>
                  </div>
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    step="1"
                    value={selectedPlacement.rotation}
                    onChange={(e) =>
                      updateSelectedPlacement({
                        rotation: parseInt(e.target.value, 10),
                      })
                    }
                    className="ink-slider"
                  />
                </div>

                {/* Boyut */}
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-zinc-400">Boyut</span>
                    <span className="font-mono text-amber-300">
                      ~{Math.round(selectedPlacement.size * 100)} cm
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.06"
                    max="0.48"
                    step="0.01"
                    value={selectedPlacement.size}
                    onChange={(e) =>
                      updateSelectedPlacement({ size: parseFloat(e.target.value) })
                    }
                    className="ink-slider"
                  />
                </div>

                {/* Yoğunluk */}
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-zinc-400">Mürekkep Yoğunluğu</span>
                    <span className="font-mono text-amber-300">
                      %{Math.round(selectedPlacement.opacity * 100)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.25"
                    max="1"
                    step="0.02"
                    value={selectedPlacement.opacity}
                    onChange={(e) =>
                      updateSelectedPlacement({
                        opacity: parseFloat(e.target.value),
                      })
                    }
                    className="ink-slider"
                  />
                </div>
              </div>
            ) : (
              <div className="mt-3.5 rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 p-3.5 text-center">
                <p className="text-xs text-zinc-400">
                  Katalogdan bir şablon seçip 3B modelde istediğin noktaya tıkla.
                </p>
              </div>
            )}
          </div>

          {/* Alt Sekmeli Alan: Katmanlar | Kayıtlılar */}
          <div className="flex min-h-0 flex-1 flex-col p-4">
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-zinc-800 bg-[#15151a] p-1">
              <button
                onClick={() => setRightTab('layers')}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-medium transition ${
                  rightTab === 'layers'
                    ? 'bg-zinc-800 text-amber-300'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Layers className="h-3 w-3" />
                Katmanlar ({placements.length})
              </button>
              <button
                onClick={() => setRightTab('saved')}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-medium transition ${
                  rightTab === 'saved'
                    ? 'bg-zinc-800 text-amber-300'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Bookmark className="h-3 w-3" />
                Kayıtlılar ({savedLooks.length})
              </button>
            </div>

            <div className="mt-3 flex gap-1.5">
              <input
                type="text"
                value={lookNameInput}
                onChange={(e) => setLookNameInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveCurrentLook();
                }}
                placeholder="Kombin adı (ör. Sağ Kol Ejderha)"
                maxLength={40}
                className="min-w-0 flex-1 rounded-xl border border-zinc-800 bg-[#15151a] px-2.5 py-1.5 text-[11px] text-zinc-100 placeholder-zinc-500 outline-none focus:border-amber-400/50"
              />
              <button
                onClick={handleSaveCurrentLook}
                disabled={placements.length === 0}
                className="flex shrink-0 items-center gap-1 rounded-xl border border-amber-400/40 bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-amber-200 transition hover:bg-amber-400 hover:text-zinc-950 disabled:opacity-35"
              >
                <Save className="h-3.5 w-3.5" />
                Kaydet
              </button>
            </div>

            {rightTab === 'layers' ? (
              <div className="mt-3 flex-1 space-y-2 overflow-y-auto">
                {placements.length === 0 ? (
                  <p className="text-[11px] leading-relaxed text-zinc-500">
                    Yerleştirdiğin dövmeler burada listelenir ve sayfa yenilense
                    bile tarayıcında otomatik saklanır.
                  </p>
                ) : (
                  placements.map((item) => {
                    const active = item.id === selectedPlacementId;
                    return (
                      <div
                        key={item.id}
                        onClick={() => setSelectedPlacementId(item.id)}
                        className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-2 transition ${
                          active
                            ? 'border-amber-400/60 bg-amber-500/10'
                            : 'border-zinc-800/80 bg-[#15151a] hover:border-zinc-700'
                        }`}
                      >
                        <div className="h-9 w-9 shrink-0 rounded-lg bg-[#e7d6c6] p-1">
                          <img
                            src={item.imageSrc}
                            alt={item.name}
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-medium text-zinc-100">
                            {item.name}
                          </div>
                          <div className="truncate text-[10px] text-zinc-400">
                            {item.bodyPart} · ~{Math.round(item.size * 100)} cm ·{' '}
                            {item.rotation}°
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeletePlacement(item.id);
                          }}
                          className="rounded-lg p-1 text-zinc-500 hover:bg-red-500/15 hover:text-red-300"
                          title="Sil"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            ) : (
              <div className="mt-3 flex-1 space-y-2 overflow-y-auto">
                {savedLooks.length === 0 ? (
                  <p className="text-[11px] leading-relaxed text-zinc-500">
                    Henüz kayıtlı kombin yok. Yukarıdan isim verip{' '}
                    <strong className="text-zinc-300">Kaydet</strong> dediğinde
                    farklı dövme fikirlerini kıyaslayabilirsin.
                  </p>
                ) : (
                  savedLooks.map((look) => (
                    <div
                      key={look.id}
                      onClick={() => handleLoadSavedLook(look)}
                      className="group flex cursor-pointer items-center gap-2.5 rounded-xl border border-zinc-800/90 bg-[#15151a] p-2 transition hover:border-amber-400/50"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-700/60 bg-zinc-900">
                        {look.thumbnail ? (
                          <img
                            src={look.thumbnail}
                            alt={look.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Bookmark className="h-4 w-4 text-amber-400/60" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-semibold text-zinc-100 group-hover:text-amber-200">
                          {look.name}
                        </div>
                        <div className="truncate text-[10px] text-zinc-400">
                          {look.placements?.length || 0} dövme · {look.createdAt}
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSavedLook(look.id);
                        }}
                        className="rounded-lg p-1 text-zinc-500 hover:bg-red-500/15 hover:text-red-300"
                        title="Kombini sil"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* MOBİL ALT NAVİGASYON (Telefon ekranlarında tam ekran 3B deneyim) */}
      <nav className="grid shrink-0 grid-cols-3 border-t border-zinc-800 bg-[#101014] p-1.5 lg:hidden">
        <button
          onClick={() => setMobileTab('catalog')}
          className={`flex flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition ${
            mobileTab === 'catalog'
              ? 'bg-amber-400/15 text-amber-300'
              : 'text-zinc-400'
          }`}
        >
          <Sparkles className="h-4 w-4" />
          Katalog
        </button>
        <button
          onClick={() => setMobileTab('stage')}
          className={`flex flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition ${
            mobileTab === 'stage'
              ? 'bg-amber-400/15 text-amber-300'
              : 'text-zinc-400'
          }`}
        >
          <Eye className="h-4 w-4" />
          3B Sahne
        </button>
        <button
          onClick={() => setMobileTab('controls')}
          className={`flex flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition ${
            mobileTab === 'controls'
              ? 'bg-amber-400/15 text-amber-300'
              : 'text-zinc-400'
          }`}
        >
          <Sliders className="h-4 w-4" />
          Ayarlar ({placements.length})
        </button>
      </nav>

      {/* TEKLİF BRİFİ KARTI MODALI */}
      <QuoteBriefModal
        isOpen={isBriefOpen}
        onClose={() => setIsBriefOpen(false)}
        screenshotUrl={briefScreenshot}
        onRefreshScreenshot={() =>
          setBriefScreenshot(canvas3DRef.current?.captureScreenshot() || null)
        }
        placements={placements}
        skinTone={skinTone}
        onToast={showToast}
      />
    </div>
  );
}
