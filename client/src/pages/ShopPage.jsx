import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import SeoHead from '../components/SeoHead';

export default function ShopPage() {
  const { categories, products, loading } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || 'all';
  const initialSearch = searchParams.get('search') || '';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [search, setSearch] = useState(initialSearch);
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'all');
    setSearch(searchParams.get('search') || '');
  }, [searchParams]);

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    const next = new URLSearchParams(searchParams);
    if (catId === 'all') next.delete('category');
    else next.set('category', catId);
    setSearchParams(next);
  };

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory && selectedCategory !== 'all') {
      list = list.filter((p) => p.categoryId === selectedCategory);
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          (p.shortDescription || '').toLowerCase().includes(q) ||
          (p.ingredients || []).some((ing) => ing.toLowerCase().includes(q))
      );
    }

    switch (sortBy) {
      case 'price_asc':
        list.sort((a, b) => a.priceInr - b.priceInr);
        break;
      case 'price_desc':
        list.sort((a, b) => b.priceInr - a.priceInr);
        break;
      case 'rating':
        list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      default:
        list.sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    return list;
  }, [products, selectedCategory, search, sortBy]);

  const activeCategoryObj = categories.find((c) => c.id === selectedCategory);

  return (
    <div className="bg-obsidian-marble min-h-screen py-10 sm:py-14">
      <SeoHead
        title={`${activeCategoryObj ? activeCategoryObj.name : 'All Botanical Rituals'} | Elixir Arca™`}
        description={
          activeCategoryObj?.description ||
          'Browse Elixir Arca™ cold-processed botanical soaps, Miracle Oil facial serum, crimson rose balm, and sacred gift coffrets.'
        }
        image={activeCategoryObj?.image || '/images/soap-sandalwood.jpg'}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.22em] text-[#d4af37]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>The Botanical Catalog</span>
          </div>
          <h1 className="font-serif-luxury text-4xl sm:text-5xl font-semibold text-[#f5f0e6] mt-2">
            {activeCategoryObj ? activeCategoryObj.name : 'All Elixir Arca Rituals'}
          </h1>
          <p className="text-sm text-[#a8a29e] mt-2">
            {activeCategoryObj
              ? activeCategoryObj.description
              : 'Browse our complete collection of cold-processed soaps, facial alchemy serums, and natural botanical balms.'}
          </p>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-8">
          <button
            onClick={() => handleCategoryChange('all')}
            className={`px-4 py-2 rounded-full text-xs font-medium transition ${
              selectedCategory === 'all'
                ? 'gold-btn'
                : 'bg-[#141418] border border-[#d4af37]/25 text-[#e7e2d8] hover:border-[#d4af37]/60'
            }`}
          >
            All Categories ({products.length})
          </button>
          {categories.map((cat) => {
            const count = products.filter((p) => p.categoryId === cat.id).length;
            return (
              <button
                key={cat.id}
                onClick={() => handleCategoryChange(cat.id)}
                className={`px-4 py-2 rounded-full text-xs font-medium transition ${
                  selectedCategory === cat.id
                    ? 'gold-btn'
                    : 'bg-[#141418] border border-[#d4af37]/25 text-[#e7e2d8] hover:border-[#d4af37]/60'
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>

        {/* Search & Sort Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-8 p-4 rounded-2xl bg-[#121216] border border-white/10">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#d4af37] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by name, botanical ingredient (e.g. Saffron, Sandalwood, Bakuchiol)..."
              className="w-full rounded-xl bg-[#18181e] border border-white/10 pl-10 pr-4 py-2.5 text-sm text-[#f5f0e6] placeholder:text-[#a8a29e] focus:outline-none focus:border-[#d4af37]"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="w-4 h-4 text-[#d4af37] shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full sm:w-48 rounded-xl bg-[#18181e] border border-white/10 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
            >
              <option value="featured">Featured Rituals</option>
              <option value="rating">Highest Rated</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-96 rounded-2xl bg-[#141418] animate-pulse" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20 rounded-2xl bg-[#121216] border border-white/10">
            <p className="font-serif-luxury text-2xl text-[#f5f0e6]">No matching rituals found</p>
            <p className="text-sm text-[#a8a29e] mt-1">
              Try clearing your search filter or exploring another category.
            </p>
            <button
              onClick={() => {
                setSearch('');
                handleCategoryChange('all');
              }}
              className="mt-5 px-6 py-2.5 rounded-full gold-btn text-xs"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
