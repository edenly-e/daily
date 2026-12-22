import { formatRupiah } from '../utils/format';

export default function SummaryCard({
  totalIncome,
  periodLabel,
  periodStatus,
  isDefault,
}) {
  return (
    <section className="summary-card panel" aria-labelledby="summary-title">
      <div className="summary-main">
        <h2 id="summary-title" className="summary-title">
          Total pemasukan mingguan
        </h2>
        <p className="summary-amount">{formatRupiah(totalIncome)}</p>
        {isDefault && <p className="summary-note">Nilai default tampilan awal</p>}
      </div>
      <div className="summary-meta">
        <div className="meta-block">
          <p className="meta-label">Periode aktif</p>
          <p className="meta-value">{periodLabel}</p>
        </div>
        <div className="meta-block">
          <p className="meta-label">Status</p>
          <p className="status-pill">
            <span className="status-dot" aria-hidden="true" />
            {periodStatus}
          </p>
        </div>
      </div>
    </section>
  );
}
