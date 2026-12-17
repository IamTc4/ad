import { useEffect, useState } from 'react';
import { Calculator, CheckSquare } from 'lucide-react';

const READINESS_ITEMS = [
  { id: 'mesh', label: 'Balcony railings and high windows secured with pet-safe mesh or netting' },
  { id: 'landlord', label: 'Family or flatmates aligned and lease pet clause confirmed' },
  { id: 'vet', label: 'Nearest 24x7 veterinary clinic number saved on phone' },
  { id: 'collar', label: 'Simple nylon collar, leash, and steel water bowl ready at home' },
  { id: 'corner', label: 'Quiet sleeping mat set away from entry-door foot traffic' },
];

export default function AdoptionReadinessTools() {
  const [cityTier, setCityTier] = useState<'metro' | 'tier2'>('metro');
  const [petType, setPetType] = useState<'dog' | 'cat'>('dog');
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('apnadost_readiness_checks') || '[]');
      if (Array.isArray(saved)) setCheckedIds(saved);
    } catch {
      // Ignore
    }
  }, []);

  function toggleCheck(id: string) {
    setCheckedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem('apnadost_readiness_checks', JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }

  // Illustrative monthly & 5-year estimates (INR)
  const indieMonthly = petType === 'dog' ? (cityTier === 'metro' ? 2800 : 2100) : cityTier === 'metro' ? 1800 : 1400;
  const breedUpfront = petType === 'dog' ? 32000 : 22000;
  const breedMonthly = petType === 'dog' ? (cityTier === 'metro' ? 6200 : 4800) : cityTier === 'metro' ? 3800 : 3000;

  const indieFiveYear = indieMonthly * 60;
  const breedFiveYear = breedUpfront + breedMonthly * 60;
  const fiveYearSavings = breedFiveYear - indieFiveYear;
  const readyPct = Math.round((checkedIds.length / READINESS_ITEMS.length) * 100);

  return (
    <div style={{ display: 'grid', gap: 'var(--space-xl)' }}>
      {/* Cost Estimator */}
      <div className="panel-block">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Calculator size={22} aria-hidden="true" />
          <h2>5-year Indie vs purchased breed cost estimator</h2>
        </div>
        <p style={{ color: 'var(--color-muted)' }}>
          Illustrative Indian household estimates comparing zero-fee NGO adoption against buying a double-coated or brachycephalic breed.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" className="chip-btn" aria-pressed={petType === 'dog'} onClick={() => setPetType('dog')}>
              Dog
            </button>
            <button type="button" className="chip-btn" aria-pressed={petType === 'cat'} onClick={() => setPetType('cat')}>
              Cat
            </button>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" className="chip-btn" aria-pressed={cityTier === 'metro'} onClick={() => setCityTier('metro')}>
              Metro city
            </button>
            <button type="button" className="chip-btn" aria-pressed={cityTier === 'tier2'} onClick={() => setCityTier('tier2')}>
              Tier-2 city
            </button>
          </div>
        </div>

        <div className="readiness-compare-grid">
          <div className="readiness-box readiness-box-indie">
            <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-save)' }}>Adopted Indian Indie</span>
            <strong className="tabular" style={{ fontSize: '2rem', fontFamily: 'var(--font-display)' }}>
              ₹{indieFiveYear.toLocaleString('en-IN')}
            </strong>
            <span style={{ fontSize: '0.875rem', color: 'var(--color-muted)' }}>
              ₹0 adoption + ~₹{indieMonthly.toLocaleString('en-IN')}/mo food &amp; routine vet care
            </span>
          </div>

          <div className="readiness-box">
            <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-muted)' }}>Purchased pedigree breed</span>
            <strong className="tabular" style={{ fontSize: '2rem', fontFamily: 'var(--font-display)' }}>
              ₹{breedFiveYear.toLocaleString('en-IN')}
            </strong>
            <span style={{ fontSize: '0.875rem', color: 'var(--color-muted)' }}>
              ~₹{breedUpfront.toLocaleString('en-IN')} purchase + ~₹{breedMonthly.toLocaleString('en-IN')}/mo food, salon grooming &amp; cooling
            </span>
          </div>
        </div>

        <p style={{ fontWeight: 600, color: 'var(--color-primary-text)' }} className="tabular">
          Estimated 5-year household savings by adopting local: ~₹{fiveYearSavings.toLocaleString('en-IN')} (plus avoiding unregulated breeding mills).
        </p>
      </div>

      {/* Home Readiness Checklist */}
      <div className="panel-block">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CheckSquare size={22} aria-hidden="true" />
            <h2>First-week home readiness checklist</h2>
          </div>
          <span className="badge-pill badge-verified tabular">{readyPct}% ready</span>
        </div>

        <div style={{ display: 'grid', gap: '12px' }}>
          {READINESS_ITEMS.map((item) => (
            <label key={item.id} className="checkbox-row">
              <input type="checkbox" checked={checkedIds.includes(item.id)} onChange={() => toggleCheck(item.id)} />
              <span>{item.label}</span>
            </label>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          <a href="/adopt" className="btn btn-primary">
            Browse ready buddies
          </a>
          <a href="/#discover" className="btn btn-secondary">
            Open swipe deck
          </a>
        </div>
      </div>
    </div>
  );
}
