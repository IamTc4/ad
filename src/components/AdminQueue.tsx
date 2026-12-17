import { useEffect, useState } from 'react';
import { Check, ShieldCheck, Trash2 } from 'lucide-react';
import { seedAnimals, type AnimalRecord, type AnimalStatus } from '../data/animals';

export default function AdminQueue() {
  const [customPosts, setCustomPosts] = useState<AnimalRecord[]>([]);
  const [requests, setRequests] = useState<
    { id: string; animalName: string; adopterName: string; adopterEmail: string; homeType: string; promptHook: string; createdAt: string }[]
  >([]);

  useEffect(() => {
    try {
      const posts = JSON.parse(localStorage.getItem('apnadost_custom_animals') || '[]');
      if (Array.isArray(posts)) setCustomPosts(posts);
      const reqs = JSON.parse(localStorage.getItem('apnadost_requests') || '[]');
      if (Array.isArray(reqs)) setRequests(reqs);
    } catch {
      // Ignore
    }
  }, []);

  function updateStatus(id: string, status: AnimalStatus) {
    const updated = customPosts.map((item) => (item.id === id ? { ...item, status } : item));
    setCustomPosts(updated);
    localStorage.setItem('apnadost_custom_animals', JSON.stringify(updated));
  }

  function removePost(id: string) {
    const updated = customPosts.filter((item) => item.id !== id);
    setCustomPosts(updated);
    localStorage.setItem('apnadost_custom_animals', JSON.stringify(updated));
  }

  const allQueue = [...customPosts, ...seedAnimals];

  return (
    <div style={{ display: 'grid', gap: 'var(--space-xl)' }}>
      <div className="panel-block">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <ShieldCheck size={22} aria-hidden="true" />
          <h2>Community moderation queue</h2>
        </div>
        <p style={{ color: 'var(--color-muted)' }}>
          Submissions from the 60-second post form land here as pending. Approving a local submission promotes it immediately onto this browser&apos;s live feed.
        </p>

        {customPosts.length === 0 ? (
          <p style={{ color: 'var(--color-muted)', fontSize: '0.9375rem' }}>
            No pending local submissions yet. Try creating one in <a href="/post">Post a stray</a> to test the approval pipeline.
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '12px' }}>
            {customPosts.map((animal) => (
              <div
                key={animal.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '72px minmax(0, 1fr) auto',
                  gap: '14px',
                  alignItems: 'center',
                  padding: '12px',
                  borderRadius: '14px',
                  backgroundColor: 'var(--color-surface-alt)',
                }}
              >
                <img src={animal.image} alt={animal.imageAlt} width={72} height={90} style={{ borderRadius: '10px', objectFit: 'cover' }} />
                <div>
                  <strong>{animal.name}</strong> ({animal.status})
                  <div style={{ fontSize: '0.875rem', color: 'var(--color-muted)' }}>
                    {animal.area}, {animal.city} ({animal.listingType})
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => updateStatus(animal.id, 'approved')}>
                    <Check size={15} aria-hidden="true" />
                    <span>Approve</span>
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => removePost(animal.id)} aria-label={`Delete ${animal.name}`}>
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="panel-block">
        <h3>Recent adoption requests ({requests.length})</h3>
        {requests.length === 0 ? (
          <p style={{ color: 'var(--color-muted)', fontSize: '0.9375rem' }}>
            Saved enquiries from this browser appear here for review.
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '10px' }}>
            {requests.map((r) => (
              <div key={r.id} style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'var(--color-surface-alt)' }}>
                <strong>{r.adopterName}</strong> applied for <strong>{r.animalName}</strong> ({r.homeType})
                {r.promptHook && <div style={{ fontSize: '0.875rem', color: 'var(--color-muted)' }}>Prompt hook: {r.promptHook}</div>}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="panel-block">
        <h3>Directory status overview ({allQueue.length} listings)</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9375rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-rule)' }}>
                <th style={{ padding: '10px 8px' }}>Animal</th>
                <th style={{ padding: '10px 8px' }}>City</th>
                <th style={{ padding: '10px 8px' }}>Category</th>
                <th style={{ padding: '10px 8px' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {allQueue.map((row) => (
                <tr key={row.id} style={{ borderBottom: '1px solid var(--color-rule)' }}>
                  <td style={{ padding: '10px 8px', fontWeight: 600 }}>
                    <a href={`/animal/${row.slug}`}>{row.name}</a>
                  </td>
                  <td style={{ padding: '10px 8px' }}>
                    {row.area}, {row.city}
                  </td>
                  <td style={{ padding: '10px 8px' }}>{row.listingType}</td>
                  <td style={{ padding: '10px 8px' }}>{row.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
