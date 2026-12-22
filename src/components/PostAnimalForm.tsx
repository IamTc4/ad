import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Camera, CheckCircle2, Film, MapPin, ShieldAlert, Star, Trash2 } from 'lucide-react';
import { cities, seedAnimals, type AnimalGalleryPhoto, type AnimalRecord, type ListingType, type Species } from '../data/animals';
import { compressImageClientSide, type CompressedMediaResult } from '../utils/clientTools';
import TurnstileBox from './TurnstileBox';

const BLOCKED_PRICE_WORDS = [
  'price',
  'sale',
  'sell',
  'rs.',
  'inr',
  '₹',
  'kci',
  'stud',
  'purebred for sale',
  'rate',
  'booking fee',
  'advance payment',
  'upi',
];

const PROMPT_TEMPLATES = [
  { id: 'ideal_sunday', q: 'My ideal Sunday is', qHi: 'मेरा पसंदीदा रविवार' },
  { id: 'favourite_treat', q: 'My favourite Indian treat', qHi: 'मेरा पसंदीदा नाश्ता' },
  { id: 'apartment_superpower', q: 'My apartment superpower', qHi: 'फ्लैट में मेरी खासियत' },
  { id: 'looking_for', q: 'Looking for a human who', qHi: 'मुझे ऐसा इंसान चाहिए जो' },
];

interface DraftPhotoItem extends CompressedMediaResult {
  id: string;
  caption: string;
}

