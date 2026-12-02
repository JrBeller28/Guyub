import React, { useState, useEffect, useMemo } from 'react';
import { apiFetch } from '../apiInterceptor';
import {
  Users,
  Home,
  Wallet,
  CreditCard,
  AlertTriangle,
  Calendar,
  CheckCircle,
  RefreshCw,
  Store,
  MessageCircle,
  BarChart3,
  ArrowUpRight
} from 'lucide-react';

interface DemographicGroup {
  key: string;
  name: string;
  range: string;
  count: number;
  fill: string;
}

const UmkmCoverImage = ({
  src,
  alt,
  category,
  subtitle,
  title
}: {
  src?: string;
  alt: string;
  category: string;
  subtitle: string;
  title: string;
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(src && !imgFailed);

  return (
    <div className="h-36 w-full relative overflow-hidden bg-gradient-to-br from-teal-700 via-emerald-700 to-slate-800">
      {showImage ? (
        <img
          src={src}
          alt={alt}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center opacity-20">
          <Store className="w-16 h-16 text-white" />
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/25 to-transparent" />
      <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
        <p className="text-[11px] text-teal-200 font-medium truncate">
          {category} · {subtitle}
        </p>
        <h4 className="text-sm font-bold truncate mt-0.5">{title}</h4>
      </div>
    </div>
  );
};

export const WebDashboardRtView = ({
  user,
  onNavigateToWarga
}: {
  user?: any;
  onNavigateToWarga?: () => void;
}) => {
  const [loading, setLoading] = useState(true);
  const [umkmList, setUmkmList] = useState<any[]>([]);
  const [metrics, setMetrics] = useState({
    jumlahKK: 0,
    kkTetap: 0,
    kkKontrak: 0,
    jumlahWarga: 0,
    saldoKas: 0,
    kasDetail: { kasRT: 0, danaKematian: 0, danaSosial: 0 },
    iuranBulanIni: { lunasPct: 0, totalIuranCount: 0, lunasCount: 0, totalAmount: 0 },
    demographics: {
      balita: 0,
      anak: 0,
      remaja: 0,
      dewasa: 0,
      praLansia: 0,
      lansia: 0,
      totalWithAge: 0,
      groups: [] as DemographicGroup[]
    },
    pengaduanAktif: [] as any[],
    agendaUpcoming: [] as any[],
    wargaList: [] as any[]
  });

  const computeDemographicsFromUsers = (users: any[]) => {
    const resolveAge = (rawAge: any, rawDob?: string): number => {
      if (rawDob && /^\d{4}-\d{2}-\d{2}$/.test(String(rawDob).trim())) {
        const diff = Date.now() - new Date(String(rawDob).trim()).getTime();
        if (!isNaN(diff) && diff > 0) {
          return Math.max(0, Math.abs(new Date(diff).getUTCFullYear() - 1970));
        }
      }
      const parsed = parseInt(String(rawAge ?? '').replace(/\D/g, '') || '-1', 10);
      return isNaN(parsed) ? -1 : parsed;
    };

    let balita = 0;
    let anak = 0;
    let remaja = 0;
    let dewasa = 0;
    let praLansia = 0;
    let lansia = 0;

    const addAge = (age: number) => {
      if (age < 0) return;
      if (age <= 4) balita++;
      else if (age <= 12) anak++;
      else if (age <= 20) remaja++;
      else if (age <= 44) dewasa++;
      else if (age <= 59) praLansia++;
      else lansia++;
    };

    const isNonaktifCitizen = (u: any): boolean => {
      if (!u) return false;
      if (u.isApproved === false || u.isApproved === 0 || String(u.isApproved).toLowerCase() === 'false') {
        return true;
      }
      const s = String(u.status || '').toLowerCase().trim();
      if (s === 'tidak_aktif' || s === 'nonaktif' || s === 'tidak aktif' || s.includes('tidak_aktif') || s.includes('nonaktif')) {
        return true;
      }
      return false;
    };

    users
      .filter(u => u.role !== 'developer' && !isNonaktifCitizen(u))
      .forEach(u => {
        addAge(resolveAge(u.umur, u.tglLahir));
        if (Array.isArray(u.members)) {
          u.members.forEach((m: any) => addAge(resolveAge(m.age, m.tglLahir)));
        }
      });

    const totalWithAge = balita + anak + remaja + dewasa + praLansia + lansia;
    return {
      balita,
      anak,
      remaja,
      dewasa,
      praLansia,
      lansia,
      totalWithAge,
      groups: [
        { key: 'balita', name: 'Balita', range: '0–4 thn', count: balita, fill: '#3b82f6' },
        { key: 'anak', name: 'Anak', range: '5–12 thn', count: anak, fill: '#10b981' },
        { key: 'remaja', name: 'Remaja', range: '13–20 thn', count: remaja, fill: '#8b5cf6' },
        { key: 'dewasa', name: 'Dewasa', range: '21–44 thn', count: dewasa, fill: '#f97316' },
        { key: 'praLansia', name: 'Pra Lansia', range: '45–59 thn', count: praLansia, fill: '#eab308' },
        { key: 'lansia', name: 'Lansia', range: '>59 thn', count: lansia, fill: '#f43f5e' }
      ]
    };
  };

  const activeRt = (user?.rtId || localStorage.getItem('selected_rt') || 'rt01').toLowerCase();

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await apiFetch(`/api/dashboard?rtId=${activeRt}`);
      const data = await res.json();

      let nextDemographics = data?.metrics?.demographics;
      if (!nextDemographics || !Array.isArray(nextDemographics.groups) || nextDemographics.totalWithAge === 0) {
        const wargaRes = await apiFetch(`/api/warga?limit=0&summary=1&rtId=${activeRt}`);
        if (wargaRes.ok) {
          const wargaJson = await wargaRes.json();
          nextDemographics = computeDemographicsFromUsers(wargaJson.users || []);
        }
      }

      if (data.metrics) {
        setMetrics({
          ...data.metrics,
          demographics: nextDemographics || {
            balita: 0,
            anak: 0,
            remaja: 0,
            dewasa: 0,
            praLansia: 0,
            lansia: 0,
            totalWithAge: 0,
            groups: []
          }
        });
      }

      const umkmRes = await apiFetch('/api/data/umkm');
      const umkmData = await umkmRes.json();
      if (umkmData.data) {
        setUmkmList(umkmData.data);
      }
    } catch (e) {
      console.error('Failed to load Dashboard RT metrics:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const handleUpdate = () => fetchData();
    window.addEventListener('app_data_update', handleUpdate);
    return () => window.removeEventListener('app_data_update', handleUpdate);
  }, [activeRt, user?.id]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(val);
  };

  const demographicGroups: DemographicGroup[] = useMemo(() => {
    if (Array.isArray(metrics.demographics?.groups) && metrics.demographics.groups.length > 0) {
      return metrics.demographics.groups;
    }
    return [
      { key: 'balita', name: 'Balita', range: '0–4 thn', count: metrics.demographics?.balita || 0, fill: '#3b82f6' },
      { key: 'anak', name: 'Anak', range: '5–12 thn', count: metrics.demographics?.anak || 0, fill: '#10b981' },
      { key: 'remaja', name: 'Remaja', range: '13–20 thn', count: metrics.demographics?.remaja || 0, fill: '#8b5cf6' },
      { key: 'dewasa', name: 'Dewasa', range: '21–44 thn', count: metrics.demographics?.dewasa || 0, fill: '#f97316' },
      { key: 'praLansia', name: 'Pra Lansia', range: '45–59 thn', count: metrics.demographics?.praLansia || 0, fill: '#eab308' },
      { key: 'lansia', name: 'Lansia', range: '>59 thn', count: metrics.demographics?.lansia || 0, fill: '#f43f5e' }
    ];
  }, [metrics.demographics]);

  const totalDemographicPersons = useMemo(() => {
    return demographicGroups.reduce((acc, g) => acc + (Number(g.count) || 0), 0);
  }, [demographicGroups]);

  const verifiedUmkm = useMemo(
    () => umkmList.filter((item: any) => !item.status || item.status === 'disetujui'),
    [umkmList]
  );

  const rtLabel = ((user?.rtId || localStorage.getItem('selected_rt') || 'rt01').replace('rt', '')).padStart(2, '0');

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="space-y-2">
            <div className="h-7 w-44 bg-slate-200 rounded-lg animate-pulse" />
            <div className="h-4 w-72 bg-slate-100 rounded-lg animate-pulse" />
          </div>
          <div className="h-9 w-28 bg-slate-100 rounded-xl animate-pulse" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-white p-5 rounded-2xl border border-slate-200/80 flex items-center gap-4">
              <div className="w-11 h-11 bg-slate-100 rounded-xl animate-pulse shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-3 w-20 bg-slate-100 rounded animate-pulse" />
                <div className="h-6 w-24 bg-slate-200 rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4">
          <div className="h-5 w-48 bg-slate-200 rounded animate-pulse" />
          <div className="h-3 w-full bg-slate-100 rounded-full animate-pulse" />
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-14 bg-slate-50 rounded-xl animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/70 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Beranda RT {rtLabel}</h1>
          <p className="text-xs text-slate-500 mt-1">
            Ringkasan warga, keuangan kas, laporan aktif, dan agenda lingkungan RT {rtLabel}.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchData}
          className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
          Perbarui
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={onNavigateToWarga}
          className={`bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-start gap-3.5 transition ${
            onNavigateToWarga ? 'cursor-pointer hover:border-teal-300' : ''
          }`}
        >
          <div className="p-2.5 rounded-xl bg-teal-50 text-teal-600 shrink-0">
            <Home className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">Kepala Keluarga</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
              {metrics.jumlahKK} <span className="text-xs font-medium text-slate-400">KK</span>
            </p>
            <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
              {metrics.kkTetap ?? 0} Tetap · {metrics.kkKontrak ?? 0} Kontrak
            </p>
          </div>
        </div>

        <div
          onClick={onNavigateToWarga}
          className={`bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-start gap-3.5 transition ${
            onNavigateToWarga ? 'cursor-pointer hover:border-teal-300' : ''
          }`}
        >
          <div className="p-2.5 rounded-xl bg-cyan-50 text-cyan-600 shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">Total Warga Aktif</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
              {metrics.jumlahWarga} <span className="text-xs font-medium text-slate-400">Jiwa</span>
            </p>
            <p className="text-[11px] text-slate-500 mt-1">Terdaftar di RT {rtLabel}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-start gap-3.5">
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 shrink-0">
            <Wallet className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">Total Saldo Kas</p>
            <p className="text-xl font-bold text-slate-900 tabular-nums mt-1 truncate">
              {formatCurrency(metrics.saldoKas)}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">Gabungan 3 pos kas</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-start gap-3.5">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">Iuran Bulan Ini</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
              {metrics.iuranBulanIni.lunasPct}%
            </p>
            <p className="text-[11px] text-emerald-700 font-medium mt-1 tabular-nums">
              {metrics.iuranBulanIni.lunasCount} dari {metrics.iuranBulanIni.totalIuranCount} lunas
            </p>
          </div>
        </div>
      </div>

      {/* Consolidated Demographics Summary */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-teal-50 text-teal-600 shrink-0">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Demografi Usia Warga</h3>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                {totalDemographicPersons} jiwa terdata dari {metrics.jumlahKK} KK aktif
              </p>
            </div>
          </div>

          {onNavigateToWarga && (
            <button
              type="button"
              onClick={onNavigateToWarga}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800 flex items-center gap-1 transition cursor-pointer self-start sm:self-auto"
            >
              <span>Kelola Data Warga</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Proportional Distribution Strip */}
        <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden flex">
          {demographicGroups.map(group => {
            const pct =
              totalDemographicPersons > 0 ? (group.count / totalDemographicPersons) * 100 : 0;
            if (pct <= 0) return null;
            return (
              <div
                key={`bar_${group.key}`}
                style={{ width: `${pct}%`, backgroundColor: group.fill }}
                title={`${group.name} (${group.range}): ${group.count} jiwa (${Math.round(pct)}%)`}
                className="h-full transition-all duration-500"
              />
            );
          })}
        </div>

        {/* Single Clean Breakdown Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3 pt-1">
          {demographicGroups.map(group => {
            const pct =
              totalDemographicPersons > 0
                ? Math.round((group.count / totalDemographicPersons) * 100)
                : 0;
            return (
              <div
                key={group.key}
                onClick={onNavigateToWarga}
                className={`py-2 border-b border-slate-100 last:border-b-0 sm:border-b space-y-1.5 ${
                  onNavigateToWarga ? 'cursor-pointer hover:opacity-85 transition-opacity' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: group.fill }}
                    />
                    <span className="text-xs font-semibold text-slate-800 truncate">{group.name}</span>
                    <span className="text-[11px] text-slate-400 shrink-0">· {group.range}</span>
                  </div>
                  <div className="text-xs tabular-nums shrink-0">
                    <span className="font-bold text-slate-900">{group.count}</span>
                    <span className="text-slate-400 ml-1">({pct}%)</span>
                  </div>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: group.fill }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Operational 2x2 Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Pos Keuangan Kas */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Wallet className="w-4 h-4 text-amber-600" />
              Pos Keuangan Kas
            </h3>
            <span className="text-xs text-slate-400 font-medium">RT {rtLabel}</span>
          </div>
          <div className="divide-y divide-slate-100">
            <div className="flex justify-between items-center py-2.5">
              <span className="text-xs text-slate-600">Kas Operasional RT</span>
              <span className="text-xs font-bold text-slate-900 tabular-nums">
                {formatCurrency(metrics.kasDetail.kasRT)}
              </span>
            </div>
            <div className="flex justify-between items-center py-2.5">
              <span className="text-xs text-slate-600">Kas Amalan Kematian</span>
              <span className="text-xs font-bold text-slate-900 tabular-nums">
                {formatCurrency(metrics.kasDetail.danaKematian)}
              </span>
            </div>
            <div className="flex justify-between items-center py-2.5">
              <span className="text-xs text-slate-600">Dana Sosial Kemasyarakatan</span>
              <span className="text-xs font-bold text-slate-900 tabular-nums">
                {formatCurrency(metrics.kasDetail.danaSosial)}
              </span>
            </div>
          </div>
        </div>

        {/* Partisipasi Iuran Warga */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-emerald-600" />
              Partisipasi Iuran Warga
            </h3>
            <span className="text-xs font-semibold text-emerald-700 tabular-nums">
              {metrics.iuranBulanIni.lunasPct}% lunas
            </span>
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Progres Pembayaran</span>
                <span className="font-semibold text-slate-700 tabular-nums">
                  {metrics.iuranBulanIni.lunasCount} / {metrics.iuranBulanIni.totalIuranCount} KK
                </span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${metrics.iuranBulanIni.lunasPct}%` }}
                />
              </div>
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-600">Dana Terkumpul Bulan Ini</span>
              <span className="font-bold text-emerald-700 tabular-nums">
                {formatCurrency(metrics.iuranBulanIni.totalAmount)}
              </span>
            </div>
          </div>
        </div>

        {/* Laporan Pengaduan Aktif */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-500" />
              Laporan Pengaduan Aktif
            </h3>
            <span className="text-xs font-semibold text-rose-600 tabular-nums">
              {metrics.pengaduanAktif.length} aktif
            </span>
          </div>
          <div className="divide-y divide-slate-100 max-h-[240px] overflow-y-auto no-scrollbar">
            {metrics.pengaduanAktif.map((l, index) => (
              <div key={l.id || index} className="py-2.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-800 line-clamp-1">{l.judul}</span>
                  <span
                    className={`text-[11px] font-semibold capitalize shrink-0 ${
                      l.status === 'diproses' ? 'text-blue-600' : 'text-rose-600'
                    }`}
                  >
                    {l.status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 line-clamp-1">{l.deskripsi}</p>
                <p className="text-[11px] text-slate-400">
                  {l.userName || l.nama || 'Warga'} · {l.kategori || 'Umum'}
                </p>
              </div>
            ))}
            {metrics.pengaduanAktif.length === 0 && (
              <div className="text-center py-8">
                <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-80" />
                <p className="text-xs font-semibold text-slate-700">Tidak ada laporan aktif</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Semua pengaduan warga sudah ditangani.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Agenda & Acara Terdekat */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Calendar className="w-4 h-4 text-teal-600" />
              Agenda Terdekat
            </h3>
            <span className="text-xs text-slate-400 font-medium tabular-nums">
              {metrics.agendaUpcoming.length} kegiatan
            </span>
          </div>
          <div className="divide-y divide-slate-100 max-h-[240px] overflow-y-auto no-scrollbar">
            {metrics.agendaUpcoming.map((ac, index) => {
              const dt = new Date(ac.time || ac.date);
              const isValidDate = !isNaN(dt.getTime());
              const day = isValidDate ? dt.toLocaleDateString('id-ID', { day: 'numeric' }) : '-';
              const month = isValidDate ? dt.toLocaleDateString('id-ID', { month: 'short' }) : '';
              return (
                <div key={ac.id || index} className="flex gap-3 items-center py-2.5">
                  <div className="w-10 h-10 bg-teal-50 text-teal-700 border border-teal-100 rounded-xl flex flex-col items-center justify-center font-bold shrink-0">
                    <span className="text-sm leading-none tabular-nums">{day}</span>
                    {month && <span className="text-[9px] leading-none uppercase mt-0.5">{month}</span>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-semibold text-slate-800 truncate">{ac.title || ac.name}</h4>
                    <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                      {ac.desc || ac.message || 'Kegiatan warga RT'}
                    </p>
                  </div>
                </div>
              );
            })}
            {metrics.agendaUpcoming.length === 0 && (
              <div className="text-center py-8 text-slate-400 space-y-1.5">
                <Calendar className="w-8 h-8 mx-auto text-slate-300" />
                <p className="text-xs font-medium text-slate-500">Belum ada agenda terdekat</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Etalase UMKM Warga */}
      {verifiedUmkm.length > 0 && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-teal-50 rounded-xl text-teal-600">
                <Store className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Etalase UMKM Warga</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Usaha lokal warga yang telah diverifikasi pengurus RT.
                </p>
              </div>
            </div>
            <span className="text-xs text-slate-500 font-medium tabular-nums">
              {verifiedUmkm.length} usaha
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {verifiedUmkm.map((item) => {
              const title = item.nama || item.name || 'UMKM Warga';
              const rawWa = (item.kontak || item.phone || '').replace(/[^0-9]/g, '');
              const waNum = rawWa.startsWith('0') ? '62' + rawWa.slice(1) : rawWa;
              return (
                <div
                  key={item.id || title}
                  className="group bg-white border border-slate-200/80 hover:border-teal-300 rounded-2xl overflow-hidden transition-all flex flex-col justify-between"
                >
                  <UmkmCoverImage
                    src={item.bannerUrl}
                    alt={title}
                    category={item.category || 'UMKM'}
                    subtitle={item.alamat || item.owner || `RT ${rtLabel}`}
                    title={title}
                  />

                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    {Array.isArray(item.products) && item.products.length > 0 ? (
                      <div className="divide-y divide-slate-100">
                        {item.products.slice(0, 2).map((p: any, pIdx: number) => (
                          <div
                            key={p.id || pIdx}
                            className="flex items-center justify-between text-xs py-1.5"
                          >
                            <span className="font-medium text-slate-700 truncate pr-2">{p.namaProduk}</span>
                            <span className="font-semibold text-teal-700 shrink-0 tabular-nums">
                              {formatCurrency(Number(p.harga) || 0)}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {item.desc || 'Produk lokal warga siap melayani pesanan sekitar.'}
                      </p>
                    )}

                    <div className="pt-2 border-t border-slate-100">
                      {waNum ? (
                        <a
                          href={`https://wa.me/${waNum}?text=Halo%20saya%20warga%20RT%20tertarik%20dengan%20usaha%20${encodeURIComponent(
                            title
                          )}%20di%20aplikasi%20Guyub%20Rukun.`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white text-xs font-semibold py-2 rounded-xl text-center transition-colors flex items-center justify-center gap-1.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          Hubungi WA ({item.kontak || item.phone})
                        </a>
                      ) : (
                        <span className="text-[11px] text-slate-400">Kontak belum tersedia</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
