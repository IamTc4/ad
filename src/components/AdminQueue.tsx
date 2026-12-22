import React, { useEffect, useState } from 'react';
import { AlertTriangle, Check, Lock, LogOut, ShieldCheck, Trash2, X } from 'lucide-react';
import { seedAnimals, type AnimalRecord, type AnimalStatus } from '../data/animals';
import type { AdoptedConfirmationRecord } from '../utils/clientTools';

interface ServerQueueData {
  configured: boolean;
  authorized: boolean;
  pendingAnimals?: (AnimalRecord & { reportCount: number })[];
  flaggedAnimals?: (AnimalRecord & { reportCount: number })[];
  allDbAnimals?: (AnimalRecord & { reportCount: number })[];
  requests?: {
    id: string;
    animalName: string;
    adopterName: string;
    adopterEmail: string;
    homeType: string;
    promptHook: string | null;
    createdAt: string;
  }[];
  reports?: {
    id: string;
    animalId: string;
    reason: string;
    details: string | null;
    createdAt: string;
  }[];
  confirmations?: AdoptedConfirmationRecord[];
}

export default function AdminQueue() {
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [passphrase, setPassphrase] = useState('');
  const [authError, setAuthError] = useState('');
  const [actionError, setActionError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [pendingPosts, setPendingPosts] = useState<(AnimalRecord & { reportCount?: number })[]>([]);
  const [flaggedPosts, setFlaggedPosts] = useState<(AnimalRecord & { reportCount?: number })[]>([]);
  const [dbAnimals, setDbAnimals] = useState<(AnimalRecord & { reportCount?: number })[]>([]);
  const [requests, setRequests] = useState<NonNullable<ServerQueueData['requests']>>([]);
  const [reports, setReports] = useState<NonNullable<ServerQueueData['reports']>>([]);
  const [confirmations, setConfirmations] = useState<AdoptedConfirmationRecord[]>([]);

  // Local fallback queue (only used when ADMIN_TOKEN / D1 isn't configured yet)
  const [localPosts, setLocalPosts] = useState<AnimalRecord[]>([]);

  async function loadServerQueue() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/queue');
      const data = (await res.json()) as ServerQueueData;
      setConfigured(Boolean(data.configured));
      setAuthorized(Boolean(data.authorized));
      if (data.authorized) {
        setPendingPosts(data.pendingAnimals || []);
        setFlaggedPosts(data.flaggedAnimals || []);
        setDbAnimals(data.allDbAnimals || []);
        setRequests(data.requests || []);
        setReports(data.reports || []);
        setConfirmations(data.confirmations || []);
      }
    } catch {
      setConfigured(false);
      setAuthorized(false);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadServerQueue();
    try {
      const posts = JSON.parse(localStorage.getItem('apnadost_custom_animals') || '[]');
      if (Array.isArray(posts)) setLocalPosts(posts);
    } catch {
      // Ignore
    }
  }, []);

  async function handleLogin(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: passphrase }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setAuthError(data.error || 'Login failed.');
        return;
      }
      setPassphrase('');
      await loadServerQueue();
    } catch {
      setAuthError('Could not connect to admin authentication endpoint.');
    }
  }

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAuthorized(false);
  }

  async function moderateServerAnimal(id: string, status: AnimalStatus | 'rejected') {
    setActionError('');
    try {
      const res = await fetch(`/api/admin/animals/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setActionError(data.error || 'Could not update listing status.');
        return;
      }
      await loadServerQueue();
    } catch {
      setActionError('Network error while updating listing.');
    }
  }

  async function deleteServerAnimal(id: string) {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    setActionError('');
    setConfirmDeleteId(null);
    try {
      const res = await fetch(`/api/admin/animals/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setActionError(data.error || 'Could not delete listing.');
        return;
      }
      await loadServerQueue();
    } catch {
      setActionError('Network error while deleting listing.');
    }
  }

  function updateLocalStatus(id: string, status: AnimalStatus) {
    const updated = localPosts.map((item) => (item.id === id ? { ...item, status } : item));
    setLocalPosts(updated);
    localStorage.setItem('apnadost_custom_animals', JSON.stringify(updated));
  }

  function removeLocalPost(id: string) {
    const updated = localPosts.filter((item) => item.id !== id);
    setLocalPosts(updated);
    localStorage.setItem('apnadost_custom_animals', JSON.stringify(updated));
  }

  if (loading) {
    return (
      <div className="panel-block">
        <p style={{ color: 'var(--color-muted)' }}>Checking moderator session...</p>
      </div>
    );
  }

  if (!configured) {
    return (
      <div style={{ display: 'grid', gap: 'var(--space-lg)' }}>
        <div className="panel-block">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Lock size={20} aria-hidden="true" />
            <h2>Moderator login not configured yet</h2>
          </div>
          <p style={{ color: 'var(--color-muted)' }}>
            To protect this moderation queue in production, set <code>ADMIN_TOKEN</code> via{' '}
            <code>npx wrangler secret put ADMIN_TOKEN</code> and bind your Cloudflare D1 database (<code>DB</code>).
          </p>
        </div>

        {localPosts.length > 0 && (
          <div className="panel-block">
            <h3>Local browser demo drafts ({localPosts.length})</h3>
            <div style={{ display: 'grid', gap: '12px' }}>
              {localPosts.map((animal) => (
                <div key={animal.id} className="admin-queue-item">
                  <img src={animal.image} alt={animal.imageAlt} width={72} height={90} style={{ borderRadius: '10px', objectFit: 'cover' }} />
                  <div>
                    <strong>{animal.name}</strong> ({animal.status})
                    <div style={{ fontSize: '0.875rem', color: 'var(--color-muted)' }}>
                      {animal.area}, {animal.city} ({animal.listingType})
                    </div>
                  </div>
                  <div className="admin-queue-actions">
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => updateLocalStatus(animal.id, 'approved')}>
                      <Check size={15} aria-hidden="true" />
                      <span>Approve</span>
                    </button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => removeLocalPost(animal.id)} aria-label={`Delete ${animal.name}`}>
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (!authorized) {
    return (
      <form className="panel-block form-stack" style={{ maxWidth: '460px' }} onSubmit={handleLogin}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Lock size={20} aria-hidden="true" />
          <h2>Moderator sign in</h2>
        </div>
        <p style={{ color: 'var(--color-muted)', fontSize: '0.9375rem' }}>
          Enter the Worker moderator passphrase (<code>ADMIN_TOKEN</code>) to approve listings, review reports, and manage enquiries.
        </p>
        <div className="field">
          <label htmlFor="admin-passphrase" className="field-label">
            Moderator passphrase
          </label>
          <input
            id="admin-passphrase"
            type="password"
            className="input"
            required
            value={passphrase}
            onChange={(e) => setPassphrase(e.target.value)}
            placeholder="Enter ADMIN_TOKEN"
          />
        </div>
        {authError && (
          <p role="alert" style={{ color: 'var(--color-urgent)', fontWeight: 600, fontSize: '0.875rem' }}>
            {authError}
          </p>
        )}
        <button type="submit" className="btn btn-primary">
          Unlock moderation queue
        </button>
      </form>
    );
  }

  const allQueue = [...dbAnimals, ...seedAnimals];

  return (
    <div style={{ display: 'grid', gap: 'var(--space-xl)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <ShieldCheck size={22} aria-hidden="true" />
          <strong>Authenticated moderator session</strong>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
          <LogOut size={15} aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </div>

      {actionError && (
        <p role="alert" style={{ color: 'var(--color-urgent)', fontWeight: 600 }}>
          {actionError}
        </p>
      )}

      {/* Pending Approval Queue */}
      <div className="panel-block">
        <h2>Pending community submissions ({pendingPosts.length})</h2>
        {pendingPosts.length === 0 ? (
          <p style={{ color: 'var(--color-muted)', fontSize: '0.9375rem' }}>
            No pending submissions right now.
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '12px' }}>
            {pendingPosts.map((animal) => (
              <div key={animal.id} className="admin-queue-item">
                <img src={animal.image} alt={animal.imageAlt} width={72} height={90} style={{ borderRadius: '10px', objectFit: 'cover' }} />
                <div>
                  <strong>{animal.name}</strong> ({animal.species}, {animal.listingType})
                  <div style={{ fontSize: '0.875rem', color: 'var(--color-muted)' }}>
                    {animal.area}, {animal.city} — {animal.story.slice(0, 90)}
                  </div>
                </div>
                <div className="admin-queue-actions">
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => moderateServerAnimal(animal.id, 'approved')}>
                    <Check size={15} aria-hidden="true" />
                    <span>Approve</span>
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => moderateServerAnimal(animal.id, 'rejected')}>
                    <X size={15} aria-hidden="true" />
                    <span>Reject</span>
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => deleteServerAnimal(animal.id)} aria-label={`Delete ${animal.name}`}>
                    <Trash2 size={15} aria-hidden="true" />
                    {confirmDeleteId === animal.id && <span>Confirm</span>}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reported / Auto-Hidden Queue */}
      <div className="panel-block">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertTriangle size={20} aria-hidden="true" />
          <h3>Flagged &amp; reported listings ({flaggedPosts.length})</h3>
        </div>
        {flaggedPosts.length === 0 ? (
          <p style={{ color: 'var(--color-muted)', fontSize: '0.9375rem' }}>
            No reported listings right now.
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '12px' }}>
            {flaggedPosts.map((animal) => (
              <div key={animal.id} className="admin-queue-item">
                <img src={animal.image} alt={animal.imageAlt} width={72} height={90} style={{ borderRadius: '10px', objectFit: 'cover' }} />
                <div>
                  <strong>{animal.name}</strong> ({animal.reportCount ?? 0} reports)
                  <div style={{ fontSize: '0.875rem', color: 'var(--color-muted)' }}>
                    {animal.area}, {animal.city}
                  </div>
                </div>
                <div className="admin-queue-actions">
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => moderateServerAnimal(animal.id, 'approved')}>
                    Restore
                  </button>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => deleteServerAnimal(animal.id)}>
                    {confirmDeleteId === animal.id ? 'Confirm permanent delete' : 'Delete permanently'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {reports.length > 0 && (
          <div style={{ display: 'grid', gap: '8px', marginTop: '12px' }}>
            {reports.slice(0, 10).map((rep) => (
              <div key={rep.id} style={{ fontSize: '0.875rem', color: 'var(--color-muted)' }}>
                <strong>{rep.animalId}:</strong> {rep.reason} {rep.details ? `— "${rep.details}"` : ''}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Signed Confirmations & Adoption Enquiries */}
      <div className="panel-block">
        <h3>Signed ₹0 adoption confirmations ({confirmations.length}) &amp; enquiries ({requests.length})</h3>
        {confirmations.length === 0 && requests.length === 0 ? (
          <p style={{ color: 'var(--color-muted)', fontSize: '0.9375rem' }}>
            No signed adoption confirmations or enquiries yet.
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '10px' }}>
            {confirmations.map((c) => (
              <div key={`${c.animalId}-${c.signedAt}`} style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'var(--color-save-tint)' }}>
                <strong>{c.adopterName}</strong> confirmed adoption of <strong>{c.animalName}</strong> ({c.adopterCity})
                <div style={{ fontSize: '0.875rem', color: 'var(--color-muted)' }}>{c.experienceNote}</div>
              </div>
            ))}
            {requests.map((r) => (
              <div key={r.id} style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'var(--color-surface-alt)' }}>
                <strong>{r.adopterName}</strong> ({r.adopterEmail}) enquired about <strong>{r.animalName}</strong> ({r.homeType})
                {r.promptHook && <div style={{ fontSize: '0.875rem', color: 'var(--color-muted)' }}>Prompt hook: {r.promptHook}</div>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Directory Overview */}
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
