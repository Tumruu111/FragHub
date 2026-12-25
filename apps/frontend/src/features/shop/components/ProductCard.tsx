import type { FC } from 'react';
import { Link } from 'react-router-dom';
import { notesText, type Listing } from '../../../types/listing';
import { useT } from '../../../shared/i18n';
import { useCart } from '../hooks/useCart';

type ProductCardProps = {
  listing: Listing;
  onClick: () => void;
};

export const ProductCard: FC<ProductCardProps> = ({ listing, onClick }) => {
  const { id, title, picture, vibe, bottleMl, bottlePrice } = listing;
  const { addItem, roomLeft } = useCart();
  const t = useT().product;

  return (
    <div className="pcard" onClick={onClick}>
      <div className="pcard-photo">
        <img src={picture} alt="" loading="lazy" />
        {roomLeft > 0 && (
          <button
            className="pcard-add"
            onClick={(e) => {
              e.stopPropagation();
              addItem(listing);
            }}
          >
            {t.preorder}
          </button>
        )}
      </div>

      <h3>
        <Link to={`/product/${id}`} onClick={(e) => e.stopPropagation()}>
          {title}
        </Link>
      </h3>
      <p className="pcard-detail">
        {vibe?.length ? notesText(vibe.slice(0, 3)) : `${bottleMl}ml`}
      </p>
      <p className="pcard-price">
        <strong>{(bottlePrice ?? 0).toLocaleString()}₮</strong>
        <span>{t.halfNow}</span>
      </p>
    </div>
  );
};
