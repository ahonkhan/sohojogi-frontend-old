"use client";
import React, { useEffect, useState } from 'react';
import { CardGridSkeleton } from '@/components/common/Skeleton';
import { api, locationApi } from '@/lib/api';
import SearchableSelect from '@/components/common/SearchableSelect';

export default function EShasthoPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [districtId, setDistrictId] = useState('');
  const [upazilaId, setUpazilaId] = useState('');
  const [upazilas, setUpazilas] = useState<any[]>([]);

  const handleDistrictChange = async (dId: string) => {
    setDistrictId(dId);
    setUpazilaId('');
    setUpazilas([]);
    if (dId) {
      try {
        const u = await locationApi.getUpazilas(Number(dId));
        setUpazilas(u || []);
      } catch {
        setUpazilas([]);
      }
    }
  };

  useEffect(() => {
    api.get('/eshasthos')
      .then(res => {
        setData(res.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="relative mb-12 overflow-hidden rounded-b-3xl bg-gradient-to-br from-[#064e3b] via-[#0f766e] to-[#115e59] py-14 text-white md:py-16">
        <div className="pointer-events-none absolute -top-12 -right-12 h-[300px] w-[300px] rounded-full bg-white/5" />
        <div className="page-container relative">
          <div className="grid items-center gap-6 text-center lg:grid-cols-12 lg:text-left">
            <div className="lg:col-span-7">
              <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-4 py-2 text-sm font-bold text-white">
                <span className="material-symbols-rounded mr-1 text-lg">medical_services</span> eShastho Diagnostic System
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-[2.75rem]">Find &amp; Book Diagnostic Tests Across Bangladesh</h1>
              <p className="mt-4 mb-0 text-base text-white/70 md:text-lg">Search hundreds of verified clinics, check real-time pricing for your Upazila, and learn required preparation guidelines instantly.</p>
            </div>
            <div className="hidden lg:col-span-5 lg:block">
              <img src="https://images.unsplash.com/photo-1579684389782-64d84b5e905d?auto=format&fit=crop&q=80&w=600" alt="Diagnostic Laboratory" className="rounded-2xl border-4 border-white/15 shadow-lg" />
            </div>
          </div>
        </div>
      </div>

      <div className="page-container mb-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">

          <div className="lg:col-span-4 xl:col-span-3">
            <div className="card-tl p-5 md:p-7">
              <div className="mb-6 flex items-center justify-between">
                <h5 className="mb-0 font-bold text-slate-900">Search Filters</h5>
                <a href="#" className="text-sm text-slate-500 no-underline hover:text-brand"><i className="material-symbols-rounded mr-1 align-middle">restart_alt</i>Clear</a>
              </div>

              <form action="#" method="GET" id="filterForm">

                <div className="mb-4">
                  <label className="label-tl font-bold text-slate-900">Search Test Name</label>
                  <div className="relative">
                    <span className="material-symbols-rounded pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xl text-slate-400">search</span>
                    <input type="text" name="search" className="input-tl pl-10" placeholder="e.g. CBC, MRI, Blood Sugar" />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="label-tl font-bold text-slate-900">District</label>
                  <SearchableSelect
                    options={(data?.districts || []).map((d: any) => ({
                      value: d.id,
                      label: d.bn_name ? `${d.bn_name} (${d.name})` : d.name,
                    }))}
                    value={districtId}
                    onChange={handleDistrictChange}
                    placeholder="Select District"
                    searchPlaceholder="Search district..."
                  />
                </div>

                <div className="mb-4">
                  <label className="label-tl font-bold text-slate-900">Upazila</label>
                  <SearchableSelect
                    options={upazilas.map((u: any) => ({
                      value: u.id,
                      label: u.bn_name ? `${u.bn_name} (${u.name})` : u.name,
                    }))}
                    value={upazilaId}
                    onChange={(val) => setUpazilaId(val)}
                    disabled={!districtId}
                    placeholder="Select Upazila"
                    searchPlaceholder="Search upazila..."
                  />
                </div>

                <div className="mb-4">
                  <label htmlFor="center_select" className="label-tl font-bold text-slate-900">Diagnostic Center</label>
                  <select name="center_id" id="center_select" className="select-tl">
                    <option value="">Select Center</option>
                    {data?.centers?.map((c: any) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>


                <div className="mb-4">
                  <label htmlFor="collection_type_select" className="label-tl font-bold text-slate-900">Sample Collection</label>
                  <select name="collection_type" id="collection_type_select" className="select-tl">
                    <option value="">All Tests</option>
                    <option value="home">Home Sample Collection Available</option>
                    <option value="center">In-Center Visit Only</option>
                  </select>
                </div>


                <div className="mb-4">
                  <label className="label-tl font-bold text-slate-900">Test Categories</label>
                  <div className="flex max-h-72 flex-wrap gap-2 overflow-y-auto">
                    <label className="cursor-pointer">
                      <input type="radio" name="category_id" id="cat_all" value="" className="peer sr-only" defaultChecked />
                      <span className="chip peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-checked:hover:text-white">All Categories</span>
                    </label>

                    {data?.categories?.map((cat: any) => (
                      <label key={cat.id} htmlFor={`cat_${cat.id}`} className="cursor-pointer">
                        <input type="radio" name="category_id" id={`cat_${cat.id}`} value={cat.id} className="peer sr-only" />
                        <span className="chip peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-checked:hover:text-white">{cat.name}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <button type="submit" className="btn-primary w-full py-2.5 font-bold">
                  <i className="material-symbols-rounded mr-1 align-middle">filter_alt</i>Apply Filters
                </button>
              </form>
            </div>
          </div>


          <div className="lg:col-span-8 xl:col-span-9">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="text-slate-500">
                Showing <strong className="text-slate-900">{data?.prices?.total || 0}</strong> available diagnostic test prices
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm"><i className="material-symbols-rounded mr-1 align-middle text-lg text-blue-600">verified</i>100% Secure Clinics</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {loading ? (
                <div className="col-span-full [&>div]:grid [&>div]:grid-cols-1 [&>div]:gap-6 [&>div]:md:grid-cols-2 [&>div]:xl:grid-cols-3">
                  <CardGridSkeleton count={6} columns="" />
                </div>
              ) : data?.prices?.data?.length > 0 ? (
                data.prices.data.map((item: any) => (
                  <div key={item.id}>
                    <div className="card-tl flex h-full flex-col justify-between p-4 sm:p-5">
                      <div>
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                          <span className="badge-slate text-[0.72rem] font-semibold">
                            <span className="material-symbols-rounded mr-1 align-middle text-[13px]">category</span>
                            {item.test?.category?.name || 'Diagnostic Test'}
                          </span>

                          {item.test?.has_home_collection ? (
                            <span className="badge-green inline-flex items-center gap-1 text-[0.72rem] font-semibold">
                              <span className="material-symbols-rounded align-middle text-[14px]">home</span>
                              Home Collection
                            </span>
                          ) : (
                            <span className="badge-slate inline-flex items-center gap-1 text-[0.72rem] font-semibold">
                              <span className="material-symbols-rounded align-middle text-[14px]">store</span>
                              In-Center Only
                            </span>
                          )}
                        </div>

                        <h5 className="mb-2 truncate text-[1.15rem] font-bold tracking-[-0.2px] text-slate-900" title={item.test?.name}>{item.test?.name}</h5>

                        <div className="mb-4 flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-100 p-4">
                          <img src={item.center?.image_url || "/assets/images/hospital-default.png"} alt="Clinic Logo" className="h-10 w-10 rounded-full border-2 border-white object-cover shadow-sm" />
                          <div className="min-w-0 overflow-hidden">
                            <div className="truncate text-[0.88rem] font-bold text-slate-900">{item.center?.name}</div>
                            <small className="mt-0.5 flex items-center gap-1 truncate text-[0.76rem] text-slate-500">
                              <span className="material-symbols-rounded text-[14px] text-red-600">location_on</span>
                              <span className="truncate">{item.center?.upazila?.name}, {item.center?.district?.name}</span>
                            </small>
                          </div>
                        </div>

                        <div className="mb-4 flex flex-col gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3 text-[0.78rem]">
                          <div className="flex items-center gap-2 text-slate-500">
                            <span className="material-symbols-rounded text-xl text-amber-500">restaurant</span>
                            <span><strong>Preparation:</strong> {item.test?.preparation_instructions || 'None'}</span>
                          </div>
                          <div className="flex items-center gap-2 text-slate-500">
                            <span className="material-symbols-rounded text-xl text-blue-600">schedule</span>
                            <span><strong>Report Time:</strong> {item.test?.report_delivery_time || '24 Hours'}</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-2 border-t border-slate-200 pt-4">
                        <div className="mb-3 flex items-center justify-between">
                          <div>
                            <small className="mb-0.5 block text-[0.72rem] font-medium text-slate-500">Test Price</small>

                            {item.discount_price > 0 && item.discount_price < item.price ? (
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-xl font-extrabold text-emerald-600">৳{item.discount_price}</span>
                                <span className="text-[0.8rem] text-slate-500 line-through">৳{item.price}</span>
                              </div>
                            ) : (
                              <span className="text-xl font-extrabold text-blue-600">৳{item.price}</span>
                            )}
                          </div>
                          <div className="text-right">
                            {item.test?.has_home_collection ? (
                              <>
                                <small className="mb-0.5 block text-[0.72rem] font-medium text-slate-500">Home Charge</small>
                                <span className="text-[0.9rem] font-bold text-slate-900">৳{item.test.home_collection_charge || 'Free'}</span>
                              </>
                            ) : (
                              <>
                                <small className="mb-0.5 block text-[0.72rem] font-medium text-slate-500">Home Charge</small>
                                <span className="text-[0.8rem] text-slate-500">Not Available</span>
                              </>
                            )}
                          </div>
                        </div>
                        <button type="button" className="btn-outline w-full py-2 btn-add-to-cart"
                          data-id={item.id}
                          data-test-name={item.test?.name}
                          data-center-name={item.center?.name}
                          data-price={item.discount_price > 0 ? item.discount_price : item.price}>
                          <i className="material-symbols-rounded mr-1 align-middle">shopping_cart</i>Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full">
                  <div className="card-tl my-3 p-10 text-center">
                    <i className="material-symbols-rounded mb-4 text-6xl text-slate-500">medical_services</i>
                    <h4 className="text-xl font-bold text-slate-900">No Diagnostic Test Prices Found</h4>
                    <p className="mx-auto mb-6 max-w-md text-slate-500">We couldn't find any configured tests matching your filters. Try selecting a different location or clearing search terms.</p>
                    <a href="#" className="btn-primary px-6" onClick={(e) => { e.preventDefault(); /* implement clear */ }}><i className="material-symbols-rounded mr-1 align-middle">restart_alt</i>Clear All Filters</a>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </>
  );
}
