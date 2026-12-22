import { useMemo, useState } from 'react';
import { CalendarPlus, MapPin } from 'lucide-react';
import { cities } from '../data/animals';
import { adoptionEvents, type AdoptionEvent } from '../data/events';

export default function EventsBoard() {
  const [cityFilter, setCityFilter] = useState('all');

  const visibleEvents = useMemo(() => {
    if (cityFilter === 'all') return adoptionEvents;
    return adoptionEvents.filter((e) => e.citySlug === cityFilter);
  }, [cityFilter]);

  function downloadEventIcs(evt: AdoptionEvent) {
    const start = new Date(evt.dateIso);
    const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
    const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Apna Dost//Adoption Camps//EN',
      'BEGIN:VEVENT',
      `UID:${evt.id}@apnadost`,
      `DTSTAMP:${fmt(new Date())}`,
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      `SUMMARY:${evt.title} (${evt.city})`,
      `LOCATION:${evt.venue}, ${evt.city}`,
      `DESCRIPTION:${evt.summary} — Hosted by ${evt.organizer}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${evt.id}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div style={{ display: 'grid', gap: 'var(--space-lg)' }}>
      <div className="filter-strip">
        <button type="button" className="chip-btn" aria-pressed={cityFilter === 'all'} onClick={() => setCityFilter('all')}>
          All cities
        </button>
        {cities.map((c) => (
          <button
            key={c.slug}
            type="button"
            className="chip-btn"
            aria-pressed={cityFilter === c.slug}
            onClick={() => setCityFilter(c.slug)}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="events-grid">
        {visibleEvents.map((evt) => (
          <article key={evt.id} className="panel-block">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span className="badge-pill badge-match">{evt.eventType}</span>
              <span className="tabular" style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-muted)' }}>
                {evt.displayDate}
              </span>
            </div>

            <div>
              <h3>{evt.title}</h3>
              <p style={{ fontSize: '0.9375rem', color: 'var(--color-muted)', marginTop: '6px' }}>
                <MapPin size={14} aria-hidden="true" style={{ display: 'inline', verticalAlign: 'text-bottom' }} /> {evt.venue}, {evt.city} ({evt.timeWindow})
              </p>
            </div>

            <p style={{ color: 'var(--color-muted)' }}>{evt.summary}</p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => downloadEventIcs(evt)}>
                <CalendarPlus size={16} aria-hidden="true" />
                <span>Add to calendar</span>
              </button>
              {evt.whatsappPhone ? (
                <a
                  href={`https://wa.me/${evt.whatsappPhone}?text=${encodeURIComponent(`Hi ${evt.organizer}, I want to RSVP for "${evt.title}" on ${evt.displayDate}.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary btn-sm"
                >
                  RSVP on WhatsApp
                </a>
              ) : (
                <a href="/grievance#ngo-partners" className="btn btn-primary btn-sm">
                  Partner NGO Desk
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
