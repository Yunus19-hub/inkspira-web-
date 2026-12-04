// Tarayıcı yerel hafızası (localStorage) yönetimi
// Kota aşımı veya bozuk veri durumlarında uygulamanın çökmesini engelleyen güvenli sarmalayıcı.

const DRAFT_KEY = 'inkspira_v1_draft';
const SAVED_LOOKS_KEY = 'inkspira_v1_saved_looks';
const MAX_SAVED_LOOKS = 12;

export function loadDraft() {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.placements)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveDraft(draft) {
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    return { ok: true };
  } catch (err) {
    // Genelde çok büyük özel PNG yüklendiğinde tarayıcı 5 MB kotası aşılabilir
    return { ok: false, reason: 'quota', error: err };
  }
}

export function loadSavedLooks() {
  try {
    const raw = window.localStorage.getItem(SAVED_LOOKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistSavedLooks(looks) {
  try {
    const trimmed = looks.slice(0, MAX_SAVED_LOOKS);
    window.localStorage.setItem(SAVED_LOOKS_KEY, JSON.stringify(trimmed));
    return { ok: true, looks: trimmed };
  } catch (err) {
    return { ok: false, reason: 'quota', error: err };
  }
}
