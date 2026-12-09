import React from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../types';
import { formatVnd } from '../utils/format';

interface ProductCardProps {
  product: Product;
  priceMode?: 'week' | '4weeks';
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, priceMode = 'week' }) => {
  const displayPrice = priceMode === '4weeks' ? product.priceFourWeeks : product.pricePerWeek;
  const unitLabel = priceMode === '4weeks' ? '/ 4 tuần' : '/tuần';

  return (
    <Link to={`/product/${product.id}`} className="block h-full no-underline group">
      <article className="w-full h-full bg-surface border border-outline rounded-md overflow-hidden flex flex-col group-hover:border-primary group-hover:shadow-sm transition-all duration-state-change ease-state-change">
        <div className="relative aspect-[4/3] w-full bg-surface-container overflow-hidden">
          <img
            src={product.images[0]}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-state-change"
          />
        </div>
        <div className="p-space-3 flex flex-col gap-space-2 flex-1">
          <h3 className="font-title text-card-title text-on-surface line-clamp-2">
            {product.title} • {product.courseCode}
          </h3>
          <div className="flex items-baseline gap-space-1">
            <span className="font-price text-price text-primary tabular-nums">
              {formatVnd(displayPrice)}
            </span>
            <span className="font-caption text-caption text-on-surface-variant">{unitLabel}</span>
          </div>
          <div className="inline-flex items-center gap-space-1 text-on-surface-variant">
            <span className="material-symbols-outlined text-[15px] text-primary" aria-hidden="true">
              location_on
            </span>
            <span className="font-caption text-caption truncate">{product.pickupPointDetail}</span>
          </div>
          <div className="flex flex-wrap items-center gap-space-1.5 pt-space-2 mt-auto border-t border-outline">
            <span className="inline-flex items-center gap-space-1 px-space-2 py-space-1 rounded-full bg-success-container text-on-success-container">
              <span className="material-symbols-outlined text-[13px] text-success icon-filled" aria-hidden="true">
                verified
              </span>
              <span className="font-caption text-caption">{product.owner.verified ? 'Chủ đồ đã xác thực' : 'Thành viên'}</span>
            </span>
            {product.hasInsurance5k && (
              <span className="inline-flex items-center gap-space-1 px-space-2 py-space-1 rounded-full bg-warning-container text-on-warning-container">
                <span className="material-symbols-outlined text-[13px] text-warning icon-filled" aria-hidden="true">
                  shield
                </span>
                <span className="font-caption text-caption">Gói bảo vệ 5k</span>
              </span>
            )}
          </div>
        </div>
      </article>
    </Link>
  );
};
