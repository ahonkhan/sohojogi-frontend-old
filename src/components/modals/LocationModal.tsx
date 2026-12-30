"use client";
import React, { useCallback, useEffect, useState } from 'react';
import { locationApi } from '@/lib/api';
import { useLocationStore } from '@/store/locationStore';
import { useUIStore } from '@/store/uiStore';
import Modal, { ModalCloseButton } from '@/components/common/Modal';

interface Place { id: number | string; name: string; bn_name?: string | null }

export default function LocationModal() {
  const { location, hydrated, setLocation } = useLocationStore();
  const modal = useUIStore((s) => s.modal);
  const openModal = useUIStore((s) => s.openModal);
  const closeModal = useUIStore((s) => s.closeModal);

  const locked = !location;
  const open = modal === 'location';

  const [districts, setDistricts] = useState<Place[] | null>(null);
  const [upazilas, setUpazilas] = useState<Place[] | null>(null);
  const [error, setError] = useState('');
  const [district, setDistrict] = useState<Place | null>(null);
  const [term, setTerm] = useState('');

  const loadDistricts = useCallback(async () => {
    if (districts) return;
    try {
      const data = await locationApi.getDistricts();
      setDistricts(data);
    } catch {
      setError('Failed to load districts. Please try again.');
    }
  }, [districts]);

  const reset = () => {
    setDistrict(null);
    setUpazilas(null);
    setTerm('');
    setError('');
    loadDistricts();
  };

  // Load districts whenever the modal opens (for both initial lock and changing location)
  useEffect(() => {
    if (open) {
      reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Auto-open when no location is chosen yet
  useEffect(() => {
    if (hydrated && locked) {
      openModal('location');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, locked]);

  // Push stored location into the server session once
  useEffect(() => {
    if (hydrated && location) useLocationStore.getState().syncToServer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const pickDistrict = async (d: Place) => {
    setDistrict(d);
    setTerm('');
    setUpazilas(null);
    setError('');
    try {
      const data = await locationApi.getUpazilas(Number(d.id));
      setUpazilas(data);
    } catch {
      setError('Failed to load areas.');
    }
  };

  const pickUpazila = async (u: Place) => {
    if (!district) return;
    await setLocation({
      district_id: district.id,
      district_name: district.name,
      upazila_id: u.id,
      upazila_name: u.name,
    });
    closeModal();
    window.location.reload();
  };

  const list = (district ? upazilas : districts) ?? null;
  const filtered = list?.filter((p) => {
    const q = term.toLowerCase();
    return p.name.toLowerCase().includes(q) || (p.bn_name && p.bn_name.toLowerCase().includes(q));
  });

  return (
    <Modal open={open} onClose={closeModal} size="xl" dismissible={!locked} className="!rounded-t-3xl sm:!rounded-3xl">
      {!locked && <ModalCloseButton onClose={closeModal} className="top-4 right-4" />}
      <div className="relative bg-white px-5 pt-6 pb-3 text-center sm:px-8">
        {district && (
          <button
            type="button"
            onClick={() => {
              setDistrict(null);
              setUpazilas(null);
              setTerm('');
              setError('');
            }}
            className="icon-btn absolute top-4 left-4"
            aria-label="Back"
          >
            <span className="material-symbols-rounded" style={{ fontSize: 20 }}>arrow_back</span>
          </button>
        )}
        <div className="mx-auto mb-3 flex h-15 w-15 items-center justify-center rounded-2xl bg-brand/8 text-brand" style={{ width: 60, height: 60, background: 'rgba(20,83,45,0.08)' }}>
          <span className="material-symbols-rounded" style={{ fontSize: 30 }}>explore</span>
        </div>
        <h4 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
          {district ? district.name : 'Select Your Location'}
        </h4>
        <p className="mt-1 text-sm text-slate-500">
          {district ? 'Select your area' : 'Select a district to find nearby services'}
        </p>
      </div>

      <div className="bg-white px-5 pb-6 sm:px-8">
        <div className="relative mb-4">
          <span className="material-symbols-rounded absolute top-1/2 left-4 -translate-y-1/2 text-slate-400" style={{ fontSize: 22 }}>
            search
          </span>
          <input
            type="text"
            placeholder="Search district or area..."
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            className="input-tl !h-13 !rounded-2xl !border-2 !pl-12 text-base"
            style={{ height: 52 }}
          />
        </div>

        {error ? (
          <div className="py-4 text-center text-sm text-red-600">{error}</div>
        ) : !filtered ? (
          <div className="flex flex-col items-center py-10 text-slate-400">
            <span className="spinner mb-3 !h-9 !w-9 !border-2 !border-emerald-500 !border-t-transparent" />
            <h6 className="text-sm font-semibold text-slate-500">
              {district ? 'Loading areas...' : 'Loading locations...'}
            </h6>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-10 text-center text-slate-400">
            <span className="material-symbols-rounded mb-2 block opacity-50" style={{ fontSize: 36 }}>location_off</span>
            <p className="mb-0 text-sm font-semibold text-slate-500">
              {term ? `No areas found matching "${term}"` : 'No active areas available right now.'}
            </p>
            <small className="mt-1 block text-xs">Only districts enabled from the admin panel will be displayed here.</small>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => (
              <button
                type="button"
                key={p.id}
                onClick={() => (district ? pickUpazila(p) : pickDistrict(p))}
                className="group flex w-full items-center gap-3 rounded-2xl border-2 border-slate-100 bg-white px-4 py-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-brand hover:bg-brand hover:shadow-lg hover:shadow-brand/20"
              >
                <span className="material-symbols-rounded shrink-0 text-slate-400 transition group-hover:text-white" style={{ fontSize: 21 }}>
                  {district ? 'pin_drop' : 'map'}
                </span>
                <span className="truncate text-[15px] font-semibold text-slate-700 transition group-hover:text-white">
                  {p.name}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
