import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Heart,
  MapPin,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { cities, seedAnimals, type AnimalRecord } from '../data/animals';
import { buildWhatsAppLink, loadAdoptedRecords } from '../utils/clientTools';

interface EcomCatalogProps {
  initialAnimals?: AnimalRecord[];
}

type AgeBucket = 'all' | 'newborn' | 'young_pup' | 'junior' | 'adult';
type SortKey = 'newest' | 'youngest' | 'foster_first';

export default function EcomCatalog({ initialAnimals = seedAnimals }: EcomCatalogProps) {
  const [animals, setAnimals] = useState<AnimalRecord[]>(initialAnimals);
  const [search, setSearch] = useState('');
  const [species, setSpecies] = useState<'all' | 'dog' | 'cat'>('all');
  const [ageBucket, setAgeBucket] = useState<AgeBucket>('all');
  const [citySlug, setCitySlug] = useState<string>('all');
  const [onlyRoadBorn, setOnlyRoadBorn] = useState(false);
  const [onlyVaccinated, setOnlyVaccinated] = useState(false);
  const [onlySterilised, setOnlySterilised] = useState(false);
  const [onlyFosterTrial, setOnlyFosterTrial] = useState(false);
  const [includeSos, setIncludeSos] = useState(true);
  const [sortBy, setSortBy] = useState<SortKey>('newest');

  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [quickView, setQuickView] = useState<AnimalRecord | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('apnadost_saved') || '[]');
      if (Array.isArray(saved)) setSavedIds(saved);
      const adoptedIds = new Set(loadAdoptedRecords().map((r) => r.animalId));
      const localPosts = JSON.parse(localStorage.getItem('apnadost_custom_animals') || '[]');
      const approvedLocal = Array.isArray(localPosts)
        ? localPosts.filter((a: AnimalRecord) => a.status === 'approved')
        : [];
      const merged = [...approvedLocal, ...initialAnimals].map((a) =>
        adoptedIds.has(a.id) ? { ...a, status: 'adopted' as const } : a,
      );
      setAnimals(merged);
    } catch {
      // Ignore storage errors
    }
  }, [initialAnimals]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (quickView) setQuickView(null);
        else if (mobileFiltersOpen) setMobileFiltersOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quickView, mobileFiltersOpen]);

  function toggleSave(id: string) {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem('apnadost_saved', JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }

  function resetAllFilters() {
    setSearch('');
    setSpecies('all');
    setAgeBucket('all');
    setCitySlug('all');
    setOnlyRoadBorn(false);
    setOnlyVaccinated(false);
    setOnlySterilised(false);
    setOnlyFosterTrial(false);
    setIncludeSos(true);
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = animals.filter((a) => {
      if (a.status === 'adopted' || a.status === 'pending') return false;
      if (!includeSos && a.listingType === 'needs_rescue') return false;
      if (a.listingType === 'community') return false;
      if (species !== 'all' && a.species !== species) return false;
      if (citySlug !== 'all' && a.citySlug !== citySlug) return false;
      if (onlyRoadBorn && !a.roadBorn) return false;
      if (onlyVaccinated && !a.vaccinated) return false;
      if (onlySterilised && !a.sterilised) return false;
      if (onlyFosterTrial && !a.fosterTrialOk) return false;

      if (ageBucket === 'newborn' && a.ageMonths > 3) return false;
      if (ageBucket === 'young_pup' && (a.ageMonths < 4 || a.ageMonths > 9)) return false;
      if (ageBucket === 'junior' && (a.ageMonths < 10 || a.ageMonths > 24)) return false;
      if (ageBucket === 'adult' && a.ageMonths < 25) return false;

      if (q) {
        const hay = `${a.name} ${a.area} ${a.city} ${a.coat} ${a.ngoName} ${a.story}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'youngest') {
      return [...list].sort((a, b) => a.ageMonths - b.ageMonths);
    }
    if (sortBy === 'foster_first') {
      return [...list].sort((a, b) => Number(b.fosterTrialOk) - Number(a.fosterTrialOk));
    }
    return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [
    animals,
    search,
    species,
    ageBucket,
    citySlug,
    onlyRoadBorn,
    onlyVaccinated,
    onlySterilised,
    onlyFosterTrial,
    includeSos,
    sortBy,
  ]);

  const filterSidebarContent = (
    <div className="ecom-filter-stack">
      <div className="ecom-filter-group">
        <span className="field-label">Animal type</span>
        <div className="ecom-chip-col">
          <button type="button" className="chip-btn" aria-pressed={species === 'all'} onClick={() => setSpecies('all')}>
            All dogs &amp; cats
          </button>
          <button type="button" className="chip-btn" aria-pressed={species === 'dog'} onClick={() => setSpecies('dog')}>
            Dogs (Indies)
          </button>
          <button type="button" className="chip-btn" aria-pressed={species === 'cat'} onClick={() => setSpecies('cat')}>
            Cats &amp; kittens
          </button>
        </div>
      </div>

      <div className="ecom-filter-group">
        <span className="field-label">Age &amp; roadside litters</span>
        <div className="ecom-chip-col">
          <button type="button" className="chip-btn" aria-pressed={ageBucket === 'all'} onClick={() => setAgeBucket('all')}>
            Any age
          </button>
          <button type="button" className="chip-btn" aria-pressed={ageBucket === 'newborn'} onClick={() => setAgeBucket('newborn')}>
            Newborn / Road-born (0 to 3m)
          </button>
          <button type="button" className="chip-btn" aria-pressed={ageBucket === 'young_pup'} onClick={() => setAgeBucket('young_pup')}>
            Puppy / Kitten (4 to 9m)
          </button>
          <button type="button" className="chip-btn" aria-pressed={ageBucket === 'junior'} onClick={() => setAgeBucket('junior')}>
            Young (10m to 2 yrs)
          </button>
          <button type="button" className="chip-btn" aria-pressed={ageBucket === 'adult'} onClick={() => setAgeBucket('adult')}>
            Calm Adult &amp; Senior (2+ yrs)
          </button>
        </div>
      </div>

      <div className="ecom-filter-group">
        <label htmlFor="ecom-city" className="field-label">
          City
        </label>
        <select id="ecom-city" className="select" value={citySlug} onChange={(e) => setCitySlug(e.target.value)}>
          <option value="all">All Indian cities</option>
          {cities.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="ecom-filter-group">
        <span className="field-label">Care &amp; readiness</span>
        <label className="checkbox-row">
          <input type="checkbox" checked={onlyRoadBorn} onChange={(e) => setOnlyRoadBorn(e.target.checked)} />
          <span>Road-born / roadside litter</span>
        </label>
        <label className="checkbox-row">
          <input type="checkbox" checked={onlyVaccinated} onChange={(e) => setOnlyVaccinated(e.target.checked)} />
          <span>Vaccinated</span>
        </label>
        <label className="checkbox-row">
          <input type="checkbox" checked={onlySterilised} onChange={(e) => setOnlySterilised(e.target.checked)} />
          <span>Sterilised (ABC)</span>
        </label>
        <label className="checkbox-row">
          <input type="checkbox" checked={onlyFosterTrial} onChange={(e) => setOnlyFosterTrial(e.target.checked)} />
          <span>7-day foster trial available</span>
        </label>
        <label className="checkbox-row">
          <input type="checkbox" checked={includeSos} onChange={(e) => setIncludeSos(e.target.checked)} />
          <span>Include urgent foster (SOS)</span>
        </label>
      </div>

      <button type="button" className="btn btn-secondary btn-sm" onClick={resetAllFilters}>
        Clear all filters
      </button>
    </div>
  );

  return (
    <div className="ecom-shell">
      {/* Storefront Search + Sort + Shortlist Bar */}
      <div className="ecom-topbar">
        <div className="ecom-search-wrap">
          <Search size={18} aria-hidden="true" className="ecom-search-icon" />
          <label htmlFor="ecom-search" className="sr-only">
            Search by name, area, city, or poster
          </label>
          <input
            id="ecom-search"
            type="search"
            className="input ecom-search-input"
            placeholder="Search area, name, road-born pup, NGO..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="ecom-topbar-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm ecom-mobile-filter-btn"
            onClick={() => setMobileFiltersOpen(true)}
          >
            <SlidersHorizontal size={16} aria-hidden="true" />
            <span>Filters</span>
          </button>

          <label htmlFor="ecom-sort" className="sr-only">
            Sort results
          </label>
          <select id="ecom-sort" className="city-select" value={sortBy} onChange={(e) => setSortBy(e.target.value as SortKey)}>
            <option value="newest">Sort: Newest</option>
            <option value="youngest">Sort: Youngest first</option>
            <option value="foster_first">Sort: Foster trial first</option>
          </select>

          <a href={`/shortlist?ids=${encodeURIComponent(savedIds.join(','))}`} className="btn btn-secondary btn-sm">
            <Heart size={16} aria-hidden="true" />
            <span className="tabular">Shortlist ({savedIds.length})</span>
          </a>
        </div>
      </div>

      {/* Quick E-Com Shortcut Chips */}
      <div className="filter-strip" style={{ marginBottom: 'var(--space-md)' }}>
        <button
          type="button"
          className="chip-btn"
          aria-pressed={onlyRoadBorn}
          onClick={() => setOnlyRoadBorn((v) => !v)}
        >
          Road-born litters
        </button>
        <button
          type="button"
          className="chip-btn"
          aria-pressed={ageBucket === 'newborn'}
          onClick={() => setAgeBucket((prev) => (prev === 'newborn' ? 'all' : 'newborn'))}
        >
          Newborn (0 to 3m)
        </button>
        <button
          type="button"
          className="chip-btn"
          aria-pressed={species === 'dog'}
          onClick={() => setSpecies((prev) => (prev === 'dog' ? 'all' : 'dog'))}
        >
          Indie dogs
        </button>
        <button
          type="button"
          className="chip-btn"
          aria-pressed={species === 'cat'}
          onClick={() => setSpecies((prev) => (prev === 'cat' ? 'all' : 'cat'))}
        >
          Street cats
        </button>
        <button
          type="button"
          className="chip-btn"
          aria-pressed={onlyFosterTrial}
          onClick={() => setOnlyFosterTrial((v) => !v)}
        >
          7-day trial
        </button>
      </div>

      <div className="ecom-layout">
        <aside className="ecom-sidebar" aria-label="Catalog filters">
          {filterSidebarContent}
        </aside>

        <div className="ecom-results-col">
          <div className="ecom-results-meta">
            <span className="tabular" style={{ fontWeight: 600 }}>
              Showing {filtered.length} {filtered.length === 1 ? 'buddy' : 'buddies'}
            </span>
            <a href="/#discover" className="btn btn-ghost btn-sm">
              Switch to Swipe View
            </a>
          </div>

          {filtered.length === 0 ? (
            <div className="panel-block">
              <h3>No animals match these filters</h3>
              <p style={{ color: 'var(--color-muted)' }}>
                Try clearing a filter or broadening to all cities to see more road-born litters and fostered Indies.
              </p>
              <button type="button" className="btn btn-primary btn-sm" onClick={resetAllFilters}>
                Reset filters
              </button>
            </div>
          ) : (
            <div className="ecom-grid">
              {filtered.map((animal, idx) => {
                const isSaved = savedIds.includes(animal.id);
                return (
                  <article key={animal.id} className="ecom-card">
                    <div className="ecom-card-media">
                      <a href={`/animal/${animal.slug}`}>
                        <img
                          src={animal.image}
                          alt={animal.imageAlt}
                          width={480}
                          height={600}
                          loading={idx < 3 ? undefined : 'lazy'}
                          fetchPriority={idx === 0 ? 'high' : undefined}
                        />
                      </a>
                      <div className="ecom-card-badges">
                        {animal.roadBorn ? (
                          <span className="badge-pill badge-match">
                            {animal.litterCount ? `Road-born (${animal.litterCount} in litter)` : 'Road-born'}
                          </span>
                        ) : animal.listingType === 'needs_rescue' ? (
                          <span className="badge-pill badge-urgent">Urgent foster</span>
                        ) : (
                          <span className="badge-pill badge-verified">
                            <ShieldCheck size={13} aria-hidden="true" />
                            <span>Community</span>
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        className="ecom-save-icon"
                        aria-label={isSaved ? `Remove ${animal.name} from shortlist` : `Save ${animal.name} to shortlist`}
                        aria-pressed={isSaved}
                        onClick={() => toggleSave(animal.id)}
                      >
                        <Heart size={18} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
                      </button>
                    </div>

                    <div className="ecom-card-body">
                      <div>
                        <div className="ecom-card-title-row">
                          <h3>
                            <a href={`/animal/${animal.slug}`} style={{ textDecoration: 'none' }}>
                              {animal.name}
                            </a>
                          </h3>
                          <span className="ecom-age-tag">{animal.ageLabel}</span>
                        </div>
                        <div className="ecom-loc-row">
                          <MapPin size={14} aria-hidden="true" />
                          <span>
                            {animal.area}, {animal.city}
                          </span>
                        </div>
                      </div>

                      <div className="ecom-health-pills">
                        {animal.vaccinated && <span className="ecom-mini-tag">Vaccinated</span>}
                        {animal.sterilised && <span className="ecom-mini-tag">Sterilised</span>}
                        {animal.fosterTrialOk && <span className="ecom-mini-tag">7-day trial</span>}
                      </div>

                      <div className="ecom-card-footer">
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setQuickView(animal)}>
                          <Eye size={15} aria-hidden="true" />
                          <span>Quick view</span>
                        </button>
                        <a href={`/animal/${animal.slug}`} className="btn btn-primary btn-sm">
                          Adopt (₹0)
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* MOBILE FILTER DRAWER */}
      {mobileFiltersOpen && (
        <div
          className="sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ecom-mobile-filter-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileFiltersOpen(false);
          }}
        >
          <div className="sheet-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 id="ecom-mobile-filter-title">Filter buddies</h3>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setMobileFiltersOpen(false)}>
                <X size={16} aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>
            {filterSidebarContent}
            <button type="button" className="btn btn-primary" onClick={() => setMobileFiltersOpen(false)}>
              Show {filtered.length} buddies
            </button>
          </div>
        </div>
      )}

      {/* QUICK VIEW MODAL */}
      {quickView && (
        <div
          className="sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-view-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setQuickView(null);
          }}
        >
          <div className="sheet-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 id="quick-view-title">
                {quickView.name} ({quickView.ageLabel})
              </h3>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setQuickView(null)}>
                <X size={16} aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>

            <img
              src={quickView.image}
              alt={quickView.imageAlt}
              width={480}
              height={600}
              style={{ width: '100%', maxHeight: '320px', objectFit: 'cover', borderRadius: '16px' }}
            />

            <p style={{ fontSize: '0.9375rem', color: 'var(--color-muted)' }}>
              {quickView.area}, {quickView.city} ({quickView.ngoName})
            </p>
            <p>{quickView.story}</p>

            {quickView.prompts[0] && (
              <div className="hinge-prompt-block">
                <div className="prompt-question">{quickView.prompts[0].question}</div>
                <p className="prompt-answer">{quickView.prompts[0].answer}</p>
              </div>
            )}

            <div className="vitals-grid">
              <div className="vital-item" data-ok={quickView.vaccinated}>
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>{quickView.vaccinated ? 'Vaccinated' : 'Needs first shot'}</span>
              </div>
              <div className="vital-item" data-ok={quickView.sterilised}>
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>{quickView.sterilised ? 'Sterilised (ABC)' : 'Too young / pending'}</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <a href={`/animal/${quickView.slug}`} className="btn btn-primary">
                Full profile &amp; adopt
              </a>
              {quickView.whatsappPhone ? (
                <a
                  href={buildWhatsAppLink(
                    quickView.whatsappPhone,
                    quickView,
                    `${typeof window !== 'undefined' ? window.location.origin : ''}/animal/${quickView.slug}`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-adopt"
                >
                  WhatsApp NGO
                </a>
              ) : (
                <a href="/terms" className="btn btn-adopt">
                  Safety &amp; terms
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
