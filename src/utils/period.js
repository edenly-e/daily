import { formatDateISO } from './format';
import { MAX_WEEKS, upsertHistoryRecord } from './storage';

export function calculateWeekDate(history, targetWeek, today = new Date()) {
  const existing = history.find((item) => item.week === targetWeek);
  if (existing) return existing.date;

  if (targetWeek === 1) {
    return formatDateISO(today);
  }

  const week1 = history.find((item) => item.week === 1);
  const baseDate = week1 ? week1.date : formatDateISO(today);

  const [y, m, d] = baseDate.split('-').map(Number);
  const targetDate = new Date(y, m - 1, d + (targetWeek - 1) * 7);
  return formatDateISO(targetDate);
}

export function resolveCalculation({
  salary,
  allocation,
  history,
  activeWeek,
  lastCalculatedSalary,
  today = new Date(),
}) {
  const existingForActive = history.find((item) => item.week === activeWeek);
  const isRepeatedClick =
    Boolean(existingForActive) && salary === lastCalculatedSalary;

  if (history.length >= MAX_WEEKS) {
    return {
      requiresConfirmation: true,
      history: [
        {
          week: 1,
          date: formatDateISO(today),
          salary,
          pockets: allocation,
        },
      ],
      activeWeek: 1,
    };
  }

  let targetWeek = activeWeek;
  if (existingForActive && !isRepeatedClick && activeWeek < MAX_WEEKS) {
    const nextWeek = activeWeek + 1;
    if (!history.some((item) => item.week === nextWeek)) {
      targetWeek = nextWeek;
    }
  }

  const date = calculateWeekDate(history, targetWeek, today);
  const record = {
    week: targetWeek,
    date,
    salary,
    pockets: allocation,
  };

  return {
    requiresConfirmation: false,
    history: upsertHistoryRecord(history, record),
    activeWeek: targetWeek,
  };
}
