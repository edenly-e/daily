import { useState } from 'react';
import Header from './components/Header';
import SummaryCard from './components/SummaryCard';
import PocketGrid from './components/PocketGrid';
import IncomeInputPanel from './components/IncomeInputPanel';
import HistoryPanel from './components/HistoryPanel';
import { pockets, weeklySummary } from './data/dummyData';
import { calculatePockets } from './utils/calculatePockets';
import { formatDateDisplay, formatDateISO, formatNumber } from './utils/format';
import { resolveCalculation } from './utils/period';
import {
  clearAllData,
  loadCalculation,
  loadHistory,
  saveCalculation,
  saveHistory,
  upsertHistoryRecord,
} from './utils/storage';
import './App.css';

const DEFAULT_SALARY = weeklySummary.totalIncome;
const DEFAULT_ALLOCATION = Object.fromEntries(
  pockets.map((pocket) => [pocket.id, pocket.amount]),
);
const POCKET_NAMES = pockets.map(({ id, name }) => ({ id, name }));

function parseSalaryInput(raw) {
  const digits = raw
    .replace(/\D/g, '')
    .replace(/^0+(?=\d)/, '')
    .slice(0, 12);
  return digits ? formatNumber(Number(digits)) : '';
}

export default function App() {
  const [saved] = useState(() => loadCalculation());
  const [salaryInput, setSalaryInput] = useState(() =>
    saved && !saved.defaultInput ? '' : formatNumber(DEFAULT_SALARY),
  );
  const [error, setError] = useState('');
  const [totalIncome, setTotalIncome] = useState(() =>
    saved ? saved.salary : DEFAULT_SALARY,
  );
  const [allocation, setAllocation] = useState(() =>
    saved ? saved.pockets : DEFAULT_ALLOCATION,
  );
  const [activeWeek, setActiveWeek] = useState(() => (saved ? saved.week : 1));
  const [isDefault, setIsDefault] = useState(() => !saved);
  const [history, setHistory] = useState(() => loadHistory());
  const [lastCalculatedSalary, setLastCalculatedSalary] = useState(() =>
    saved ? saved.salary : null,
  );

  const totalAllocation = Object.values(allocation).reduce(
    (sum, amount) => sum + amount,
    0,
  );

  const activePockets = pockets.map((pocket) => ({
    ...pocket,
    amount: allocation[pocket.id],
  }));

  function handleSalaryChange(event) {
    const raw = event.target.value;
    if (raw.includes('-')) {
      setError('Nominal gaji tidak boleh negatif.');
      return;
    }
    setSalaryInput(parseSalaryInput(raw));
    setError('');
  }

  function handleCalculate(event) {
    event.preventDefault();
    const salary = Number(salaryInput.replace(/\D/g, ''));

    if (!salaryInput.trim() || salary === 0) {
      setError('Masukkan nominal gaji lebih dari Rp0.');
      return;
    }

    const nextAllocation = calculatePockets(salary);
    const result = resolveCalculation({
      salary,
      allocation: nextAllocation,
      history,
      activeWeek,
      lastCalculatedSalary,
    });

    if (result.requiresConfirmation) {
      const confirmed = window.confirm(
        'Periode 4 minggu telah selesai. Seluruh riwayat Minggu 1 sampai Minggu 4 akan dihapus dan digantikan periode baru dengan gaji ini. Lanjutkan?',
      );
      if (!confirmed) return;
    }

    setHistory(result.history);
    saveHistory(result.history);
    setActiveWeek(result.activeWeek);
    setLastCalculatedSalary(salary);
    setTotalIncome(salary);
    setAllocation(nextAllocation);
    setIsDefault(false);
    setSalaryInput(
      result.requiresConfirmation ? formatNumber(DEFAULT_SALARY) : '',
    );
    setError('');
    saveCalculation(
      salary,
      nextAllocation,
      result.activeWeek,
      result.requiresConfirmation,
    );
  }

  function handleSaveEdit(week, salary) {
    if (!Number.isFinite(salary) || salary <= 0) {
      return 'Masukkan nominal gaji lebih dari Rp0.';
    }

    const current = history.find((item) => item.week === week);
    const nextAllocation = calculatePockets(salary);
    const nextHistory = upsertHistoryRecord(history, {
      week,
      date: current ? current.date : formatDateISO(new Date()),
      salary,
      pockets: nextAllocation,
    });

    setHistory(nextHistory);
    saveHistory(nextHistory);

    if (week === activeWeek) {
      setTotalIncome(salary);
      setAllocation(nextAllocation);
      setLastCalculatedSalary(salary);
      setIsDefault(false);
      saveCalculation(salary, nextAllocation, week);
    }

    return null;
  }

  function handleReset() {
    const confirmed = window.confirm(
      'Hapus seluruh data tersimpan dan kembalikan ke Minggu 1 dengan nilai default?',
    );
    if (!confirmed) return;

    clearAllData();
    setSalaryInput(formatNumber(DEFAULT_SALARY));
    setError('');
    setTotalIncome(DEFAULT_SALARY);
    setAllocation(DEFAULT_ALLOCATION);
    setActiveWeek(1);
    setIsDefault(true);
    setHistory([]);
    setLastCalculatedSalary(null);
  }

  const activeHistoryItem = history.find((item) => item.week === activeWeek);
  const activePeriodDate = activeHistoryItem
    ? formatDateDisplay(activeHistoryItem.date)
    : weeklySummary.periodLabel;

  return (
    <div className="app-shell">
      <div className="app-container">
        <Header />
        <main className="dashboard">
          <SummaryCard
            totalIncome={totalIncome}
            periodLabel={
              isDefault
                ? 'Belum ada periode aktif'
                : `Minggu ${activeWeek} · ${activePeriodDate}`
            }
            periodStatus={isDefault ? 'Nilai default' : 'Minggu aktif'}
            isDefault={isDefault}
          />
          <PocketGrid pockets={activePockets} />
          <div className="dashboard-lower">
            <IncomeInputPanel
              value={salaryInput}
              onChange={handleSalaryChange}
              handleCalculate={handleCalculate}
              error={error}
              totalAllocation={totalAllocation}
              isDefault={isDefault}
            />
            <HistoryPanel
              items={history}
              pocketNames={POCKET_NAMES}
              onSaveEdit={handleSaveEdit}
            />
          </div>
        </main>
        <footer className="footer">
          <button type="button" className="reset-button" onClick={handleReset}>
            Reset Data
          </button>
        </footer>
      </div>
    </div>
  );
}
