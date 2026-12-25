import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useListings } from '../hooks/useListings';
import { ProductCard } from '../components/ProductCard';
import { useT } from '../../../shared/i18n';
import { Button } from '../../../shared/components/Button';
import { Layout } from '../../../shared/components/Layout';

const BRANDS = ['Tom Ford', 'Creed', 'Chanel', 'Dior', 'Prada'];

const LIMIT = 12;

const showCollection = () =>
  document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });

export default function HomePage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useListings(page, LIMIT);
  const listings = data?.data;
  const pageInfo = data?.pageInfo;
  const pages = Math.ceil((pageInfo?.total ?? 0) / LIMIT);
  const navigate = useNavigate();
  const t = useT().home;

  const goTo = (next: number) => {
    setPage(next);
    showCollection();
  };

  return (
    <Layout>
      <section className="hero">
        <div className="hero-inner">
          <h1>{t.title}</h1>
          <p className="hero-text">{t.subtitle}</p>
          <Button size="lg" onClick={showCollection}>
            {t.explore}
          </Button>
        </div>
      </section>

      <ul className="house-names">
        {BRANDS.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>

      <section id="collection" className="collection">
        <div className="collection-top">
          <h2>{t.fragrances}</h2>
          {pageInfo && <p>{t.pieces(pageInfo.total)}</p>}
        </div>

        {isLoading && (
          <div className="product-grid">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="pcard-photo shimmer" />
            ))}
          </div>
        )}

        {isError && (
          <div className="error-state">
            <p className="error-text">{t.loadFailed}</p>
          </div>
        )}

        {listings && listings.length > 0 && (
          <div className="product-grid">
            {listings.map((item) => (
              <ProductCard
                key={item.id}
                listing={item}
                onClick={() => navigate(`/product/${item.id}`)}
              />
            ))}
          </div>
        )}

        {listings?.length === 0 && (
          <div className="empty-state">
            <p
              className="font-display text-3xl"
              style={{ color: 'var(--text-muted)' }}
            >
              {t.empty}
            </p>
          </div>
        )}

        {pageInfo && pages > 1 && (
          <nav className="pager" aria-label={t.pages}>
            <button
              onClick={() => goTo(page - 1)}
              disabled={!pageInfo.hasPreviousPage}
            >
              {t.prev}
            </button>
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => goTo(p)}
                aria-current={p === page ? 'page' : undefined}
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => goTo(page + 1)}
              disabled={!pageInfo.hasNextPage}
            >
              {t.next}
            </button>
          </nav>
        )}
      </section>

      <section className="promises">
        {[
          { title: t.genuineTitle, text: t.genuineText },
          { title: t.halfTitle, text: t.halfText },
          { title: t.tryTitle, text: t.tryText },
        ].map((p) => (
          <div key={p.title}>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
          </div>
        ))}
      </section>
    </Layout>
  );
}
