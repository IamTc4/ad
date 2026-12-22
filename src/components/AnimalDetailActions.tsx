import React, { useEffect, useState } from 'react';
import { CalendarPlus, CheckCircle2, Copy, Download, Flag, Heart, Printer, Share2, ShieldCheck, X } from 'lucide-react';
import type { AnimalRecord } from '../data/animals';
import {
  buildWhatsAppLink,
  generateStoryPosterDataUrl,
  loadAdoptedRecords,
  PRE_ADOPTION_CHECKLIST,
  saveAdoptedRecord,
  type AdoptedConfirmationRecord,
} from '../utils/clientTools';
import TurnstileBox from './TurnstileBox';

interface AnimalDetailActionsProps {
  animal: AnimalRecord;
  initialConfirmation?: AdoptedConfirmationRecord | null;
  turnstileSiteKey?: string;
}

const REPORT_REASONS = [
  'Suspected animal sale / commercial breeder / fee demanded',
  'Privacy issue (bystander face, house number, or license plate)',
  'Wrong location, duplicate, or spam post',
  'Animal cruelty / distressing image or unsafe content',
  'Animal already adopted or no longer at this spot',
];

export default function AnimalDetailActions({
  animal,
  initialConfirmation = null,
  turnstileSiteKey = '',
}: AnimalDetailActionsProps) {
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState('');

  // Confirm adoption & pre-adoption checklist form state
  const [adoptModalOpen, setAdoptModalOpen] = useState(false);
  const [adopterName, setAdopterName] = useState('');
  const [adopterCity, setAdopterCity] = useState(animal.city);
  const [signatureText, setSignatureText] = useState('');
  const [experienceNote, setExperienceNote] = useState('');
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [formError, setFormError] = useState('');
  const [submittingAdopt, setSubmittingAdopt] = useState(false);
  const [confirmedRecord, setConfirmedRecord] = useState<AdoptedConfirmationRecord | null>(initialConfirmation);

  // Community Report state
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0]);
  const [reportDetails, setReportDetails] = useState('');
  const [reportTurnstile, setReportTurnstile] = useState('');
  const [reportStatus, setReportStatus] = useState('');
  const [reportError, setReportError] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);

  useEffect(() => {
    if (!initialConfirmation) {
      const existing = loadAdoptedRecords().find((r) => r.animalId === animal.id);
      if (existing) setConfirmedRecord(existing);
    }
    try {
      const savedList = JSON.parse(localStorage.getItem('apnadost_saved') || '[]');
      if (Array.isArray(savedList) && savedList.includes(animal.id)) setSaved(true);
    } catch {
      // Ignore storage errors
    }
  }, [animal.id, initialConfirmation]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (posterUrl) setPosterUrl(null);
        else if (reportModalOpen) setReportModalOpen(false);
        else if (adoptModalOpen) setAdoptModalOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [posterUrl, reportModalOpen, adoptModalOpen]);

  function saveToShortlist() {
    try {
      const existing = JSON.parse(localStorage.getItem('apnadost_saved') || '[]');
      if (!existing.includes(animal.id)) {
        existing.push(animal.id);
        localStorage.setItem('apnadost_saved', JSON.stringify(existing));
      }
      setSaved(true);
    } catch {
      setSaved(true);
    }
  }

  async function openPoster() {
    const url = `${window.location.origin}/animal/${animal.slug}`;
    const dataUrl = await generateStoryPosterDataUrl(animal, url);
    setPosterUrl(dataUrl);
  }

  async function copyWhatsAppForward() {
    const pageUrl = `${window.location.origin}/animal/${animal.slug}`;
    const lines = [
      `ADOPTION APPEAL (${animal.city.toUpperCase()}) — ₹0 FEE`,
      `Name: ${animal.name} (${animal.ageLabel}, ${animal.sex})`,
      `Area: ${animal.area}, ${animal.city}`,
      `Health: ${animal.vaccinated ? 'Vaccinated' : 'Needs first shot'} | ${animal.sterilised ? 'Sterilised (ABC)' : 'Sterilisation pending'}`,
      animal.prompts[0] ? `Note: "${animal.prompts[0].answer}"` : '',
      `Posted via: ${animal.ngoName} (Zero-fee community adoption)`,
      `Photos, location & adoption form: ${pageUrl}`,
    ]
      .filter(Boolean)
      .join('\n');

    await navigator.clipboard?.writeText(lines);
    setCopiedMsg('WhatsApp forward text copied. Ready to paste into society or rescue groups.');
    setTimeout(() => setCopiedMsg(''), 3500);
  }

  async function shareMultiPlatform() {
    const pageUrl = `${window.location.origin}/animal/${animal.slug}`;
    const shareText = `Meet ${animal.name} (${animal.ageLabel}) in ${animal.area}, ${animal.city} — ₹0 zero-fee community adoption.`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Adopt ${animal.name} | Apna Dost`,
          text: shareText,
          url: pageUrl,
        });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    await copyWhatsAppForward();
  }

  function printNoticeboardFlyer() {
    window.print();
  }

  function downloadBoosterReminder() {
    const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const stamp = nextMonth.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Apna Dost//Adoption Care//EN',
      'BEGIN:VEVENT',
      `UID:${animal.id}@apnadost`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${stamp}`,
      `SUMMARY:Vet vaccination & deworming check for ${animal.name}`,
      `DESCRIPTION:Recommended vet vaccination & deworming follow-up for ${animal.name} (arranged by adopter/poster)`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${animal.name.toLowerCase()}-vet-reminder.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function toggleChecklistStep(id: string) {
    setCheckedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  async function handleConfirmAdoption(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError('');

    const checkedIds = PRE_ADOPTION_CHECKLIST.filter((item) => Boolean(checkedSteps[item.id])).map((item) => item.id);
    if (checkedIds.length !== PRE_ADOPTION_CHECKLIST.length) {
      setFormError('Please review and check every mandatory pre-adoption health, quarantine, and zero-fee step.');
      return;
    }

    if (!adopterName.trim() || !signatureText.trim()) {
      setFormError('Please enter your name and digital signature to confirm.');
      return;
    }

    setSubmittingAdopt(true);
    const fallbackRecord: AdoptedConfirmationRecord = {
      animalId: animal.id,
      animalSlug: animal.slug,
      animalName: animal.name,
      species: animal.species,
      area: animal.area,
      city: animal.city,
      image: animal.image,
      imageAlt: animal.imageAlt,
      adopterName: adopterName.trim(),
      adopterCity: adopterCity.trim() || animal.city,
      signatureText: signatureText.trim(),
      experienceNote:
        experienceNote.trim() ||
        `${adopterName.trim()} confirmed a zero-fee adoption of ${animal.name} and signed the pre-adoption vaccination & quarantine checklist.`,
      signedAt: new Date().toISOString(),
    };

    try {
      const res = await fetch(`/api/animals/${encodeURIComponent(animal.id)}/adopt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          animalSlug: animal.slug,
          adopterName: fallbackRecord.adopterName,
          adopterCity: fallbackRecord.adopterCity,
          signatureText: fallbackRecord.signatureText,
          experienceNote: fallbackRecord.experienceNote,
          checklistIds: checkedIds,
        }),
      });

      if (res.status === 503) {
        saveAdoptedRecord(fallbackRecord);
        setConfirmedRecord(fallbackRecord);
        setAdoptModalOpen(false);
        return;
      }

      const data = (await res.json()) as { error?: string; record?: AdoptedConfirmationRecord };
      if (!res.ok || !data.record) {
        setFormError(data.error || 'Could not confirm adoption. Please try again.');
        return;
      }

      saveAdoptedRecord(data.record);
      setConfirmedRecord(data.record);
      setAdoptModalOpen(false);
    } catch {
      saveAdoptedRecord(fallbackRecord);
      setConfirmedRecord(fallbackRecord);
      setAdoptModalOpen(false);
    } finally {
      setSubmittingAdopt(false);
    }
  }

  async function handleReportSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setReportError('');
    setReportStatus('');
    if (turnstileSiteKey && !reportTurnstile) {
      setReportError('Please complete the human verification check.');
      return;
    }

    setSubmittingReport(true);
    try {
      const res = await fetch(`/api/animals/${encodeURIComponent(animal.id)}/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason: reportReason,
          details: reportDetails.trim(),
          turnstileToken: reportTurnstile,
        }),
      });
      const data = (await res.json()) as { error?: string; autoHidden?: boolean };
      if (!res.ok) {
        setReportError(data.error || 'Could not submit report.');
        return;
      }
      setReportStatus(
        data.autoHidden
          ? 'Report received. This listing has been automatically hidden pending moderation review.'
          : 'Report submitted for moderation review. Thank you for helping keep the community safe.',
      );
      setReportDetails('');
    } catch {
      setReportError('Report service unavailable in offline demo mode. Please use the Grievance page.');
    } finally {
      setSubmittingReport(false);
    }
  }

  function downloadSignedPledge(rec: AdoptedConfirmationRecord) {
    const lines = [
      'APNA DOST — ZERO-FEE ADOPTION CONFIRMATION & CARE PLEDGE',
      '========================================================',
      `Animal: ${rec.animalName} (${rec.species})`,
      `Location: ${rec.area}, ${rec.city}`,
      `Adoption Fee Paid: ₹0 (Strictly Zero-Fee Community Adoption)`,
      `Adopter Name: ${rec.adopterName}`,
      `Adopter City: ${rec.adopterCity}`,
      `Digital Signature: ${rec.signatureText}`,
      `Signed Date: ${new Date(rec.signedAt).toLocaleString('en-IN')}`,
      '',
      'Confirmed Pre-Adoption Care & Legal Steps:',
      ...PRE_ADOPTION_CHECKLIST.map((step, i) => `${i + 1}. [SIGNED] ${step.title} — ${step.detail}`),
      '',
      `Adoption Experience Note: ${rec.experienceNote}`,
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${animal.name.toLowerCase()}-adoption-pledge.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const pageUrl = typeof window !== 'undefined' ? window.location.href : `https://apnadost.pages.dev/animal/${animal.slug}`;
  const isAlreadyAdopted = animal.status === 'adopted' || Boolean(confirmedRecord);

  return (
    <div style={{ display: 'grid', gap: '12px' }}>
      {confirmedRecord && (
        <div className="panel-block" style={{ backgroundColor: 'var(--color-save-tint)' }} role="status">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-save)' }}>
            <CheckCircle2 size={20} aria-hidden="true" />
            <strong>Adopted (₹0 Fee) — Signed by {confirmedRecord.adopterName}</strong>
          </div>
          <p style={{ fontSize: '0.9375rem', color: 'var(--color-muted)' }}>
            {confirmedRecord.experienceNote}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => downloadSignedPledge(confirmedRecord)}>
              <Download size={15} aria-hidden="true" />
              <span>Download signed checklist</span>
            </button>
            <a href="/stories" className="btn btn-primary btn-sm">
              View on Stories
            </a>
          </div>
        </div>
      )}

      <div className="detail-actions-primary">
        {!isAlreadyAdopted && (
          <button type="button" className="btn btn-primary" onClick={() => setAdoptModalOpen(true)}>
            <ShieldCheck size={18} aria-hidden="true" />
            <span>Confirm adoption (₹0)</span>
          </button>
        )}

        {!isAlreadyAdopted && animal.whatsappPhone && (
          <a
            href={buildWhatsAppLink(animal.whatsappPhone, animal, pageUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-adopt"
          >
            Ask {animal.ngoName} on WhatsApp
          </a>
        )}
      </div>

      <div className="detail-actions-secondary">
        <button type="button" className="btn btn-secondary btn-sm" onClick={saveToShortlist}>
          <Heart size={16} aria-hidden="true" />
          <span>{saved ? 'Saved' : 'Save'}</span>
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={openPoster}>
          <Share2 size={16} aria-hidden="true" />
          <span>Story poster</span>
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={shareMultiPlatform}>
          <Copy size={16} aria-hidden="true" />
          <span>Share</span>
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={printNoticeboardFlyer}>
          <Printer size={16} aria-hidden="true" />
          <span>Print flyer</span>
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={downloadBoosterReminder}>
          <CalendarPlus size={16} aria-hidden="true" />
          <span>Vet reminder</span>
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setReportModalOpen(true)}>
          <Flag size={15} aria-hidden="true" />
          <span>Report</span>
        </button>
      </div>

      {copiedMsg && (
        <p role="status" style={{ fontSize: '0.875rem', color: 'var(--color-save)', fontWeight: 600 }}>
          {copiedMsg}
        </p>
      )}

      {/* CONFIRM ADOPTION & SIGN PRE-ADOPTION CHECKLIST MODAL */}
      {adoptModalOpen && (
        <div
          className="sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-adopt-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAdoptModalOpen(false);
          }}
        >
          <div className="sheet-panel" style={{ maxWidth: '640px', maxHeight: '90dvh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
              <h3 id="confirm-adopt-title">Confirm adoption of {animal.name} (₹0 Fee)</h3>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setAdoptModalOpen(false)}>
                <X size={16} aria-hidden="true" />
                <span>Cancel</span>
              </button>
            </div>

            <p style={{ fontSize: '0.9375rem', color: 'var(--color-muted)' }}>
              Before confirming adoption, review and sign every required health, quarantine, vaccination, and zero-sale step below. Vaccinations and vet checks are arranged directly by the adopter/poster.
            </p>

            <form className="form-stack" onSubmit={handleConfirmAdoption}>
              <div style={{ display: 'grid', gap: '10px' }}>
                {PRE_ADOPTION_CHECKLIST.map((item) => (
                  <label
                    key={item.id}
                    className="checkbox-row"
                    style={{
                      alignItems: 'flex-start',
                      padding: '10px 12px',
                      borderRadius: '12px',
                      backgroundColor: 'var(--color-surface-alt)',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(checkedSteps[item.id])}
                      onChange={() => toggleChecklistStep(item.id)}
                      style={{ marginTop: '4px' }}
                    />
                    <span>
                      <strong style={{ display: 'block', fontSize: '0.9375rem' }}>{item.title}</strong>
                      <span style={{ fontSize: '0.875rem', color: 'var(--color-muted)' }}>{item.detail}</span>
                    </span>
                  </label>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '12px' }}>
                <div className="field">
                  <label htmlFor="confirm-name" className="field-label">
                    Adopter full name
                  </label>
                  <input
                    id="confirm-name"
                    className="input"
                    required
                    value={adopterName}
                    onChange={(e) => setAdopterName(e.target.value)}
                    placeholder="Your full name"
                  />
                </div>
                <div className="field">
                  <label htmlFor="confirm-city" className="field-label">
                    City / neighbourhood
                  </label>
                  <input
                    id="confirm-city"
                    className="input"
                    value={adopterCity}
                    onChange={(e) => setAdopterCity(e.target.value)}
                    placeholder={animal.city}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="confirm-sign" className="field-label">
                  Digital signature (type your full name to sign)
                </label>
                <input
                  id="confirm-sign"
                  className="input"
                  required
                  value={signatureText}
                  onChange={(e) => setSignatureText(e.target.value)}
                  placeholder="Type full name as signature"
                />
              </div>

              <div className="field">
                <label htmlFor="confirm-story" className="field-label">
                  Share your adoption experience (optional — shown on Stories)
                </label>
                <textarea
                  id="confirm-story"
                  className="textarea"
                  value={experienceNote}
                  onChange={(e) => setExperienceNote(e.target.value)}
                  placeholder={`How did you meet ${animal.name}? Share a short note to encourage other adopters.`}
                />
              </div>

              {formError && (
                <p role="alert" style={{ color: 'var(--color-urgent)', fontWeight: 600, fontSize: '0.875rem' }}>
                  {formError}
                </p>
              )}

              <button type="submit" className="btn btn-primary" disabled={submittingAdopt}>
                <CheckCircle2 size={18} aria-hidden="true" />
                <span>{submittingAdopt ? 'Saving confirmation...' : 'Sign pledge & confirm adoption (₹0)'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* REPORT LISTING MODAL */}
      {reportModalOpen && (
        <div
          className="sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setReportModalOpen(false);
          }}
        >
          <div className="sheet-panel" style={{ maxWidth: '520px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 id="report-modal-title">Report {animal.name}&apos;s listing</h3>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setReportModalOpen(false)}>
                <X size={16} aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-muted)' }}>
              Listings that receive 3 or more community reports are automatically hidden pending review.
            </p>
            <form className="form-stack" onSubmit={handleReportSubmit}>
              <div className="field">
                <label htmlFor="report-reason" className="field-label">
                  Reason
                </label>
                <select
                  id="report-reason"
                  className="select"
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                >
                  {REPORT_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="report-details" className="field-label">
                  Additional details (optional)
                </label>
                <textarea
                  id="report-details"
                  className="textarea"
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Share what needs to be removed or updated."
                />
              </div>
              <TurnstileBox siteKey={turnstileSiteKey} onToken={setReportTurnstile} />
              {reportError && (
                <p role="alert" style={{ color: 'var(--color-urgent)', fontWeight: 600, fontSize: '0.875rem' }}>
                  {reportError}
                </p>
              )}
              {reportStatus && (
                <p role="status" style={{ color: 'var(--color-save)', fontWeight: 600, fontSize: '0.875rem' }}>
                  {reportStatus}
                </p>
              )}
              <button type="submit" className="btn btn-primary" disabled={submittingReport}>
                <Flag size={16} aria-hidden="true" />
                <span>{submittingReport ? 'Submitting report...' : 'Submit report'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {posterUrl && (
        <div
          className="sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-poster-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPosterUrl(null);
          }}
        >
          <div className="sheet-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 id="detail-poster-title">{animal.name} Story Poster</h3>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPosterUrl(null)}>
                <X size={16} aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>
            <img
              src={posterUrl}
              alt={`Story poster for ${animal.name}`}
              style={{ maxHeight: '55dvh', width: 'auto', marginInline: 'auto', borderRadius: '14px' }}
            />
            <a className="btn btn-primary" href={posterUrl} download={`${animal.name.toLowerCase()}-story.png`}>
              <Download size={18} aria-hidden="true" />
              <span>Download 9:16 poster</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
