import React, { useState } from 'react';
import { HandHeart } from 'lucide-react';
import { cities } from '../data/animals';
import TurnstileBox from './TurnstileBox';

const ROLES = [
  '2-week puppy/kitten foster',
  'Emergency vet transport (scooter/car)',
  'Weekend dog walking & socialising',
  'Sponsor 1 anti-rabies / deworming dose',
];

export default function VolunteerHelpForm({ turnstileSiteKey = '' }: { turnstileSiteKey?: string }) {
  const [name, setName] = useState('');
  const [citySlug, setCitySlug] = useState('pune');
  const [role, setRole] = useState(ROLES[0]);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [errorNotice, setErrorNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const cityObj = cities.find((c) => c.slug === citySlug) ?? cities[0];

  async function handleSave(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorNotice('');
    setSavedNotice('');

    if (turnstileSiteKey && !turnstileToken) {
      setErrorNotice('Please complete the human verification check before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/volunteers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), city: cityObj.name, role, turnstileToken }),
      });
      if (!res.ok && res.status !== 503) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorNotice(data.error || 'Could not save volunteer pledge.');
        return;
      }

      try {
        const list = JSON.parse(localStorage.getItem('apnadost_volunteers') || '[]');
        list.unshift({ name: name.trim(), city: cityObj.name, role, createdAt: new Date().toISOString() });
        localStorage.setItem('apnadost_volunteers', JSON.stringify(list));
      } catch {
        // Ignore storage errors
      }
      setSavedNotice(`Volunteer pledge recorded for ${cityObj.name}. Thank you for stepping up!`);
      setName('');
    } catch {
      setErrorNotice('Network error while submitting pledge. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="panel-block form-stack" onSubmit={handleSave} style={{ marginTop: 'var(--space-xl)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <HandHeart size={22} aria-hidden="true" />
        <h3>Can’t adopt right now? Volunteer or sponsor a vaccine dose</h3>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
        <div className="field">
          <label htmlFor="vol-name" className="field-label">
            Your name
          </label>
          <input id="vol-name" className="input" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Meera Nair" />
        </div>
        <div className="field">
          <label htmlFor="vol-city" className="field-label">
            City
          </label>
          <select id="vol-city" className="select" value={citySlug} onChange={(e) => setCitySlug(e.target.value)}>
            {cities.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="field">
        <span className="field-label">How you can help</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {ROLES.map((item) => (
            <button key={item} type="button" className="chip-btn" aria-pressed={role === item} onClick={() => setRole(item)}>
              {item}
            </button>
          ))}
        </div>
      </div>

      <TurnstileBox siteKey={turnstileSiteKey} onToken={setTurnstileToken} />

      {errorNotice && (
        <p role="alert" style={{ fontSize: '0.875rem', color: 'var(--color-urgent)', fontWeight: 600 }}>
          {errorNotice}
        </p>
      )}

      {savedNotice && (
        <p role="status" style={{ fontSize: '0.875rem', color: 'var(--color-save)', fontWeight: 600 }}>
          {savedNotice}
        </p>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
        <button type="submit" className="btn btn-secondary" disabled={submitting}>
          {submitting ? 'Saving...' : 'Save volunteer pledge'}
        </button>
        <a href="/grievance#ngo-partners" className="btn btn-primary">
          Community &amp; NGO guidelines
        </a>
      </div>
    </form>
  );
}
