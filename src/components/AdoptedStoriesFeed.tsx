import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { loadAdoptedRecords, type AdoptedConfirmationRecord } from '../utils/clientTools';

export default function AdoptedStoriesFeed({
  serverRecords = [],
}: {
  serverRecords?: AdoptedConfirmationRecord[];
}) {
  const [records, setRecords] = useState<AdoptedConfirmationRecord[]>(serverRecords);

  useEffect(() => {
    const local = loadAdoptedRecords();
    const seen = new Set(serverRecords.map((r) => r.animalId));
    const merged = [...serverRecords, ...local.filter((r) => !seen.has(r.animalId))];
    setRecords(merged);
  }, [serverRecords]);

  if (records.length === 0) return null;

  return (
    <div style={{ marginBottom: '36px' }}>
      <h2 style={{ marginBottom: '16px' }}>Recently confirmed community adoptions</h2>
      <div className="animal-grid">
        {records.map((rec) => (
          <article key={rec.animalId} className="grid-card">
            <a href={`/animal/${rec.animalSlug}`} className="grid-card-media">
              <img src={rec.image} alt={rec.imageAlt} width={480} height={600} />
            </a>
            <div className="grid-card-body">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-save)', fontSize: '0.875rem', fontWeight: 700, marginBottom: '4px' }}>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>Adopted (₹0 Fee)</span>
                </div>
                <h3>
                  <a href={`/animal/${rec.animalSlug}`} style={{ textDecoration: 'none' }}>
                    {rec.animalName}
                  </a>
                </h3>
                <p className="grid-card-meta">
                  Adopted by {rec.adopterName} in {rec.adopterCity}
                </p>
              </div>
              <p style={{ fontSize: '0.9375rem', color: 'var(--color-muted)' }}>{rec.experienceNote}</p>
              <a href={`/animal/${rec.animalSlug}`} className="btn btn-secondary btn-sm">
                View signed page
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
