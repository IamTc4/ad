import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { blogArticles, type BlogCategory } from '../data/blog';

const CATEGORIES: ('All' | BlogCategory)[] = [
  'All',
  'City Adoption',
  'Rescue & First Aid',
  'Flat & Training',
  'Laws & ABC',
  'Cats & Volunteering',
];

export default function BlogBrowser() {
  const [category, setCategory] = useState<'All' | BlogCategory>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return blogArticles.filter((post) => {
      if (category !== 'All' && post.category !== category) return false;
      if (q) {
        const hay = `${post.title} ${post.targetKeyword} ${post.directAnswer} ${post.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [category, query]);

  return (
    <div style={{ display: 'grid', gap: 'var(--space-lg)' }}>
      <div className="ecom-topbar">
        <div className="ecom-search-wrap">
          <Search size={18} aria-hidden="true" className="ecom-search-icon" />
          <label htmlFor="blog-search" className="sr-only">
            Search 50 adoption guides and blog articles
          </label>
          <input
            id="blog-search"
            type="search"
            className="input ecom-search-input"
            placeholder="Search city, puppy care, RWA rules, cat litter..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <span className="tabular" style={{ fontWeight: 600, color: 'var(--color-muted)' }}>
          Showing {filtered.length} of {blogArticles.length} articles
        </span>
      </div>

      <div className="filter-strip" role="group" aria-label="Blog categories">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className="chip-btn"
            aria-pressed={category === cat}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="blog-grid">
        {filtered.map((post) => (
          <article key={post.slug} className="panel-block">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
              <span className="badge-pill badge-match">{post.category}</span>
              <span style={{ fontSize: '0.875rem', color: 'var(--color-muted)' }}>{post.readingMinutes} min read</span>
            </div>
            <h3>
              <a href={`/blog/${post.slug}`} style={{ textDecoration: 'none' }}>
                {post.title}
              </a>
            </h3>
            <p style={{ color: 'var(--color-muted)', fontSize: '0.9375rem' }}>
              {post.directAnswer.slice(0, 140)}…
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.8125rem', color: 'var(--color-muted)' }}>Updated {post.updatedDate}</span>
              <a href={`/blog/${post.slug}`} className="btn btn-secondary btn-sm">
                Read article
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
