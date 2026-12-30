"use client";

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { eshebaApi } from '@/lib/api';
import {
  FiShoppingCart,
  FiSearch,
  FiMapPin,
  FiClock,
  FiCheckCircle,
  FiArrowLeft,
  FiPlusCircle,
  FiTag,
  FiX,
  FiHeart,
  FiFilter,
  FiArrowRight,
} from 'react-icons/fi';

const SAVED_ADS_KEY = 'sohojogi_buysell_saved_v1';

function BuySellContent() {
  const [products, setProducts] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [conditionFilter, setConditionFilter] = useState('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [search, setSearch] = useState('');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  // Post Ad Modal State
  const [showPostModal, setShowPostModal] = useState(false);
  const [postTitle, setPostTitle] = useState('');
  const [postCategory, setPostCategory] = useState('mobiles');
  const [postPrice, setPostPrice] = useState('');
  const [postOriginalPrice, setPostOriginalPrice] = useState('');
  const [postCondition, setPostCondition] = useState('Used - Fresh Condition');
  const [postLocation, setPostLocation] = useState('');
  const [postDescription, setPostDescription] = useState('');
  const [postSellerName, setPostSellerName] = useState('');
  const [postPhone, setPostPhone] = useState('');
  const [postImageUrl, setPostImageUrl] = useState('');
  const [postSubmitting, setPostSubmitting] = useState(false);
  const [postSuccess, setPostSuccess] = useState('');

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVED_ADS_KEY) || '[]');
      if (Array.isArray(saved)) setSavedIds(saved);
    } catch {
      // ignore
    }
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await eshebaApi.getBuySellProducts({});
      setProducts(res.data || []);
    } catch (err) {
      console.error('Failed to load buy-sell products:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleSave = (id: number) => {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      localStorage.setItem(SAVED_ADS_KEY, JSON.stringify(next));
      return next;
    });
  };

  const filteredProducts = useMemo(() => {
    const list = products.filter((p) => {
      if (showSavedOnly && !savedIds.includes(p.id)) return false;
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (conditionFilter === 'new' && !String(p.condition || '').toLowerCase().includes('new') && !String(p.condition || '').includes('\u09a8\u09a4\u09c1\u09a8')) return false;
      if (conditionFilter === 'used' && (String(p.condition || '').toLowerCase().includes('new') || String(p.condition || '').includes('\u09a8\u09a4\u09c1\u09a8'))) return false;

      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (
          !String(p.title || '').toLowerCase().includes(q) &&
          !String(p.description || '').toLowerCase().includes(q) &&
          !String(p.location || '').toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      const price = Number(p.price) || 0;
      if (minPrice && price < Number(minPrice)) return false;
      if (maxPrice && price > Number(maxPrice)) return false;
      return true;
    });

    if (sortBy === 'price_asc') return [...list].sort((a, b) => Number(a.price) - Number(b.price));
    if (sortBy === 'price_desc') return [...list].sort((a, b) => Number(b.price) - Number(a.price));
    return list;
  }, [products, showSavedOnly, savedIds, selectedCategory, conditionFilter, search, minPrice, maxPrice, sortBy]);

  const clearFilters = () => {
    setSelectedCategory('all');
    setConditionFilter('all');
    setMinPrice('');
    setMaxPrice('');
    setSearch('');
    setShowSavedOnly(false);
  };

  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setPostSubmitting(true);
      const res = await eshebaApi.postBuySellAd({
        title: postTitle,
        category: postCategory,
        price: postPrice,
        original_price: postOriginalPrice || undefined,
        condition: postCondition,
        location: postLocation,
        description: postDescription,
        seller_name: postSellerName,
        phone: postPhone,
        image_url: postImageUrl || undefined,
      });
      setPostSuccess(res.message || 'Ad published successfully!');
      loadData();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setPostSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 pb-16">
      {/* Hero Header */}
      <div
        className="w-full text-white py-10 px-4 shadow-sm"
        style={{ background: 'linear-gradient(135deg, #065f46 0%, #059669 100%)' }}
      >
        <div className="max-w-7xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-emerald-200 hover:text-white mb-3 transition font-medium"
          >
            <FiArrowLeft /> Back to Home
          </Link>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 border border-white/20 mb-2.5 backdrop-blur-xs">
                <FiShoppingCart className="text-amber-300" />
                <span>eSheba Verified Buy & Sell Marketplace</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-1">
                Safe Buy & Sell Marketplace
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100 max-w-2xl mb-0">
                Buy or sell mobiles, laptops, bikes, electronics & furniture with completely free ads.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setPostSuccess('');
                setShowPostModal(true);
              }}
              className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-5 py-3 text-xs sm:text-sm font-extrabold shadow-md transition cursor-pointer"
            >
              <FiPlusCircle className="text-base" />
              <span>Post Free Ad</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main 2-Column Marketplace */}
      <div className="max-w-7xl mx-auto px-4 pt-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs mb-6 flex flex-col md:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <FiSearch className="absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search product, brand or area (e.g. iPhone, Laptop, Bike, Dhaka)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2 text-xs sm:text-sm outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <button
              type="button"
              onClick={() => setShowSavedOnly(!showSavedOnly)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition ${
                showSavedOnly
                  ? 'border-rose-300 bg-rose-50 text-rose-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <FiHeart className={showSavedOnly ? 'fill-rose-600 text-rose-600' : ''} />
              <span>Saved ({savedIds.length})</span>
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 outline-none"
            >
              <option value="newest">Newest Ads</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* LEFT FILTER SIDEBAR */}
          <aside className="w-full lg:w-72 shrink-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-extrabold text-slate-900 mb-0 flex items-center gap-1.5">
                <FiFilter className="text-emerald-700" />
                <span>Filters</span>
              </h3>
              <button type="button" onClick={clearFilters} className="text-xs font-bold text-rose-600 hover:underline cursor-pointer">
                Reset
              </button>
            </div>

            {/* Categories */}
            <div>
              <h4 className="text-xs font-black text-slate-700 mb-2">Category</h4>
              <div className="space-y-1.5 text-xs">
                {[
                  { id: 'all', label: 'All Products' },
                  { id: 'mobiles', label: 'Mobiles & Gadgets' },
                  { id: 'computers', label: 'Laptops & Computers' },
                  { id: 'electronics', label: 'Electronics & Appliances' },
                  { id: 'vehicles', label: 'Bikes & Vehicles' },
                  { id: 'furniture', label: 'Home & Furniture' },
                ].map((c) => (
                  <label key={c.id} className="flex items-center gap-2 cursor-pointer py-0.5">
                    <input
                      type="radio"
                      name="bs_cat"
                      checked={selectedCategory === c.id}
                      onChange={() => setSelectedCategory(c.id)}
                      className="accent-emerald-700"
                    />
                    <span className={selectedCategory === c.id ? 'font-bold text-emerald-800' : 'text-slate-600'}>
                      {c.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Condition */}
            <div className="border-t border-slate-100 pt-4">
              <h4 className="text-xs font-black text-slate-700 mb-2">Condition</h4>
              <div className="flex gap-1.5">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'new', label: 'New' },
                  { id: 'used', label: 'Used' },
                ].map((cond) => (
                  <button
                    key={cond.id}
                    type="button"
                    onClick={() => setConditionFilter(cond.id)}
                    className={`rounded-lg px-3 py-1 text-xs font-bold border cursor-pointer ${
                      conditionFilter === cond.id
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {cond.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="border-t border-slate-100 pt-4">
              <h4 className="text-xs font-black text-slate-700 mb-2">Price Range (৳)</h4>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none"
                />
              </div>
            </div>
          </aside>

          {/* RIGHT PRODUCT GRID */}
          <div className="flex-1 w-full">
            <div className="mb-3 text-xs font-semibold text-slate-600">
              Found <strong className="text-slate-900">{filteredProducts.length}</strong> products
            </div>

            {loading ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-xs text-slate-500">
                Loading products...
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
                <FiTag className="mx-auto text-4xl text-slate-300 mb-2" />
                <p className="text-sm font-bold text-slate-700 mb-1">No products found</p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-xl bg-emerald-700 text-white px-4 py-2 text-xs font-bold cursor-pointer mt-2"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredProducts.map((prod) => {
                  const isSaved = savedIds.includes(prod.id);
                  return (
                    <div
                      key={prod.id}
                      className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs hover:shadow-md hover:border-emerald-300 transition flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative h-44 bg-slate-100 overflow-hidden">
                          <Link href={`/esheba/buy-sell/${prod.id}`}>
                            <img
                              src={prod.image || 'https://images.unsplash.com/photo-1591337676887-a217a6970a8a?w=600&q=80'}
                              alt={prod.title}
                              className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                            />
                          </Link>
                          <span className="absolute top-3 left-3 rounded-full bg-emerald-800/90 text-white px-2.5 py-0.5 text-[10px] font-bold">
                            {prod.category_label || 'Product'}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleSave(prod.id)}
                            className="absolute top-3 right-3 h-8 w-8 rounded-full bg-white/90 flex items-center justify-center shadow-sm cursor-pointer"
                          >
                            <FiHeart className={isSaved ? 'fill-rose-600 text-rose-600' : 'text-slate-600'} />
                          </button>
                        </div>

                        <div className="p-4">
                          <Link
                            href={`/esheba/buy-sell/${prod.id}`}
                            className="text-sm font-extrabold text-slate-900 hover:text-emerald-700 line-clamp-1 mb-1 block"
                          >
                            {prod.title}
                          </Link>
                          <p className="text-[11px] text-slate-500 flex items-center gap-1 mb-2">
                            <FiMapPin className="text-rose-500 shrink-0" />
                            <span className="truncate">{prod.location}</span>
                          </p>
                          <div className="flex items-baseline gap-2">
                            <span className="text-lg font-black text-emerald-800">
                              ৳{Number(prod.price).toLocaleString()}
                            </span>
                            {prod.original_price && (
                              <span className="text-xs text-slate-400 line-through">
                                ৳{Number(prod.original_price).toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="px-4 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-[11px] text-slate-500 flex items-center gap-1">
                          <FiClock className="w-3 h-3" /> {prod.posted_at_text || 'Just now'}
                        </span>
                        <Link
                          href={`/esheba/buy-sell/${prod.id}`}
                          className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-1.5 text-xs font-bold flex items-center gap-1 transition"
                        >
                          <span>Details</span>
                          <FiArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Post Ad Modal */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6 max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-4">
              <h3 className="text-base font-black text-slate-900 mb-0">Post Free Sell Ad</h3>
              <button
                type="button"
                onClick={() => setShowPostModal(false)}
                className="h-8 w-8 rounded-full bg-slate-200/70 flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <FiX />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto flex-1">
              {postSuccess ? (
                <div className="py-8 text-center space-y-3">
                  <FiCheckCircle className="mx-auto text-5xl text-emerald-600" />
                  <h4 className="text-lg font-extrabold text-slate-900">{postSuccess}</h4>
                  <button
                    type="button"
                    onClick={() => setShowPostModal(false)}
                    className="rounded-xl bg-emerald-700 text-white px-6 py-2 text-xs font-bold cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form onSubmit={handlePostSubmit} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Product Name / Title *</label>
                    <input type="text" required value={postTitle} onChange={(e) => setPostTitle(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Category</label>
                      <select value={postCategory} onChange={(e) => setPostCategory(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2">
                        <option value="mobiles">Mobiles & Gadgets</option>
                        <option value="computers">Laptops & Computers</option>
                        <option value="electronics">Electronics & Appliances</option>
                        <option value="vehicles">Bikes & Vehicles</option>
                        <option value="furniture">Home & Furniture</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Condition</label>
                      <select value={postCondition} onChange={(e) => setPostCondition(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2">
                        <option value="Used - Fresh Condition">Used - Fresh Condition</option>
                        <option value="Brand New">Brand New</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Selling Price (৳) *</label>
                      <input type="number" required value={postPrice} onChange={(e) => setPostPrice(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Original Price (Optional)</label>
                      <input type="number" value={postOriginalPrice} onChange={(e) => setPostOriginalPrice(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Location *</label>
                      <input type="text" required value={postLocation} onChange={(e) => setPostLocation(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Mobile Number *</label>
                      <input type="tel" required value={postPhone} onChange={(e) => setPostPhone(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Description</label>
                    <textarea rows={3} value={postDescription} onChange={(e) => setPostDescription(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setShowPostModal(false)} className="rounded-xl border border-slate-300 px-4 py-2 font-bold text-slate-700 cursor-pointer">Cancel</button>
                    <button type="submit" disabled={postSubmitting} className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-6 py-2 font-bold cursor-pointer">
                      {postSubmitting ? 'Publishing...' : 'Post Ad'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function BuySellPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f8fafc] py-20 text-center">
          <div className="inline-block w-8 h-8 border-4 border-emerald-700 border-t-transparent rounded-full animate-spin"></div>
        </div>
      }
    >
      <BuySellContent />
    </Suspense>
  );
}
