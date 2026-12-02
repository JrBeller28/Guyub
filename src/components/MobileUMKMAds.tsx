import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { apiFetch } from '../apiInterceptor';
import { Store, MessageCircle, MapPin, ChevronLeft, ChevronRight } from 'lucide-react';

const formatRupiah = (num: number | string | undefined) => {
  const n = Number(num) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(n);
};

const fallbackPalettes = [
  'from-teal-700 via-emerald-700 to-slate-900',
  'from-cyan-700 via-teal-700 to-slate-900',
  'from-emerald-700 via-teal-800 to-slate-900',
];

export function MobileUMKMAds({ onActionClick }: { onActionClick?: (tab: string) => void }) {
  const [umkmList, setUmkmList] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [loading, setLoading] = useState(true);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const fetchVerifiedUmkm = () => {
    apiFetch('/api/data/umkm')
      .then(async (res) => {
        if (!res.ok) return null;
        return res.json();
      })
      .then((json) => {
        if (json?.data && Array.isArray(json.data)) {
          const verified = json.data.filter(
            (item: any) => !item.status || item.status === 'disetujui'
          );
          setUmkmList(verified);
        }
      })
      .catch((err) => console.warn('Error fetching UMKM ads:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchVerifiedUmkm();
    const handleUpdate = (e: any) => {
      const res = typeof e?.detail === 'string' ? e.detail : (e?.detail?.resource || e?.detail?.type || '');
      if (!res || res === 'all' || String(res).includes('umkm')) {
        fetchVerifiedUmkm();
      }
    };
    window.addEventListener('app_data_update', handleUpdate);
    return () => window.removeEventListener('app_data_update', handleUpdate);
  }, []);

  useEffect(() => {
    if (umkmList.length <= 1) return;
    const timer = setInterval(() => {
      setDirection(1);
      setCurrentIndex((prev) => (prev + 1) % umkmList.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [umkmList.length]);

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (umkmList.length <= 1) return;
    setDirection(-1);
    setCurrentIndex((prev) => (prev === 0 ? umkmList.length - 1 : prev - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (umkmList.length <= 1) return;
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % umkmList.length);
  };

  if (loading) {
    return (
      <section className="px-4 mb-5">
        <div className="h-44 w-full rounded-2xl bg-slate-100 animate-pulse" />
      </section>
    );
  }

  if (umkmList.length === 0) {
    return (
      <section className="px-4 mb-5">
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="font-bold text-slate-800 text-sm">Etalase UMKM Warga</h3>
          {onActionClick && (
            <button
              type="button"
              onClick={() => onActionClick('UMKM')}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800 cursor-pointer"
            >
              + Daftarkan
            </button>
          )}
        </div>
        <div
          onClick={() => onActionClick?.('UMKM')}
          className="bg-gradient-to-br from-teal-600 to-emerald-700 rounded-2xl p-4 text-white border border-teal-500/30 cursor-pointer flex items-center justify-between gap-4"
        >
          <div>
            <h4 className="text-sm font-bold">Promosikan Usaha Warga</h4>
            <p className="text-xs text-white/85 mt-0.5">
              Daftarkan produk atau usaha lokal Anda agar tampil di beranda RT.
            </p>
          </div>
          <Store className="w-8 h-8 text-white/60 shrink-0" />
        </div>
      </section>
    );
  }

  const safeIndex = currentIndex % umkmList.length;
  const currentAd = umkmList[safeIndex];
  const adKey = String(currentAd.id || safeIndex);
  const namaUsaha = currentAd.nama || currentAd.name || 'UMKM Warga';
  const hasValidBanner = Boolean(currentAd.bannerUrl && !brokenImages[adKey]);
  const rawWa = (currentAd.kontak || currentAd.phone || '').replace(/[^0-9]/g, '');
  const waNumber = rawWa.startsWith('0') ? '62' + rawWa.slice(1) : rawWa;
  const products = Array.isArray(currentAd.products) ? currentAd.products : [];
  const paletteClass = fallbackPalettes[safeIndex % fallbackPalettes.length];

  return (
    <section className="px-4 mb-5 select-none">
      {/* Header Section */}
      <div className="flex items-center justify-between mb-2.5">
        <h3 className="font-bold text-slate-800 text-sm">
          Etalase UMKM{' '}
          <span className="text-xs text-slate-400 font-medium tabular-nums">
            · {safeIndex + 1}/{umkmList.length}
          </span>
        </h3>
        {onActionClick && (
          <button
            type="button"
            onClick={() => onActionClick('UMKM')}
            className="text-xs font-semibold text-teal-700 hover:text-teal-800 cursor-pointer"
          >
            Lihat semua ›
          </button>
        )}
      </div>

      {/* Slide Container */}
      <div
        onClick={() => onActionClick?.('UMKM')}
        className={`relative w-full h-48 sm:h-56 rounded-2xl overflow-hidden border border-slate-200/80 bg-gradient-to-br ${paletteClass} cursor-pointer group`}
      >
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={adKey}
            custom={direction}
            initial={{ opacity: 0, x: direction > 0 ? 40 : -40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction > 0 ? -40 : 40 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info) => {
              if (info.offset.x < -40) {
                setDirection(1);
                setCurrentIndex((prev) => (prev + 1) % umkmList.length);
              } else if (info.offset.x > 40) {
                setDirection(-1);
                setCurrentIndex((prev) => (prev === 0 ? umkmList.length - 1 : prev - 1));
              }
            }}
            className="absolute inset-0 w-full h-full"
          >
            {hasValidBanner ? (
              <img
                src={currentAd.bannerUrl}
                alt={namaUsaha}
                onError={() => setBrokenImages((prev) => ({ ...prev, [adKey]: true }))}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-end pr-8 opacity-15 pointer-events-none">
                <Store className="w-28 h-28 text-white" />
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-slate-900/15" />

            {/* Top Progress Bars */}
            {umkmList.length > 1 && (
              <div className="absolute top-3 left-3.5 right-3.5 flex gap-1.5 z-20">
                {umkmList.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDirection(idx > safeIndex ? 1 : -1);
                      setCurrentIndex(idx);
                    }}
                    className="h-1 flex-1 rounded-full bg-white/30 overflow-hidden cursor-pointer"
                    aria-label={`Slide ${idx + 1}`}
                  >
                    {idx === safeIndex && (
                      <motion.div
                        initial={{ width: '0%' }}
                        animate={{ width: '100%' }}
                        transition={{ duration: 5, ease: 'linear' }}
                        className="h-full bg-teal-400 rounded-full"
                      />
                    )}
                    {idx < safeIndex && <div className="h-full w-full bg-white/90 rounded-full" />}
                  </button>
                ))}
              </div>
            )}

            {/* Top Kicker */}
            <div className="absolute top-6 left-3.5 right-3.5 flex items-center justify-between text-[11px] text-white/90 font-medium z-10">
              <span className="truncate">
                {currentAd.category || 'UMKM Warga'} · {currentAd.owner || 'Warga RT'}
              </span>
            </div>

            {/* Bottom Content Overlay */}
            <div className="absolute bottom-0 inset-x-0 p-4 flex flex-col justify-end z-10 text-white">
              <h4 className="text-base font-bold tracking-tight leading-snug truncate">
                {namaUsaha}
              </h4>

              {currentAd.alamat && (
                <p className="text-[11px] text-slate-200 flex items-center gap-1 mt-0.5 truncate">
                  <MapPin className="w-3 h-3 text-teal-300 shrink-0" />
                  <span>{currentAd.alamat}</span>
                </p>
              )}

              {/* Ringkasan Produk */}
              {products.length > 0 ? (
                <p className="text-[11px] text-slate-200 mt-1.5 truncate tabular-nums">
                  {products
                    .slice(0, 2)
                    .map((p: any) => `${p.namaProduk} (${formatRupiah(p.harga)})`)
                    .join(' · ')}
                </p>
              ) : (
                currentAd.desc && (
                  <p className="text-[11px] text-slate-200 line-clamp-1 mt-1.5">{currentAd.desc}</p>
                )
              )}

              {/* Bottom Action Row */}
              <div className="flex items-center justify-between gap-2 mt-2.5 pt-2 border-t border-white/15">
                <span className="text-[11px] text-teal-200 font-medium truncate">
                  Lihat detail katalog
                </span>

                {waNumber && (
                  <a
                    href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                      `Halo, saya warga RT tertarik memesan produk dari *${namaUsaha}* di aplikasi Guyub Rukun.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="bg-[#25D366] hover:bg-[#1ebe5d] text-white px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 shrink-0 transition-transform active:scale-95"
                  >
                    <MessageCircle className="w-3.5 h-3.5 fill-white" />
                    <span>Pesan WA</span>
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Left / Right Slide Arrow Buttons */}
        {umkmList.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Slide UMKM Sebelumnya"
              className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-black/35 hover:bg-black/60 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Slide UMKM Berikutnya"
              className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-black/35 hover:bg-black/60 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
      </div>
    </section>
  );
}
