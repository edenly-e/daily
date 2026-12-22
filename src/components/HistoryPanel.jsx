import { useState } from 'react';
import { formatDateDisplay, formatNumber, formatRupiah } from '../utils/format';
import { MAX_WEEKS } from '../utils/storage';

export default function HistoryPanel({ items, pocketNames, onSaveEdit }) {
  const [openWeek, setOpenWeek] = useState(null);
  const [editingWeek, setEditingWeek] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [editError, setEditError] = useState('');

  const activeOpenWeek = items.some((item) => item.week === openWeek)
    ? openWeek
    : null;
  const activeEditingWeek = items.some((item) => item.week === editingWeek)
    ? editingWeek
    : null;

  function handleToggle(week) {
    if (activeOpenWeek === week) {
      setOpenWeek(null);
      setEditingWeek(null);
      setEditError('');
      return;
    }
    setOpenWeek(week);
    setEditingWeek(null);
    setEditError('');
  }

  function startEdit(item) {
    setEditingWeek(item.week);
    setEditValue(formatNumber(item.salary));
    setEditError('');
  }

  function cancelEdit() {
    setEditingWeek(null);
    setEditError('');
  }

  function handleEditChange(event) {
    const raw = event.target.value;
    if (raw.includes('-')) {
      setEditError('Nominal gaji tidak boleh negatif.');
      return;
    }
    const digits = raw
      .replace(/\D/g, '')
      .replace(/^0+(?=\d)/, '')
      .slice(0, 12);
    setEditValue(digits ? formatNumber(Number(digits)) : '');
    setEditError('');
  }

  function handleEditSubmit(event, week) {
    event.preventDefault();
    const salary = Number(editValue.replace(/\D/g, ''));
    if (!editValue.trim() || salary === 0) {
      setEditError('Masukkan nominal gaji lebih dari Rp0.');
      return;
    }
    const error = onSaveEdit(week, salary);
    if (error) {
      setEditError(error);
      return;
    }
    cancelEdit();
  }

  return (
    <section className="panel history-panel" aria-labelledby="history-title">
      <div className="section-heading section-heading-compact">
        <div>
          <p className="section-label">Riwayat mingguan</p>
          <h2 id="history-title" className="section-title">
            Periode sebelumnya
          </h2>
        </div>
        <span className="soft-badge muted">
          {items.length}/{MAX_WEEKS} minggu
        </span>
      </div>

      {items.length === 0 ? (
        <div className="history-empty-hint">
          <span className="hint-icon" aria-hidden="true">◎</span>
          <p>
            Belum ada riwayat pemasukan mingguan. Hitung gaji untuk mencatat
            Minggu 1.
          </p>
        </div>
      ) : (
        <ul className="history-list">
          {items.map((item) => {
            const isOpen = activeOpenWeek === item.week;
            const isEditing = activeEditingWeek === item.week;
            return (
              <li key={item.week} className="history-item">
                <button
                  type="button"
                  className="history-toggle"
                  onClick={() => handleToggle(item.week)}
                  aria-expanded={isOpen}
                  aria-controls={`history-detail-${item.week}`}
                >
                  <div className="history-main">
                    <p className="history-period">
                      Minggu {item.week} · {formatDateDisplay(item.date)}
                    </p>
                    <p className="history-note">Pemasukan mingguan tercatat</p>
                  </div>
                  <div className="history-side">
                    <p className="history-amount">{formatRupiah(item.salary)}</p>
                    <span className="history-status">
                      {isOpen ? 'Tutup detail' : 'Lihat detail'}
                    </span>
                  </div>
                </button>
                {isOpen && (
                  <div
                    id={`history-detail-${item.week}`}
                    className="history-detail"
                  >
                    {pocketNames.map((pocket) => (
                      <div key={pocket.id} className="history-detail-row">
                        <span>{pocket.name}</span>
                        <strong>{formatRupiah(item.pockets[pocket.id])}</strong>
                      </div>
                    ))}
                    {isEditing ? (
                      <>
                        <form
                          className="income-form history-edit-form"
                          onSubmit={(event) => handleEditSubmit(event, item.week)}
                        >
                          <label
                            className="field"
                            htmlFor={`edit-income-${item.week}`}
                          >
                            <span className="field-label">
                              Perbaiki nominal Minggu {item.week}
                            </span>
                            <div className="field-input-wrap">
                              <span className="field-prefix">Rp</span>
                              <input
                                id={`edit-income-${item.week}`}
                                className="field-input"
                                type="text"
                                inputMode="numeric"
                                value={editValue}
                                onChange={handleEditChange}
                                aria-invalid={Boolean(editError)}
                              />
                            </div>
                          </label>
                          <button type="submit" className="primary-button">
                            Simpan
                          </button>
                          <button
                            type="button"
                            className="reset-button"
                            onClick={cancelEdit}
                          >
                            Batal
                          </button>
                        </form>
                        {editError && (
                          <p className="helper-text" role="alert">
                            {editError}
                          </p>
                        )}
                      </>
                    ) : (
                      <div className="history-actions">
                        <button
                          type="button"
                          className="reset-button"
                          onClick={() => startEdit(item)}
                        >
                          Edit nominal
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
