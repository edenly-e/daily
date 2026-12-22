import { formatRupiah } from '../utils/format';

export default function IncomeInputPanel({
  value,
  onChange,
  handleCalculate,
  error,
  totalAllocation,
  isDefault,
}) {
  return (
    <section className="panel input-panel" aria-labelledby="income-title">
      <div className="section-heading section-heading-compact">
        <div>
          <p className="section-label">Input gaji</p>
          <h2 id="income-title" className="section-title">
            Hitung alokasi otomatis
          </h2>
        </div>
        <span className="soft-badge">Kalkulator aktif</span>
      </div>
      <form
        className="income-form"
        onSubmit={handleCalculate}
        aria-label="Form input gaji"
      >
        <label className="field" htmlFor="income-input">
          <span className="field-label">Nominal gaji mingguan</span>
          <div className="field-input-wrap">
            <span className="field-prefix">Rp</span>
            <input
              id="income-input"
              className="field-input"
              type="text"
              inputMode="numeric"
              placeholder="Masukkan nominal gaji"
              value={value}
              onChange={onChange}
              aria-invalid={Boolean(error)}
              aria-describedby="income-helper"
            />
          </div>
        </label>
        <button type="submit" className="primary-button">
          Hitung pembagian
        </button>
      </form>
      <p
        id="income-helper"
        className="helper-text"
        role={error ? 'alert' : undefined}
      >
        {error ||
          `${isDefault ? 'Total alokasi default' : 'Total alokasi'}: ${formatRupiah(totalAllocation)}`}
      </p>
    </section>
  );
}
