import { formatRupiah } from '../utils/format';

const icons = {
  transport: (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M5 11.5 7.2 6.8A2 2 0 0 1 9 5.8h6a2 2 0 0 1 1.8 1l2.2 4.7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="4" y="11.5" width="16" height="6.5" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8.2" cy="14.8" r="1" fill="currentColor" />
      <circle cx="15.8" cy="14.8" r="1" fill="currentColor" />
    </svg>
  ),
  jajan: (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M7 8.5h10l-1 9.5H8L7 8.5Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M9 8.5c0-2 1.2-3.5 3-3.5s3 1.5 3 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  wishlist: (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="m12 6 1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9L8.4 17l.7-4-2.9-2.8 4-.6L12 6Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  ),
  nabung: (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M6 10.5c0-2.8 2.4-4.7 5.6-4.7 1.8 0 3.4.6 4.4 1.6l1.5-.4v2.2c.3.5.5 1.1.5 1.8 0 2.8-2.4 4.7-5.6 4.7H10l-1 .8H7.5L7 15c-.6-.6-1-1.4-1-2.3V10.5Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="14.5" cy="10.2" r=".7" fill="currentColor" />
    </svg>
  ),
  investasi: (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M5 16.5h14M7 14l3-3 2.5 2.5L17 9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 9h3v3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
};

export default function PocketCard({ pocket, share = 0 }) {
  return (
    <article className="pocket-card">
      <div className="pocket-icon">{icons[pocket.id]}</div>
      <div className="pocket-body">
        <h3 className="pocket-name">{pocket.name}</h3>
      </div>
      <div className="pocket-bottom">
        <p className="pocket-amount">{formatRupiah(pocket.amount)}</p>
        <div
          className="pocket-share"
          style={{ '--share': share }}
          aria-hidden="true"
        >
          <span />
        </div>
      </div>
    </article>
  );
}
