import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  Filter,
  Heart,
  HelpCircle,
  LayoutGrid,
  MapPin,
  Map as MapIcon,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Wifi,
  X,
} from 'lucide-react';
import { cities, seedAnimals, type AnimalRecord } from '../data/animals';
import { getCopy, type Locale } from '../data/i18n';
import {
  buildWhatsAppLink,
  computeMatchScore,
  generateStoryPosterDataUrl,
  loadAdoptedRecords,
  type MatchQuizPrefs,
} from '../utils/clientTools';
import TurnstileBox from './TurnstileBox';

const MapExplorer = lazy(() => import('./MapExplorer'));

interface SwipeHubProps {
  initialAnimals?: AnimalRecord[];
  initialCity?: string;
  initialSpecies?: 'all' | 'dog' | 'cat';
  lang?: Locale;
  turnstileSiteKey?: string;
}

export default function SwipeHub({
  initialAnimals = seedAnimals,
  initialCity = 'all',
  initialSpecies = 'all',
  lang = 'en',
  turnstileSiteKey = '',
}: SwipeHubProps) {
  const t = getCopy(lang);

  const [animals, setAnimals] = useState<AnimalRecord[]>(initialAnimals);
  const [viewMode, setViewMode] = useState<'swipe' | 'list' | 'map'>('swipe');
  const [cityFilter, setCityFilter] = useState<string>(initialCity);
  const [speciesTab, setSpeciesTab] = useState<'all' | 'dog' | 'cat' | 'standouts'>(initialSpecies);
  const [onlyVaccinated, setOnlyVaccinated] = useState(false);
  const [onlySterilised, setOnlySterilised] = useState(false);
  const [onlyKidsOk, setOnlyKidsOk] = useState(false);
  const [onlyFosterTrial, setOnlyFosterTrial] = useState(false);
  const [onlyRoadBorn, setOnlyRoadBorn] = useState(false);
  const [dataSaver, setDataSaver] = useState(false);

  const [skippedIds, setSkippedIds] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [historyStack, setHistoryStack] = useState<{ id: string; action: 'skip' | 'save' }[]>([]);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  const [quizPrefs, setQuizPrefs] = useState<MatchQuizPrefs | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [adoptTarget, setAdoptTarget] = useState<{ animal: AnimalRecord; promptHook?: string } | null>(null);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [posterAnimalName, setPosterAnimalName] = useState<string>('');
  const [shareNote, setShareNote] = useState<string>('');

  // Adopter reusable profile + request state
  const [adopterName, setAdopterName] = useState('');
  const [adopterEmail, setAdopterEmail] = useState('');
  const [adopterCity, setAdopterCity] = useState('Pune');
  const [homeType, setHomeType] = useState('apartment_owned');
  const [adopterNote, setAdopterNote] = useState('');
  const [pledgeOk, setPledgeOk] = useState(false);
  const [dpdpOk, setDpdpOk] = useState(false);
  const [requestTurnstile, setRequestTurnstile] = useState('');
  const [requestSavedMsg, setRequestSavedMsg] = useState('');
  const [requestErrorMsg, setRequestErrorMsg] = useState('');
  const [submittingRequest, setSubmittingRequest] = useState(false);

  // Drag gesture state
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; locked: 'h' | 'v' | null; time: number } | null>(null);

  // Hydrate persisted client preferences & community-posted local drafts
  useEffect(() => {
    try {
      const savedPrefMode = localStorage.getItem('apnadost_view_mode');
      if (savedPrefMode === 'swipe' || savedPrefMode === 'list' || savedPrefMode === 'map') {
        setViewMode(savedPrefMode);
      }
      const storedSaved = JSON.parse(localStorage.getItem('apnadost_saved') || '[]');
      if (Array.isArray(storedSaved)) setSavedIds(storedSaved);
      const storedQuiz = localStorage.getItem('apnadost_quiz');
      if (storedQuiz) setQuizPrefs(JSON.parse(storedQuiz));
      const storedProfile = localStorage.getItem('apnadost_adopter_profile');
      if (storedProfile) {
        const parsed = JSON.parse(storedProfile);
        if (parsed.name) setAdopterName(parsed.name);
        if (parsed.email) setAdopterEmail(parsed.email);
        if (parsed.city) setAdopterCity(parsed.city);
        if (parsed.homeType) setHomeType(parsed.homeType);
      }
      const adoptedIds = new Set(loadAdoptedRecords().map((r) => r.animalId));
      const localPosts = JSON.parse(localStorage.getItem('apnadost_custom_animals') || '[]');
      const approvedLocal = Array.isArray(localPosts)
        ? localPosts.filter((a: AnimalRecord) => a.status === 'approved')
        : [];
      const merged = [...approvedLocal, ...initialAnimals].map((a) =>
        adoptedIds.has(a.id) ? { ...a, status: 'adopted' as const } : a,
      );
      setAnimals(merged);
      const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
      if (conn?.saveData) setDataSaver(true);
    } catch {
      // Ignore storage errors in private browsing
    }
  }, [initialAnimals]);

  useEffect(() => {
    try {
      localStorage.setItem('apnadost_view_mode', viewMode);
      localStorage.setItem('apnadost_saved', JSON.stringify(savedIds));
    } catch {
      // Ignore
    }
  }, [viewMode, savedIds]);

  // Filtered animals (keep urgent rescues in /sos and adopted in /stories)
  const filteredAnimals = useMemo(() => {
    return animals.filter((animal) => {
      if (animal.listingType !== 'adoption_ready') return false;
      if (animal.status === 'adopted' || animal.status === 'pending') return false;
      if (cityFilter !== 'all' && animal.citySlug !== cityFilter) return false;
      if (speciesTab === 'dog' && animal.species !== 'dog') return false;
      if (speciesTab === 'cat' && animal.species !== 'cat') return false;
      if (speciesTab === 'standouts' && !animal.standoutTag && !animal.bondedWithName && animal.ageMonths < 60) {
        return false;
      }
      if (onlyVaccinated && !animal.vaccinated) return false;
      if (onlySterilised && !animal.sterilised) return false;
      if (onlyKidsOk && !animal.goodWithKids) return false;
      if (onlyFosterTrial && !animal.fosterTrialOk) return false;
      if (onlyRoadBorn && !animal.roadBorn && animal.ageMonths > 3) return false;
      return true;
    });
  }, [animals, cityFilter, speciesTab, onlyVaccinated, onlySterilised, onlyKidsOk, onlyFosterTrial, onlyRoadBorn]);

  const deckQueue = useMemo(() => {
    return filteredAnimals.filter((a) => !skippedIds.includes(a.id) && !savedIds.includes(a.id));
  }, [filteredAnimals, skippedIds, savedIds]);

  const savedAnimals = useMemo(() => {
    return animals.filter((a) => savedIds.includes(a.id));
  }, [animals, savedIds]);

  const activeAnimal = deckQueue[0] ?? null;
  const nextAnimal = deckQueue[1] ?? null;

  useEffect(() => {
    setActivePhotoIdx(0);
  }, [activeAnimal?.id]);

  const mapCenter: [number, number] = useMemo(() => {
    const cityObj = cities.find((c) => c.slug === cityFilter);
    if (cityObj) return [cityObj.lng, cityObj.lat];
    return [75.85, 20.59];
  }, [cityFilter]);

  function handleSwipeDecision(animal: AnimalRecord, action: 'skip' | 'save', promptHook?: string) {
    setDragX(0);
    setIsDragging(false);
    try {
      navigator.vibrate?.(action === 'save' ? 14 : 8);
    } catch {
      // Ignore on unsupported browsers
    }
    setHistoryStack((prev) => [...prev, { id: animal.id, action }]);
    if (action === 'skip') {
      setSkippedIds((prev) => (prev.includes(animal.id) ? prev : [...prev, animal.id]));
    } else {
      setSavedIds((prev) => (prev.includes(animal.id) ? prev : [...prev, animal.id]));
      if (promptHook) {
        setAdoptTarget({ animal, promptHook });
      }
    }
  }

  function handleUndo() {
    const last = historyStack[historyStack.length - 1];
    if (!last) return;
    setHistoryStack((prev) => prev.slice(0, -1));
    if (last.action === 'skip') {
      setSkippedIds((prev) => prev.filter((id) => id !== last.id));
    } else {
      setSavedIds((prev) => prev.filter((id) => id !== last.id));
    }
  }

  // Keyboard accessibility for the swipe deck & modal Escape handling
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (posterUrl) {
          setPosterUrl(null);
          return;
        }
        if (adoptTarget) {
          setAdoptTarget(null);
          setRequestSavedMsg('');
          setRequestErrorMsg('');
          return;
        }
        if (showQuiz) {
          setShowQuiz(false);
          return;
        }
        if (showFilters) {
          setShowFilters(false);
          return;
        }
      }
      if (viewMode !== 'swipe' || !activeAnimal || adoptTarget || showQuiz || showFilters || posterUrl) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleSwipeDecision(activeAnimal, 'save');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleSwipeDecision(activeAnimal, 'skip');
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setAdoptTarget({ animal: activeAnimal });
      } else if (e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest('button, a')) return;
    dragStartRef.current = { x: e.clientX, y: e.clientY, locked: null, time: Date.now() };
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const start = dragStartRef.current;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;

    if (!start.locked) {
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.35) {
        start.locked = 'h';
        setIsDragging(true);
      } else if (Math.abs(dy) > 12) {
        start.locked = 'v';
        return;
      } else {
        return;
      }
    }

    if (start.locked === 'h') {
      setDragX(dx);
    }
  }

  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    const start = dragStartRef.current;
    dragStartRef.current = null;
    if (!start || start.locked !== 'h' || !activeAnimal) {
      setDragX(0);
      setIsDragging(false);
      return;
    }

    const dx = e.clientX - start.x;
    const elapsed = Math.max(1, Date.now() - start.time);
    const velocity = Math.abs(dx) / elapsed;
    const cardWidth = e.currentTarget.offsetWidth || 380;

    if (dx > cardWidth * 0.28 || (dx > 50 && velocity > 0.45)) {
      handleSwipeDecision(activeAnimal, 'save');
    } else if (dx < -cardWidth * 0.28 || (dx < -50 && velocity > 0.45)) {
      handleSwipeDecision(activeAnimal, 'skip');
    } else {
      setDragX(0);
      setIsDragging(false);
    }
  }

  async function handleShareShortlist() {
    if (savedAnimals.length === 0) return;
    const origin = window.location.origin;
    const idsParam = savedAnimals.map((a) => a.id).join(',');
    const shareUrl = `${origin}/shortlist?ids=${encodeURIComponent(idsParam)}`;
    const summary = savedAnimals.map((a) => `${a.name} (${a.area}, ${a.city})`).join(', ');
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Our shortlisted buddies on Apna Dost',
          text: `Help us pick who to adopt: ${summary}`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    await navigator.clipboard?.writeText(shareUrl);
    setShareNote('Shortlist link copied for your family chat.');
    setTimeout(() => setShareNote(''), 3500);
  }

  async function handleCreatePoster(animal: AnimalRecord) {
    const url = `${window.location.origin}/animal/${animal.slug}`;
    const dataUrl = await generateStoryPosterDataUrl(animal, url);
    setPosterAnimalName(animal.name);
    setPosterUrl(dataUrl);
  }

  async function submitAdoptionRequest(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!adoptTarget || !pledgeOk || !dpdpOk) return;
    setRequestErrorMsg('');
    setRequestSavedMsg('');

    if (turnstileSiteKey && !requestTurnstile) {
      setRequestErrorMsg('Please complete the human verification check before submitting.');
      return;
    }

    setSubmittingRequest(true);
    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          animalId: adoptTarget.animal.id,
          animalName: adoptTarget.animal.name,
          adopterName: adopterName.trim(),
          adopterEmail: adopterEmail.trim(),
          adopterCity,
          homeType,
          promptHook: adoptTarget.promptHook || '',
          note: adopterNote.trim(),
          pledgeOk,
          dpdpOk,
          turnstileToken: requestTurnstile,
        }),
      });

      if (!res.ok && res.status !== 503) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        setRequestErrorMsg(errData.error || 'Could not submit your request. Please check your details.');
        return;
      }

      try {
        localStorage.setItem(
          'apnadost_adopter_profile',
          JSON.stringify({ name: adopterName, email: adopterEmail, city: adopterCity, homeType }),
        );
        const requests = JSON.parse(localStorage.getItem('apnadost_requests') || '[]');
        requests.unshift({
          id: `req-${Date.now()}`,
          animalId: adoptTarget.animal.id,
          animalName: adoptTarget.animal.name,
          adopterName,
          adopterEmail,
          adopterCity,
          homeType,
          promptHook: adoptTarget.promptHook || '',
          note: adopterNote,
          createdAt: new Date().toISOString(),
        });
        localStorage.setItem('apnadost_requests', JSON.stringify(requests));
      } catch {
        // Ignore storage limits
      }

      setRequestSavedMsg(
        'Saved! Open the pet page to check the posted location or confirm & sign the ₹0 adoption checklist.',
      );
    } catch {
      setRequestErrorMsg('Network unavailable. Check your connection and try again.');
    } finally {
      setSubmittingRequest(false);
    }
  }

  function saveQuiz(prefs: MatchQuizPrefs) {
    setQuizPrefs(prefs);
    try {
      localStorage.setItem('apnadost_quiz', JSON.stringify(prefs));
    } catch {
      // Ignore
    }
    setShowQuiz(false);
  }

  const saveOpacity = Math.max(0, Math.min(1, dragX / 95));
  const skipOpacity = Math.max(0, Math.min(1, -dragX / 95));

  return (
    <section id="discover" className="hub-section" aria-label="Discover adoptable animals">
      <div className="container">
        <div className="hub-toolbar">
          <div className="hub-top-row">
            <div className="hub-controls-group">
              <label htmlFor="city-filter" className="sr-only">
                Filter by city
              </label>
              <select
                id="city-filter"
                className="city-select"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
              >
                <option value="all">All cities ({animals.filter((a) => a.listingType === 'adoption_ready' && a.status !== 'adopted').length})</option>
                {cities.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {lang === 'hi' ? c.nameHi : c.name}
                  </option>
                ))}
              </select>

              <div className="segmented" role="group" aria-label="View mode">
                <button
                  type="button"
                  className="segmented-btn"
                  aria-pressed={viewMode === 'swipe'}
                  onClick={() => setViewMode('swipe')}
                >
                  <Sparkles size={16} aria-hidden="true" />
                  <span>{t.modeSwipe}</span>
                </button>
                <button
                  type="button"
                  className="segmented-btn"
                  aria-pressed={viewMode === 'list'}
                  onClick={() => setViewMode('list')}
                >
                  <LayoutGrid size={16} aria-hidden="true" />
                  <span>{t.modeList}</span>
                </button>
                <button
                  type="button"
                  className="segmented-btn"
                  aria-pressed={viewMode === 'map'}
                  onClick={() => setViewMode('map')}
                >
                  <MapIcon size={16} aria-hidden="true" />
                  <span>{t.modeMap}</span>
                </button>
              </div>
            </div>

            <div className="hub-controls-group">
              <a href="/adopt" className="chip-btn" style={{ textDecoration: 'none' }}>
                <ShoppingBag size={16} aria-hidden="true" />
                <span>E-Com Catalog</span>
              </a>
              <button
                type="button"
                className="chip-btn"
                aria-pressed={Boolean(quizPrefs)}
                onClick={() => setShowQuiz(true)}
              >
                <HelpCircle size={16} aria-hidden="true" />
                <span>{quizPrefs ? 'Edit match quiz' : t.btnMatchQuiz}</span>
              </button>
              <button
                type="button"
                className="chip-btn"
                aria-pressed={dataSaver}
                onClick={() => setDataSaver((d) => !d)}
              >
                <Wifi size={16} aria-hidden="true" />
                <span>{t.btnDataSaver}</span>
              </button>
              <button
                type="button"
                className="chip-btn"
                aria-pressed={showFilters}
                onClick={() => setShowFilters(true)}
              >
                <Filter size={16} aria-hidden="true" />
                <span>{t.btnFilters}</span>
              </button>
            </div>
          </div>

          <div className="filter-strip" role="group" aria-label="Animal categories">
            <button type="button" className="chip-btn" aria-pressed={speciesTab === 'all'} onClick={() => setSpeciesTab('all')}>
              {t.tabAll}
            </button>
            <button type="button" className="chip-btn" aria-pressed={speciesTab === 'dog'} onClick={() => setSpeciesTab('dog')}>
              {t.tabDogs}
            </button>
            <button type="button" className="chip-btn" aria-pressed={speciesTab === 'cat'} onClick={() => setSpeciesTab('cat')}>
              {t.tabCats}
            </button>
            <button
              type="button"
              className="chip-btn"
              aria-pressed={speciesTab === 'standouts'}
              onClick={() => setSpeciesTab('standouts')}
            >
              <Star size={15} aria-hidden="true" />
              <span>{t.tabStandouts}</span>
            </button>
            <button
              type="button"
              className="chip-btn"
              aria-pressed={onlyFosterTrial}
              onClick={() => setOnlyFosterTrial((v) => !v)}
            >
              {t.fosterTrialBadge}
            </button>
            <button
              type="button"
              className="chip-btn"
              aria-pressed={onlyRoadBorn}
              onClick={() => setOnlyRoadBorn((v) => !v)}
            >
              Road-born (0 to 3m)
            </button>
          </div>
        </div>

        {/* SWIPE MODE */}
        {viewMode === 'swipe' && (
          <div className="swipe-workspace">
            <div className="deck-column">
              {activeAnimal ? (
                <>
                  {/* Crystal-clear Swipe Direction Legend */}
                  <div className="swipe-guide-bar" aria-label="How swiping works">
                    <span className="swipe-guide-item swipe-guide-left">
                      <ArrowLeft size={15} aria-hidden="true" />
                      <span>Swipe left: Skip</span>
                    </span>
                    <span className="swipe-guide-item swipe-guide-right">
                      <span>Swipe right: Save</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </span>
                  </div>

                  <div className="deck-stage-wrap">
                    <button
                      type="button"
                      className="side-swipe-rail side-swipe-left"
                      onClick={() => handleSwipeDecision(activeAnimal, 'skip')}
                      aria-label={`Skip ${activeAnimal.name} (swipe left)`}
                    >
                      <ArrowLeft size={18} aria-hidden="true" />
                      <span>Skip</span>
                    </button>

                    <div className="deck-stage">
                      {nextAnimal && (
                        <div className="swipe-card swipe-card-next" aria-hidden="true">
                          <div className="card-media-wrap">
                            <img src={nextAnimal.image} alt="" width={720} height={900} />
                          </div>
                        </div>
                      )}

                      <article
                        className="swipe-card swipe-card-active"
                        onPointerDown={onPointerDown}
                        onPointerMove={onPointerMove}
                        onPointerUp={onPointerUp}
                        onPointerCancel={onPointerUp}
                        style={{
                          transform: `translate3d(${dragX}px, 0, 0) rotate(${dragX * 0.035}deg)`,
                          transition: isDragging ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                      >
                        {saveOpacity > 0.08 && (
                          <div className="swipe-stamp swipe-stamp-save" style={{ opacity: saveOpacity }}>
                            SAVED TO SHORTLIST
                          </div>
                        )}
                        {skipOpacity > 0.08 && (
                          <div className="swipe-stamp swipe-stamp-skip" style={{ opacity: skipOpacity }}>
                            SKIP / NEXT
                          </div>
                        )}

                        <div className="card-media-wrap">
                          {(() => {
                            const photos =
                              activeAnimal.gallery && activeAnimal.gallery.length > 0
                                ? activeAnimal.gallery
                                : [{ url: activeAnimal.image, alt: activeAnimal.imageAlt, caption: '' }];
                            const currentPhoto = photos[activePhotoIdx % photos.length] ?? photos[0];
                            return (
                              <>
                                <img
                                  src={currentPhoto.url}
                                  alt={currentPhoto.alt}
                                  width={720}
                                  height={900}
                                  decoding="async"
                                  style={dataSaver ? { filter: 'contrast(0.98)' } : undefined}
                                />
                                {photos.length > 1 && (
                                  <>
                                    <div className="card-photo-bars" aria-hidden="true">
                                      {photos.map((_, idx) => (
                                        <span
                                          key={idx}
                                          className="card-photo-bar"
                                          data-active={idx === activePhotoIdx % photos.length}
                                        />
                                      ))}
                                    </div>
                                    <button
                                      type="button"
                                      className="card-photo-tap card-photo-tap-prev"
                                      aria-label={`Previous photo of ${activeAnimal.name}`}
                                      onClick={() => setActivePhotoIdx((i) => (i - 1 + photos.length) % photos.length)}
                                    />
                                    <button
                                      type="button"
                                      className="card-photo-tap card-photo-tap-next"
                                      aria-label={`Next photo of ${activeAnimal.name}`}
                                      onClick={() => setActivePhotoIdx((i) => (i + 1) % photos.length)}
                                    />
                                  </>
                                )}
                              </>
                            );
                          })()}
                          <div className="card-top-badges">
                            <span className="badge-pill badge-verified">
                              <ShieldCheck size={14} aria-hidden="true" />
                              <span>{t.verifiedBadge}</span>
                            </span>

                            {(() => {
                              const match = computeMatchScore(activeAnimal, quizPrefs);
                              if (match) {
                                return (
                                  <span className="badge-pill badge-match">
                                    <Sparkles size={14} aria-hidden="true" />
                                    <span>{match.label}</span>
                                  </span>
                                );
                              }
                              if (activeAnimal.standoutTag) {
                                return <span className="badge-pill">{activeAnimal.standoutTag}</span>;
                              }
                              return null;
                            })()}
                          </div>

                          <div className="card-media-overlay">
                            <div className="card-title-row">
                              <h3 className="card-name">{activeAnimal.name}</h3>
                              <span className="card-age">{lang === 'hi' ? activeAnimal.ageLabelHi : activeAnimal.ageLabel}</span>
                            </div>
                            <div className="card-loc">
                              <MapPin size={14} aria-hidden="true" />
                              <span>
                                {activeAnimal.area}, {lang === 'hi' ? activeAnimal.cityHi : activeAnimal.city}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Hinge Scrollable Prompts + Health Passport */}
                        <div className="hinge-card-body">
                          {activeAnimal.prompts.map((prompt) => (
                            <div key={prompt.id} className="hinge-prompt-block">
                              <div className="prompt-question">{lang === 'hi' ? prompt.questionHi : prompt.question}</div>
                              <p className="prompt-answer">{lang === 'hi' ? prompt.answerHi : prompt.answer}</p>
                              <div className="hinge-prompt-foot">
                                <span style={{ fontSize: '0.8125rem', color: 'var(--color-muted)' }}>{activeAnimal.ngoName}</span>
                                <button
                                  type="button"
                                  className="prompt-like-btn"
                                  onClick={() =>
                                    handleSwipeDecision(
                                      activeAnimal,
                                      'save',
                                      `${prompt.question}: ${prompt.answer}`,
                                    )
                                  }
                                >
                                  <Heart size={14} aria-hidden="true" />
                                  <span>Like note</span>
                                </button>
                              </div>
                            </div>
                          ))}

                          <div className="vitals-grid" aria-label="Health and compatibility card">
                            <div className="vital-item" data-ok={activeAnimal.vaccinated}>
                              <CheckCircle2 size={16} aria-hidden="true" />
                              <span>{t.vaccinated}</span>
                            </div>
                            <div className="vital-item" data-ok={activeAnimal.sterilised}>
                              <CheckCircle2 size={16} aria-hidden="true" />
                              <span>{t.sterilised}</span>
                            </div>
                            <div className="vital-item" data-ok={activeAnimal.houseTrained}>
                              <CheckCircle2 size={16} aria-hidden="true" />
                              <span>{t.houseTrained}</span>
                            </div>
                            <div className="vital-item" data-ok={activeAnimal.goodWithKids}>
                              <CheckCircle2 size={16} aria-hidden="true" />
                              <span>{t.kidFriendly}</span>
                            </div>
                          </div>

                          <p style={{ fontSize: '0.9375rem', color: 'var(--color-muted)' }}>
                            {lang === 'hi' ? activeAnimal.storyHi : activeAnimal.story}
                          </p>

                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'space-between' }}>
                            <a className="btn btn-secondary btn-sm" href={`/animal/${activeAnimal.slug}`}>
                              Full profile &amp; map
                            </a>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleCreatePoster(activeAnimal)}
                            >
                              <Share2 size={15} aria-hidden="true" />
                              <span>{t.btnStoryPoster}</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    </div>

                    <button
                      type="button"
                      className="side-swipe-rail side-swipe-right"
                      onClick={() => handleSwipeDecision(activeAnimal, 'save')}
                      aria-label={`Save ${activeAnimal.name} (swipe right)`}
                    >
                      <Heart size={18} aria-hidden="true" />
                      <span>Save</span>
                    </button>
                  </div>

                  {/* Labeled Thumb-Zone Action Dock */}
                  <div className="action-dock" role="group" aria-label="Swipe actions">
                    <button
                      type="button"
                      className="dock-labeled-btn dock-btn-skip"
                      aria-label={`${t.btnSkip} ${activeAnimal.name}`}
                      onClick={() => handleSwipeDecision(activeAnimal, 'skip')}
                    >
                      <X size={18} aria-hidden="true" />
                      <span>{t.btnSkip}</span>
                    </button>
                    <button
                      type="button"
                      className="dock-labeled-btn"
                      aria-label={t.btnUndo}
                      disabled={historyStack.length === 0}
                      onClick={handleUndo}
                    >
                      <RotateCcw size={16} aria-hidden="true" />
                      <span className="dock-btn-undo-label">{t.btnUndo}</span>
                    </button>
                    <button
                      type="button"
                      className="dock-labeled-btn dock-btn-save"
                      aria-label={`${t.btnSave} ${activeAnimal.name}`}
                      onClick={() => handleSwipeDecision(activeAnimal, 'save')}
                    >
                      <Heart size={18} aria-hidden="true" />
                      <span>{t.btnSave}</span>
                    </button>
                    <button
                      type="button"
                      className="dock-btn dock-btn-adopt"
                      onClick={() => setAdoptTarget({ animal: activeAnimal })}
                    >
                      <Star size={17} aria-hidden="true" />
                      <span>{t.btnAdopt}</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="panel-block" style={{ maxWidth: '460px', textAlign: 'left' }}>
                  <h3>{t.emptyStackTitle}</h3>
                  <p style={{ color: 'var(--color-muted)' }}>{t.emptyStackBody}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => setSkippedIds([])}>
                      {t.resetSkipped}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setCityFilter('all');
                        setSpeciesTab('all');
                        setSkippedIds([]);
                      }}
                    >
                      {t.widenRadius}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Shortlist & Family Voting + Match Summary */}
            <aside className="deck-side-panel" aria-label="Shortlist and adoption guidance">
              <div className="panel-block">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                  <h3>Shortlist ({savedAnimals.length})</h3>
                  {savedAnimals.length > 0 && (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={handleShareShortlist}>
                      <Share2 size={15} aria-hidden="true" />
                      <span>{t.btnShareFamily}</span>
                    </button>
                  )}
                </div>

                {shareNote && (
                  <p role="status" style={{ fontSize: '0.875rem', color: 'var(--color-save)', fontWeight: 600 }}>
                    {shareNote}
                  </p>
                )}

                {savedAnimals.length > 0 ? (
                  <div className="shortlist-mini-grid">
                    {savedAnimals.map((item) => (
                      <div key={item.id} className="shortlist-mini-card">
                        <a href={`/animal/${item.slug}`}>
                          <img src={item.image} alt={item.imageAlt} width={260} height={325} loading="lazy" />
                        </a>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '4px' }}>
                          <a href={`/animal/${item.slug}`} style={{ fontWeight: 600, fontSize: '0.9375rem', textDecoration: 'none' }}>
                            {item.name}
                          </a>
                          <button
                            type="button"
                            className="shortlist-remove-btn"
                            aria-label={`Remove ${item.name} from shortlist`}
                            onClick={() => setSavedIds((prev) => prev.filter((id) => id !== item.id))}
                          >
                            <X size={16} aria-hidden="true" />
                          </button>
                        </div>
                        <span style={{ fontSize: '0.8125rem', color: 'var(--color-muted)' }}>{item.city}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--color-muted)', fontSize: '0.9375rem' }}>
                    Swipe right or tap the heart on any card or personality prompt to shortlist buddies and share them with your family.
                  </p>
                )}
              </div>

              <div className="panel-block">
                <h3>How community adoption works</h3>
                <ol style={{ margin: 0, paddingLeft: '1.2rem', display: 'grid', gap: '8px', color: 'var(--color-muted)' }}>
                  <li>Browse photos, short videos, and the poster-shared location on each animal&apos;s page.</li>
                  <li>Visit the area safely in daylight or reach out via the contact link if one is listed.</li>
                  <li>Vaccinations, sterilisation (ABC), and vet checks are arranged directly by the poster or adopter.</li>
                </ol>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-muted)' }}>{t.approxLocationNotice}</p>
              </div>
            </aside>
          </div>
        )}

        {/* LIST VIEW (Crawlable & Fast Grid) */}
        {viewMode === 'list' && (
          <div className="animal-grid">
            {filteredAnimals.map((animal) => (
              <article key={animal.id} className="grid-card">
                <a href={`/animal/${animal.slug}`} className="grid-card-media">
                  <img src={animal.image} alt={animal.imageAlt} width={480} height={600} loading="lazy" />
                </a>
                <div className="grid-card-body">
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                      <h3>
                        <a href={`/animal/${animal.slug}`} style={{ textDecoration: 'none' }}>
                          {animal.name}
                        </a>
                      </h3>
                      <span style={{ fontSize: '0.875rem', color: 'var(--color-muted)' }}>
                        {lang === 'hi' ? animal.ageLabelHi : animal.ageLabel}
                      </span>
                    </div>
                    <p className="grid-card-meta">
                      {animal.area}, {lang === 'hi' ? animal.cityHi : animal.city}
                    </p>
                  </div>
                  <p style={{ fontSize: '0.9375rem', color: 'var(--color-muted)' }}>
                    {animal.prompts[0]?.answer || animal.story}
                  </p>
                  <div className="grid-card-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleSwipeDecision(animal, 'save')}
                    >
                      <Heart size={15} aria-hidden="true" />
                      <span>{savedIds.includes(animal.id) ? 'Saved' : t.btnSave}</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => setAdoptTarget({ animal })}
                    >
                      {t.btnAdopt}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* MAP VIEW */}
        {viewMode === 'map' && (
          <div style={{ display: 'grid', gap: '12px' }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-muted)' }}>{t.approxLocationNotice}</p>
            <Suspense fallback={<div className="map-canvas" style={{ display: 'grid', placeItems: 'center' }}>Loading OpenFreeMap…</div>}>
              <MapExplorer animals={filteredAnimals} center={mapCenter} zoom={cityFilter === 'all' ? 5 : 12} height="clamp(300px, 52dvh, 460px)" />
            </Suspense>
          </div>
        )}
      </div>

      {/* FILTERS MODAL */}
      {showFilters && (
        <div
          className="sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="filters-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowFilters(false);
          }}
        >
          <div className="sheet-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 id="filters-title">Filter buddies</h3>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowFilters(false)}>
                <X size={16} aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>
            <label className="checkbox-row">
              <input type="checkbox" checked={onlyVaccinated} onChange={(e) => setOnlyVaccinated(e.target.checked)} />
              <span>Vaccinated only</span>
            </label>
            <label className="checkbox-row">
              <input type="checkbox" checked={onlySterilised} onChange={(e) => setOnlySterilised(e.target.checked)} />
              <span>Sterilised (ABC) only</span>
            </label>
            <label className="checkbox-row">
              <input type="checkbox" checked={onlyKidsOk} onChange={(e) => setOnlyKidsOk(e.target.checked)} />
              <span>Confirmed kid-friendly</span>
            </label>
            <label className="checkbox-row">
              <input type="checkbox" checked={onlyFosterTrial} onChange={(e) => setOnlyFosterTrial(e.target.checked)} />
              <span>Offers 7-day foster-to-adopt trial</span>
            </label>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginTop: '8px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setOnlyVaccinated(false);
                  setOnlySterilised(false);
                  setOnlyKidsOk(false);
                  setOnlyFosterTrial(false);
                }}
              >
                Clear all
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setShowFilters(false)}>
                Show {filteredAnimals.length} buddies
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MATCH QUIZ MODAL */}
      {showQuiz && (
        <MatchQuizDialog
          initial={quizPrefs}
          onClose={() => setShowQuiz(false)}
          onSave={saveQuiz}
        />
      )}

      {/* ADOPTION REQUEST MODAL */}
      {adoptTarget && (
        <div
          className="sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="adopt-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setAdoptTarget(null);
              setRequestSavedMsg('');
              setRequestErrorMsg('');
            }
          }}
        >
          <div className="sheet-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 id="adopt-modal-title">Ask to adopt {adoptTarget.animal.name}</h3>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setAdoptTarget(null);
                  setRequestSavedMsg('');
                  setRequestErrorMsg('');
                }}
              >
                <X size={16} aria-hidden="true" />
                <span>Cancel</span>
              </button>
            </div>

            {adoptTarget.promptHook && (
              <div className="hinge-prompt-block">
                <div className="prompt-question">Prompt note you liked</div>
                <p style={{ fontSize: '0.9375rem' }}>{adoptTarget.promptHook}</p>
              </div>
            )}

            <form className="form-stack" onSubmit={submitAdoptionRequest}>
              <div className="field">
                <label htmlFor="req-name" className="field-label">
                  Your full name
                </label>
                <input
                  id="req-name"
                  className="input"
                  required
                  value={adopterName}
                  onChange={(e) => setAdopterName(e.target.value)}
                  placeholder="Arjun Kulkarni"
                />
              </div>

              <div className="field">
                <label htmlFor="req-email" className="field-label">
                  Email (never shown publicly)
                </label>
                <input
                  id="req-email"
                  type="email"
                  className="input"
                  required
                  value={adopterEmail}
                  onChange={(e) => setAdopterEmail(e.target.value)}
                  placeholder="arjun@example.com"
                />
              </div>

              <div className="field">
                <label htmlFor="req-home" className="field-label">
                  Home &amp; balcony readiness
                </label>
                <select id="req-home" className="select" value={homeType} onChange={(e) => setHomeType(e.target.value)}>
                  <option value="apartment_owned">Owned flat (netted balcony/windows)</option>
                  <option value="apartment_rented">Rented flat (landlord confirmed pet-friendly)</option>
                  <option value="independent">Independent house with gated compound</option>
                </select>
              </div>

              <div className="field">
                <label htmlFor="req-note" className="field-label">
                  Short note for your adoption enquiry
                </label>
                <textarea
                  id="req-note"
                  className="textarea"
                  value={adopterNote}
                  onChange={(e) => setAdopterNote(e.target.value)}
                  placeholder="Share who stays at home during the day and if you have other pets."
                />
              </div>

              <label className="checkbox-row">
                <input type="checkbox" required checked={pledgeOk} onChange={(e) => setPledgeOk(e.target.checked)} />
                <span>
                  I agree to the zero-sale Adoption Pledge: I will provide timely vaccinations, sterilisation, and never abandon or resell {adoptTarget.animal.name}.
                </span>
              </label>

              <label className="checkbox-row">
                <input type="checkbox" required checked={dpdpOk} onChange={(e) => setDpdpOk(e.target.checked)} />
                <span>
                  I understand this is a community noticeboard under India&apos;s DPDP Act 2023 and I will verify health, vaccination, and safety directly.
                </span>
              </label>

              <TurnstileBox siteKey={turnstileSiteKey} onToken={setRequestTurnstile} />

              {requestErrorMsg && (
                <p role="alert" style={{ fontSize: '0.875rem', color: 'var(--color-urgent)', fontWeight: 600 }}>
                  {requestErrorMsg}
                </p>
              )}

              {requestSavedMsg && (
                <p role="status" style={{ fontSize: '0.875rem', color: 'var(--color-save)', fontWeight: 600 }}>
                  {requestSavedMsg}
                </p>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <button type="submit" className="btn btn-primary" disabled={submittingRequest}>
                  {submittingRequest ? 'Saving...' : 'Save profile & prepare request'}
                </button>
                {adoptTarget.animal.whatsappPhone ? (
                  <a
                    className="btn btn-adopt"
                    href={buildWhatsAppLink(
                      adoptTarget.animal.whatsappPhone,
                      adoptTarget.animal,
                      `${typeof window !== 'undefined' ? window.location.origin : ''}/animal/${adoptTarget.animal.slug}`,
                      adoptTarget.promptHook,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open WhatsApp to NGO
                  </a>
                ) : (
                  <a className="btn btn-adopt" href={`/animal/${adoptTarget.animal.slug}`}>
                    View Location &amp; Full Page
                  </a>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CANVAS STORY POSTER MODAL */}
      {posterUrl && (
        <div
          className="sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="poster-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPosterUrl(null);
          }}
        >
          <div className="sheet-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 id="poster-modal-title">{posterAnimalName}&apos;s WhatsApp &amp; IG Story Poster</h3>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPosterUrl(null)}>
                <X size={16} aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>
            <img
              src={posterUrl}
              alt={`Shareable adoption story poster for ${posterAnimalName}`}
              style={{ maxHeight: '55dvh', width: 'auto', marginInline: 'auto', borderRadius: '14px' }}
            />
            <a className="btn btn-primary" href={posterUrl} download={`${posterAnimalName.toLowerCase()}-adopt-story.png`}>
              <Download size={18} aria-hidden="true" />
              <span>Download 9:16 story image</span>
            </a>
          </div>
        </div>
      )}
    </section>
  );
}

function MatchQuizDialog({
  initial,
  onClose,
  onSave,
}: {
  initial: MatchQuizPrefs | null;
  onClose: () => void;
  onSave: (prefs: MatchQuizPrefs) => void;
}) {
  const [homeType, setHomeType] = useState<MatchQuizPrefs['homeType']>(initial?.homeType ?? 'apartment');
  const [experience, setExperience] = useState<MatchQuizPrefs['experience']>(initial?.experience ?? 'first_time');
  const [household, setHousehold] = useState<MatchQuizPrefs['household']>(initial?.household ?? 'quiet');
  const [vibe, setVibe] = useState<MatchQuizPrefs['vibe']>(initial?.vibe ?? 'calm');

  return (
    <div
      className="sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 id="quiz-title">30-second home match quiz</h3>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            <X size={16} aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>
        <p style={{ color: 'var(--color-muted)', fontSize: '0.9375rem' }}>
          Runs privately in your browser to highlight pets suited to your home routine.
        </p>

        <div className="form-stack">
          <div className="field">
            <span className="field-label">Home type</span>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button type="button" className="chip-btn" aria-pressed={homeType === 'apartment'} onClick={() => setHomeType('apartment')}>
                Flat / Apartment
              </button>
              <button type="button" className="chip-btn" aria-pressed={homeType === 'independent'} onClick={() => setHomeType('independent')}>
                Independent house
              </button>
            </div>
          </div>

          <div className="field">
            <span className="field-label">Pet parenting experience</span>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button type="button" className="chip-btn" aria-pressed={experience === 'first_time'} onClick={() => setExperience('first_time')}>
                First-time parent
              </button>
              <button type="button" className="chip-btn" aria-pressed={experience === 'experienced'} onClick={() => setExperience('experienced')}>
                Had dogs/cats before
              </button>
            </div>
          </div>

          <div className="field">
            <span className="field-label">Household</span>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button type="button" className="chip-btn" aria-pressed={household === 'quiet'} onClick={() => setHousehold('quiet')}>
                Adults / Quiet home
              </button>
              <button type="button" className="chip-btn" aria-pressed={household === 'kids'} onClick={() => setHousehold('kids')}>
                Young children
              </button>
              <button type="button" className="chip-btn" aria-pressed={household === 'pets'} onClick={() => setHousehold('pets')}>
                Other pets at home
              </button>
            </div>
          </div>

          <div className="field">
            <span className="field-label">Daily energy</span>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button type="button" className="chip-btn" aria-pressed={vibe === 'calm'} onClick={() => setVibe('calm')}>
                Calm &amp; cosy walks
              </button>
              <button type="button" className="chip-btn" aria-pressed={vibe === 'active'} onClick={() => setVibe('active')}>
                Active runner / parks
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onSave({ homeType, experience, household, vibe })}
        >
          Apply match scores
        </button>
      </div>
    </div>
  );
}