export default function PostAnimalForm({ turnstileSiteKey = '' }: { turnstileSiteKey?: string }) {
  const [photos, setPhotos] = useState<DraftPhotoItem[]>([]);
  const [compressing, setCompressing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [videoClipPreview, setVideoClipPreview] = useState<string>('');
  const [videoClipMeta, setVideoClipMeta] = useState<string>('');
  const [species, setSpecies] = useState<Species>('dog');
  const [listingType, setListingType] = useState<ListingType>('adoption_ready');
  const [name, setName] = useState('');
  const [ageMonths, setAgeMonths] = useState(6);
  const [sex, setSex] = useState<'male' | 'female'>('male');
  const [citySlug, setCitySlug] = useState('pune');
  const [area, setArea] = useState('');
  const [latExact, setLatExact] = useState<number>(18.5204);
  const [lngExact, setLngExact] = useState<number>(73.8567);
  const [geoStatus, setGeoStatus] = useState('');
  const [vaccinated, setVaccinated] = useState(false);
  const [sterilised, setSterilised] = useState(false);
  const [goodWithKids, setGoodWithKids] = useState(true);
  const [fosterTrialOk, setFosterTrialOk] = useState(false);
  const [roadBorn, setRoadBorn] = useState(false);
  const [promptId, setPromptId] = useState(PROMPT_TEMPLATES[0].id);
  const [promptAnswer, setPromptAnswer] = useState('');
  const [story, setStory] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [dpdpConsent, setDpdpConsent] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedResult, setSubmittedResult] = useState<{ animal: AnimalRecord; localFallback: boolean } | null>(null);

  useEffect(() => {
    return () => {
      if (videoClipPreview) URL.revokeObjectURL(videoClipPreview);
    };
  }, [videoClipPreview]);

  const selectedCity = useMemo(() => cities.find((c) => c.slug === citySlug) ?? cities[0], [citySlug]);

  const nearbyDuplicates = useMemo(() => {
    if (!area.trim()) return [];
    const normalized = area.trim().toLowerCase();
    return seedAnimals.filter(
      (a) =>
        a.citySlug === citySlug &&
        a.species === species &&
        (a.area.toLowerCase().includes(normalized) ||
          Math.hypot(a.latPublic - latExact, a.lngPublic - lngExact) < 0.008),
    );
  }, [area, citySlug, species, latExact, lngExact]);

  async function handlePhotosChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remainingSlots = 5 - photos.length;
    if (remainingSlots <= 0) {
      setErrorMsg('Maximum 5 photos per listing to keep mobile loading fast.');
      return;
    }

    setCompressing(true);
    setErrorMsg('');
    try {
      const batch = files.slice(0, remainingSlots);
      const processed: DraftPhotoItem[] = [];
      for (const file of batch) {
        const result = await compressImageClientSide(file);
        processed.push({
          ...result,
          id: `ph-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          caption: '',
        });
      }
      setPhotos((prev) => [...prev, ...processed]);
    } catch {
      setErrorMsg('Could not process one of the selected photos. Use JPG, PNG, or WebP.');
    } finally {
      setCompressing(false);
      e.target.value = '';
    }
  }

  function handleVideoFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg('Video clip must be under 15 MB (15 seconds max).');
      return;
    }
    setErrorMsg('');
    if (videoClipPreview) URL.revokeObjectURL(videoClipPreview);
    const objectUrl = URL.createObjectURL(file);
    setVideoClipPreview(objectUrl);
    setVideoClipMeta(`${file.name} (${(file.size / (1024 * 1024)).toFixed(1)} MB)`);
  }

  function makeCoverPhoto(id: string) {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (!target) return prev;
      return [target, ...prev.filter((p) => p.id !== id)];
    });
  }

  function removePhoto(id: string) {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  }

  function updatePhotoCaption(id: string, caption: string) {
    setPhotos((prev) => prev.map((p) => (p.id === id ? { ...p, caption } : p)));
  }

  function detectLocation() {
    if (!navigator.geolocation) {
      setGeoStatus('Location unavailable in this browser; pick your city and type your neighbourhood.');
      return;
    }
    setGeoStatus('Fetching GPS coordinates...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatExact(Number(pos.coords.latitude.toFixed(5)));
        setLngExact(Number(pos.coords.longitude.toFixed(5)));
        setGeoStatus('GPS captured. This location pin will help adopters locate the pet.');
      },
      () => {
        setGeoStatus('Permission declined. Using selected city centre coordinates until you enter an area.');
        setLatExact(selectedCity.lat);
        setLngExact(selectedCity.lng);
      },
      { enableHighAccuracy: false, timeout: 6000 },
    );
  }

  function saveLocalFallback(chosenPrompt: (typeof PROMPT_TEMPLATES)[number]): AnimalRecord {
    const cleanName = name.trim() || `Friend ${Math.floor(100 + Math.random() * 899)}`;
    const slugBase = `${cleanName}-${area || selectedCity.name}-${selectedCity.slug}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const fallbackImg = species === 'cat' ? '/images/animals/chai.jpg' : '/images/animals/bruno.jpg';
    const gallery: AnimalGalleryPhoto[] =
      photos.length > 0
        ? photos.map((p, idx) => ({
            url: p.dataUrl,
            width: p.width,
            height: p.height,
            alt: `${species === 'cat' ? 'Indian cat' : 'Indian Indie dog'} ${cleanName} photo ${idx + 1} in ${area || selectedCity.name}, ${selectedCity.name}`,
            caption: p.caption.trim() || `${cleanName} in ${area || selectedCity.name}, ${selectedCity.name}`,
          }))
        : [
            {
              url: fallbackImg,
              width: 720,
              height: 960,
              alt: `${species === 'cat' ? 'Indian cat' : 'Indian Indie dog'} ${cleanName} in ${area || selectedCity.name}, ${selectedCity.name}`,
              caption: `${cleanName} in ${area || selectedCity.name}, ${selectedCity.name}`,
            },
          ];

    const record: AnimalRecord = {
      id: `anm-local-${Date.now()}`,
      slug: `${slugBase}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      species,
      listingType,
      status: 'pending',
      sex,
      ageMonths,
      ageLabel: ageMonths < 12 ? `${ageMonths} months` : `${(ageMonths / 12).toFixed(1)} yrs`,
      ageLabelHi: ageMonths < 12 ? `${ageMonths} महीने` : `${(ageMonths / 12).toFixed(1)} साल`,
      size: species === 'cat' ? 'small' : ageMonths < 6 ? 'small' : 'medium',
      coat: species === 'cat' ? 'Indian domestic shorthair' : 'Indian Pariah (Indie)',
      city: selectedCity.name,
      citySlug: selectedCity.slug,
      cityHi: selectedCity.nameHi,
      area: area.trim() || selectedCity.name,
      areaSlug: (area.trim() || selectedCity.name).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      state: selectedCity.state,
      latPublic: latExact,
      lngPublic: lngExact,
      vaccinated,
      sterilised,
      houseTrained: false,
      goodWithKids,
      goodWithPets: true,
      fosterTrialOk,
      roadBorn,
      ngoName: 'Community Finder Post',
      whatsappPhone: '',
      image: gallery[0].url,
      imageAlt: gallery[0].alt,
      gallery,
      videoUrl: videoUrl.trim() || undefined,
      story:
        story.trim() ||
        `${cleanName} was spotted in ${area || selectedCity.name}, ${selectedCity.name} and posted on the community board.`,
      storyHi: `${cleanName} को ${area || selectedCity.name}, ${selectedCity.name} में देखा गया और समीक्षा के लिए भेजा गया है।`,
      prompts: promptAnswer.trim()
        ? [
            {
              id: chosenPrompt.id,
              question: chosenPrompt.q,
              questionHi: chosenPrompt.qHi,
              answer: promptAnswer.trim(),
              answerHi: promptAnswer.trim(),
            },
          ]
        : [],
      createdAt: new Date().toISOString(),
    };

    try {
      const existing = JSON.parse(localStorage.getItem('apnadost_custom_animals') || '[]');
      existing.unshift(record);
      localStorage.setItem('apnadost_custom_animals', JSON.stringify(existing));
    } catch {
      // Ignore storage quota errors
    }
    return record;
  }

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg('');

    const combinedText = `${name} ${area} ${story} ${promptAnswer}`.toLowerCase();
    const hitWord = BLOCKED_PRICE_WORDS.find((w) => combinedText.includes(w));
    if (hitWord) {
      setErrorMsg(`Blocked term "${hitWord}" detected. Apna Dost allows zero-fee adoption and rescue posts only, never animal sales.`);
      return;
    }

    if (!dpdpConsent) {
      setErrorMsg('Please confirm the DPDP consent box before submitting.');
      return;
    }

    if (turnstileSiteKey && !turnstileToken) {
      setErrorMsg('Please complete the human verification check before submitting.');
      return;
    }

    const chosenPrompt = PROMPT_TEMPLATES.find((p) => p.id === promptId) ?? PROMPT_TEMPLATES[0];
    setSubmitting(true);

    try {
      const response = await fetch('/api/animals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          species,
          listingType,
          sex,
          ageMonths,
          citySlug,
          area: area.trim(),
          latPublic: latExact,
          lngPublic: lngExact,
          vaccinated,
          sterilised,
          goodWithKids,
          fosterTrialOk,
          roadBorn,
          story: story.trim(),
          promptQuestion: chosenPrompt.q,
          promptAnswer: promptAnswer.trim(),
          videoUrl: videoUrl.trim() || undefined,
          dpdpConsent,
          turnstileToken,
          photos: photos.map((p) => ({
            dataUrl: p.dataUrl,
            caption: p.caption.trim(),
            width: p.width,
            height: p.height,
          })),
        }),
      });

      if (response.status === 503) {
        const localRecord = saveLocalFallback(chosenPrompt);
        setSubmittedResult({ animal: localRecord, localFallback: true });
        return;
      }

      const data = (await response.json()) as { error?: string; animal?: AnimalRecord };
      if (!response.ok || !data.animal) {
        setErrorMsg(data.error || 'Could not submit listing. Please try again.');
        return;
      }

      setSubmittedResult({ animal: data.animal, localFallback: false });
    } catch {
      const localRecord = saveLocalFallback(chosenPrompt);
      setSubmittedResult({ animal: localRecord, localFallback: true });
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedResult) {
    const { animal: saved, localFallback } = submittedResult;
    const isLive = !localFallback && saved.status === 'approved';
    return (
      <div className="panel-block" role="status">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--color-save)' }}>
          <CheckCircle2 size={24} aria-hidden="true" />
          <h3>
            {isLive
              ? 'Listing published live!'
              : localFallback
                ? 'Saved locally (demo mode — D1 database not bound)'
                : 'Submitted to moderation queue'}
          </h3>
        </div>
        <p style={{ color: 'var(--color-muted)' }}>
          {saved.name} ({saved.gallery?.length || 1} photo(s)) was saved with EXIF metadata stripped and pinned at{' '}
          <span className="tabular">
            {saved.latPublic}, {saved.lngPublic}
          </span>
          .
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          {isLive ? (
            <a href={`/animal/${saved.slug}`} className="btn btn-primary">
              Open {saved.name}&apos;s live page &amp; share
            </a>
          ) : (
            <a href="/admin" className="btn btn-primary">
              Open Moderation Queue
            </a>
          )}
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setSubmittedResult(null);
              setPhotos([]);
              setVideoClipPreview('');
              setVideoClipMeta('');
              setName('');
              setStory('');
              setPromptAnswer('');
              setTurnstileToken('');
            }}
          >
            Post another animal
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="panel-block form-stack" onSubmit={handleSubmit}>
      <div>
        <h2>Post photos &amp; short video</h2>
        <p style={{ color: 'var(--color-muted)', marginTop: '4px' }}>
          Upload 1 to 5 photos (auto-compressed WebP, EXIF stripped) plus a YouTube Shorts / Instagram Reel link for video playback.
        </p>
      </div>

      {/* Step 1: Multi-Photo Upload (1 to 5) */}
      <div className="field">
        <label htmlFor="animal-photos" className="field-label">
          1. Photos (up to 5 — {photos.length}/5 added)
        </label>
        <input
          id="animal-photos"
          type="file"
          accept="image/*"
          multiple
          className="input"
          onChange={handlePhotosChange}
          disabled={photos.length >= 5}
        />
        {compressing && <span style={{ fontSize: '0.875rem', color: 'var(--color-muted)' }}>Compressing photos &amp; stripping EXIF...</span>}

        {photos.length > 0 && (
          <div className="upload-preview-grid">
            {photos.map((photo, index) => (
              <div key={photo.id} className="upload-preview-item">
                <img src={photo.thumbDataUrl} alt={`Upload preview ${index + 1}`} width={140} height={175} />
                <span className="tabular" style={{ fontSize: '0.8125rem', color: 'var(--color-save)', fontWeight: 600 }}>
                  {index === 0 ? 'Cover' : `Photo ${index + 1}`} ({Math.round(photo.sizeBytes / 1024)} KB)
                </span>
                <input
                  type="text"
                  className="input"
                  style={{ minHeight: '44px', fontSize: '0.875rem', padding: '6px 10px' }}
                  placeholder="Optional caption for Google Images"
                  value={photo.caption}
                  onChange={(e) => updatePhotoCaption(photo.id, e.target.value)}
                />
                <div style={{ display: 'flex', gap: '6px', justifyContent: 'space-between' }}>
                  {index !== 0 && (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => makeCoverPhoto(photo.id)}>
                      <Star size={13} aria-hidden="true" />
                      <span>Set cover</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => removePhoto(photo.id)}
                    aria-label={`Remove photo ${index + 1}`}
                  >
                    <Trash2 size={13} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Zero-Storage Video URL + Optional Local Preview */}
      <div className="field">
        <label htmlFor="post-video" className="field-label">
          YouTube Shorts / Instagram Reel URL (recommended — ₹0 video storage &amp; saved on live page)
        </label>
        <input
          id="post-video"
          type="url"
          className="input"
          value={videoUrl}
          onChange={(e) => setVideoUrl(e.target.value)}
          placeholder="https://youtube.com/shorts/..."
        />
      </div>

      <div className="field">
        <label htmlFor="post-video-file" className="field-label">
          Optional local clip preview (up to 15s — preview only unless linked above)
        </label>
        <input id="post-video-file" type="file" accept="video/mp4,video/webm,video/quicktime" className="input" onChange={handleVideoFileChange} />
        {videoClipPreview && (
          <div style={{ display: 'grid', gap: '8px', marginTop: '6px' }}>
            <video
              src={videoClipPreview}
              poster={photos[0]?.thumbDataUrl || '/images/animals/bruno.jpg'}
              controls
              playsInline
              muted
              style={{ maxHeight: '240px', borderRadius: '12px' }}
            />
            <span style={{ fontSize: '0.8125rem', color: 'var(--color-muted)' }}>
              <Film size={14} aria-hidden="true" style={{ display: 'inline', verticalAlign: 'text-bottom' }} /> {videoClipMeta} — upload to unlisted YouTube Shorts and paste the URL above so other adopters can play it.
            </span>
          </div>
        )}
      </div>

      {/* Step 2: Species & Listing Type */}
      <div className="field">
        <span className="field-label">2. Species &amp; situation</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <button type="button" className="chip-btn" aria-pressed={species === 'dog'} onClick={() => setSpecies('dog')}>
            Dog (Indie)
          </button>
          <button type="button" className="chip-btn" aria-pressed={species === 'cat'} onClick={() => setSpecies('cat')}>
            Cat
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '6px' }}>
          <button
            type="button"
            className="chip-btn"
            aria-pressed={listingType === 'adoption_ready'}
            onClick={() => setListingType('adoption_ready')}
          >
            Ready for adoption
          </button>
          <button
            type="button"
            className="chip-btn"
            aria-pressed={listingType === 'needs_rescue'}
            onClick={() => setListingType('needs_rescue')}
          >
            Needs urgent rescue (SOS)
          </button>
          <button
            type="button"
            className="chip-btn"
            aria-pressed={listingType === 'community'}
            onClick={() => setListingType('community')}
          >
            Community animal (do not relocate)
          </button>
        </div>
      </div>

      {/* Step 3: Location + Duplicate check */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
        <div className="field">
          <label htmlFor="post-city" className="field-label">
            City
          </label>
          <select
            id="post-city"
            className="select"
            value={citySlug}
            onChange={(e) => {
              const slug = e.target.value;
              setCitySlug(slug);
              const c = cities.find((item) => item.slug === slug);
              if (c) {
                setLatExact(c.lat);
                setLngExact(c.lng);
              }
            }}
          >
            {cities.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="post-area" className="field-label">
            Neighbourhood / landmark
          </label>
          <input
            id="post-area"
            className="input"
            required
            value={area}
            onChange={(e) => setArea(e.target.value)}
            placeholder="e.g., Kothrud, Bandra West"
          />
        </div>
      </div>

      <div>
        <button type="button" className="btn btn-secondary btn-sm" style={{ whiteSpace: 'normal', textAlign: 'left', height: 'auto', paddingBlock: '8px' }} onClick={detectLocation}>
          <MapPin size={16} aria-hidden="true" style={{ flexShrink: 0 }} />
          <span>Use current GPS pin (so adopters can find this spot)</span>
        </button>
        {geoStatus && <p style={{ fontSize: '0.875rem', color: 'var(--color-muted)', marginTop: '6px' }}>{geoStatus}</p>}
      </div>

      {nearbyDuplicates.length > 0 && (
        <div
          role="note"
          style={{
            padding: '12px 14px',
            borderRadius: '12px',
            backgroundColor: 'var(--color-primary-tint)',
            display: 'flex',
            gap: '10px',
            alignItems: 'flex-start',
          }}
        >
          <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div style={{ fontSize: '0.875rem' }}>
            <strong>Possible match nearby:</strong> {nearbyDuplicates.map((d) => `${d.name} (${d.area})`).join(', ')}. Check before creating a duplicate.
          </div>
        </div>
      )}

      {/* Step 4: Details & Prompt */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
        <div className="field">
          <label htmlFor="post-name" className="field-label">
            Name (or leave blank)
          </label>
          <input id="post-name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Moti" />
        </div>
        <div className="field">
          <label htmlFor="post-age" className="field-label">
            Estimated age (months)
          </label>
          <input
            id="post-age"
            type="number"
            inputMode="numeric"
            min={1}
            max={240}
            className="input"
            value={ageMonths}
            onChange={(e) => setAgeMonths(Number(e.target.value) || 1)}
          />
        </div>
        <div className="field">
          <label htmlFor="post-sex" className="field-label">
            Sex
          </label>
          <select id="post-sex" className="select" value={sex} onChange={(e) => setSex(e.target.value as 'male' | 'female')}>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        <button type="button" className="chip-btn" aria-pressed={roadBorn} onClick={() => setRoadBorn((v) => !v)}>
          Born on road / litter
        </button>
        <button type="button" className="chip-btn" aria-pressed={vaccinated} onClick={() => setVaccinated((v) => !v)}>
          Vaccinated
        </button>
        <button type="button" className="chip-btn" aria-pressed={sterilised} onClick={() => setSterilised((v) => !v)}>
          Sterilised (ABC)
        </button>
        <button type="button" className="chip-btn" aria-pressed={goodWithKids} onClick={() => setGoodWithKids((v) => !v)}>
          Kid-friendly
        </button>
        <button type="button" className="chip-btn" aria-pressed={fosterTrialOk} onClick={() => setFosterTrialOk((v) => !v)}>
          7-day foster trial possible
        </button>
      </div>

      <div className="field">
        <label htmlFor="post-prompt-q" className="field-label">
          Personality prompt
        </label>
        <select id="post-prompt-q" className="select" value={promptId} onChange={(e) => setPromptId(e.target.value)}>
          {PROMPT_TEMPLATES.map((p) => (
            <option key={p.id} value={p.id}>
              {p.q}
            </option>
          ))}
        </select>
        <input
          aria-label="Personality prompt answer"
          className="input"
          value={promptAnswer}
          onChange={(e) => setPromptAnswer(e.target.value)}
          placeholder="e.g., Chasing butterflies and napping under ceiling fans."
        />
      </div>

      <div className="field">
        <label htmlFor="post-story" className="field-label">
          Short background &amp; temperament
        </label>
        <textarea
          id="post-story"
          className="textarea"
          value={story}
          onChange={(e) => setStory(e.target.value)}
          placeholder="Where did you find them, how do they behave around people or traffic, and any urgent medical notes?"
        />
      </div>

      <label className="checkbox-row">
        <input type="checkbox" checked={dpdpConsent} onChange={(e) => setDpdpConsent(e.target.checked)} />
        <span>
          I confirm this is a zero-sale community adoption/rescue post under India&apos;s DPDP Act 2023 and I take responsibility for what I publish.
        </span>
      </label>

      <TurnstileBox siteKey={turnstileSiteKey} onToken={setTurnstileToken} />

      {errorMsg && (
        <div role="alert" style={{ display: 'flex', gap: '8px', alignItems: 'center', color: 'var(--color-urgent)', fontWeight: 600 }}>
          <ShieldAlert size={18} aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      <button type="submit" className="btn btn-primary" disabled={submitting || compressing}>
        <Camera size={18} aria-hidden="true" />
        <span>{submitting ? 'Submitting listing...' : 'Submit community listing'}</span>
      </button>
    </form>
  );
}
