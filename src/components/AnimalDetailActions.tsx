import { useState } from 'react';
import { CalendarPlus, Copy, Download, Heart, Printer, Share2, X } from 'lucide-react';
import type { AnimalRecord } from '../data/animals';
import { buildWhatsAppLink, generateStoryPosterDataUrl } from '../utils/clientTools';

export default function AnimalDetailActions({ animal }: { animal: AnimalRecord }) {
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState('');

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
      `ADOPTION APPEAL (${animal.city.toUpperCase()})`,
      `Name: ${animal.name} (${animal.ageLabel}, ${animal.sex})`,
      `Area: ${animal.area}, ${animal.city}`,
      `Health: ${animal.vaccinated ? 'Vaccinated' : 'Needs first shot'} | ${animal.sterilised ? 'Sterilised (ABC)' : 'Sterilisation pending'}`,
      animal.prompts[0] ? `Note: "${animal.prompts[0].answer}"` : '',
      `Posted via: ${animal.ngoName} (Zero-fee community adoption)`,
      `Photos & contact: ${pageUrl}`,
    ]
      .filter(Boolean)
      .join('\n');

    await navigator.clipboard?.writeText(lines);
    setCopiedMsg('WhatsApp forward text copied. Ready to paste into society or rescue groups.');
    setTimeout(() => setCopiedMsg(''), 3500);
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
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${animal.name.toLowerCase()}-vet-reminder.ics`;
    a.click();
  }

  const pageUrl = typeof window !== 'undefined' ? window.location.href : `https://apnadost.pages.dev/animal/${animal.slug}`;

  return (
    <div style={{ display: 'grid', gap: '12px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
        {animal.status !== 'adopted' && (
          animal.whatsappPhone ? (
            <a
              href={buildWhatsAppLink(animal.whatsappPhone, animal, pageUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              Ask {animal.ngoName} on WhatsApp
            </a>
          ) : (
            <a href="/terms" className="btn btn-primary">
              Adoption &amp; safety info
            </a>
          )
        )}
        <button type="button" className="btn btn-secondary" onClick={saveToShortlist}>
          <Heart size={17} aria-hidden="true" />
          <span>{saved ? 'Saved to shortlist' : 'Save to shortlist'}</span>
        </button>
        <button type="button" className="btn btn-secondary" onClick={openPoster}>
          <Share2 size={17} aria-hidden="true" />
          <span>Story poster</span>
        </button>
        <button type="button" className="btn btn-secondary" onClick={copyWhatsAppForward}>
          <Copy size={17} aria-hidden="true" />
          <span>Copy WhatsApp blurb</span>
        </button>
        <button type="button" className="btn btn-secondary" onClick={printNoticeboardFlyer}>
          <Printer size={17} aria-hidden="true" />
          <span>Print A4 flyer</span>
        </button>
        <button type="button" className="btn btn-secondary" onClick={downloadBoosterReminder}>
          <CalendarPlus size={17} aria-hidden="true" />
          <span>Vet reminder (.ics)</span>
        </button>
      </div>

      {copiedMsg && (
        <p role="status" style={{ fontSize: '0.875rem', color: 'var(--color-save)', fontWeight: 600 }}>
          {copiedMsg}
        </p>
      )}

      {posterUrl && (
        <div className="sheet-backdrop" role="dialog" aria-modal="true" aria-labelledby="detail-poster-title">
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
