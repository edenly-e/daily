import { pockets } from '../data/dummyData';

export const STORAGE_PREFIX = 'daily-spending.';
export const STORAGE_KEY = `${STORAGE_PREFIX}lastCalculation`;
export const HISTORY_KEY = `${STORAGE_PREFIX}history`;
export const MAX_WEEKS = 4;

const POCKET_IDS = pockets.map((pocket) => pocket.id);

function parsePockets(source) {
  if (!source || typeof source !== 'object') return null;
  const validPockets = {};
  for (const id of POCKET_IDS) {
    const amount = Number(source[id]);
    if (!Number.isFinite(amount) || amount < 0) return null;
    validPockets[id] = amount;
  }
  return validPockets;
}

export function loadCalculation() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    const salary = Number(parsed?.salary);
    if (!Number.isFinite(salary) || salary <= 0) return null;

    const week = Number(parsed?.week);
    const activeWeek = Number.isInteger(week) && week >= 1 && week <= MAX_WEEKS
      ? week
      : 1;

    const validPockets = parsePockets(parsed?.pockets);
    if (!validPockets) return null;

    return {
      salary,
      week: activeWeek,
      pockets: validPockets,
      defaultInput: Boolean(parsed?.defaultInput),
    };
  } catch {
    return null;
  }
}

export function saveCalculation(salary, allocation, week = 1, defaultInput = false) {
  try {
    const pocketsData = Object.fromEntries(
      POCKET_IDS.map((id) => [id, allocation[id]]),
    );
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ salary, week, pockets: pocketsData, defaultInput }),
    );
  } catch {
    return;
  }
}

export function loadHistory() {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const seenWeeks = new Set();
    const records = [];
    for (const item of parsed) {
      const week = Number(item?.week);
      const salary = Number(item?.salary);
      const validPockets = parsePockets(item?.pockets);
      const date = typeof item?.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.date)
        ? item.date
        : null;

      if (
        !Number.isInteger(week) ||
        week < 1 ||
        week > MAX_WEEKS ||
        seenWeeks.has(week) ||
        !Number.isFinite(salary) ||
        salary <= 0 ||
        !validPockets ||
        !date
      ) {
        continue;
      }

      seenWeeks.add(week);
      records.push({ week, date, salary, pockets: validPockets });
    }

    return records.sort((a, b) => a.week - b.week).slice(0, MAX_WEEKS);
  } catch {
    return [];
  }
}

export function saveHistory(records) {
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(records));
  } catch {
    return;
  }
}

export function upsertHistoryRecord(records, record) {
  const others = records.filter((item) => item.week !== record.week);
  return [...others, record]
    .sort((a, b) => a.week - b.week)
    .slice(0, MAX_WEEKS);
}

export function clearAllData() {
  try {
    const storage = window.localStorage;
    const keys = [];
    for (let i = 0; i < storage.length; i += 1) {
      const key = storage.key(i);
      if (key) keys.push(key);
    }
    for (const key of keys) {
      if (key.startsWith(STORAGE_PREFIX)) {
        storage.removeItem(key);
      }
    }
  } catch {
    return;
  }
}
