import PocketCard from './PocketCard';

export default function PocketGrid({ pockets }) {
  const total = pockets.reduce((sum, pocket) => sum + pocket.amount, 0);

  return (
    <section className="section-block" aria-labelledby="pockets-title">
      <div className="section-heading">
        <div>
          <p className="section-label">Alokasi pocket</p>
          <h2 id="pockets-title" className="section-title">
            Pembagian uang mingguan
          </h2>
        </div>
      </div>
      <div className="pocket-grid">
        {pockets.map((pocket) => (
          <PocketCard
            key={pocket.id}
            pocket={pocket}
            share={total > 0 ? (pocket.amount / total) * 100 : 0}
          />
        ))}
      </div>
    </section>
  );
}
