import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { seedAnimals, type AnimalRecord } from '../data/animals';

export default function ShortlistShareView() {
  const [items, setItems] = useState<AnimalRecord[]>([]);
  const [votes, setVotes] = useState<Record<string, number>>({});

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const idsParam = params.get('ids');
    let targetIds: string[] = [];

    if (idsParam) {
      targetIds = idsParam.split(',').filter(Boolean);
    } else {
      try {
        targetIds = JSON.parse(localStorage.getItem('apnadost_saved') || '[]');
      } catch {
        targetIds = [];
      }
    }

    const custom: AnimalRecord[] = (() => {
      try {
        return JSON.parse(localStorage.getItem('apnadost_custom_animals') || '[]');
      } catch {
        return [];
      }
    })();

    const all = [...custom, ...seedAnimals];
    const matched = targetIds.length > 0 ? all.filter((a) => targetIds.includes(a.id)) : seedAnimals.slice(0, 3);
    setItems(matched);

    try {
      const savedVotes = JSON.parse(localStorage.getItem('apnadost_family_votes') || '{}');
      setVotes(savedVotes);
    } catch {
      // Ignore
    }
  }, []);

  function vote(id: string) {
    const next = { ...votes, [id]: (votes[id] || 0) + 1 };
    setVotes(next);
    try {
      localStorage.setItem('apnadost_family_votes', JSON.stringify(next));
    } catch {
      // Ignore
    }
  }

  return (
    <div className="animal-grid">
      {items.map((animal) => (
        <article key={animal.id} className="grid-card">
          <a href={`/animal/${animal.slug}`} className="grid-card-media">
            <img src={animal.image} alt={animal.imageAlt} width={480} height={600} />
          </a>
          <div className="grid-card-body">
            <div>
              <h3>{animal.name}</h3>
              <p className="grid-card-meta">
                {animal.ageLabel}, {animal.area}, {animal.city}
              </p>
            </div>
            <p style={{ fontSize: '0.9375rem', color: 'var(--color-muted)' }}>
              {animal.prompts[0]?.answer || animal.story}
            </p>
            <div className="grid-card-actions">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => vote(animal.id)}>
                <Heart size={15} aria-hidden="true" />
                <span className="tabular">Vote ({votes[animal.id] || 0})</span>
              </button>
              <a href={`/animal/${animal.slug}`} className="btn btn-primary btn-sm">
                View &amp; adopt
              </a>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
