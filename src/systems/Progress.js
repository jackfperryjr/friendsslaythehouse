const STORAGE_KEY = 'friendsslaythehouse.progress.v1';

// Best time + the looks it took per level, plus the last character picked, kept
// in localStorage. Wrapped in try/catch because private-browsing modes throw
// on access — losing the record is fine, crashing the game is not.
function read() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {};
  } catch {
    return {};
  }
}

function write(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* storage unavailable — play on without a record */
  }
}

export function getBest(levelId) {
  return read().levels?.[levelId] ?? null;
}

export function recordRun(levelId, { timeMs, looks }) {
  const data = read();
  data.levels ??= {};
  const previous = data.levels[levelId];
  const isBest = !previous || timeMs < previous.timeMs;
  data.levels[levelId] = isBest ? { timeMs, looks } : previous;
  data.levels[levelId].cleared = true;
  write(data);
  return isBest;
}

export function isCleared(levelId) {
  return !!getBest(levelId)?.cleared;
}

export function getCharacter() {
  return read().character ?? null;
}

export function setCharacter(key) {
  const data = read();
  data.character = key;
  write(data);
}

export function formatTime(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
