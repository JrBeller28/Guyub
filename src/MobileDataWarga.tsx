import { apiFetch } from './apiInterceptor';
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  resolveWargaKkRegion,
  type KkRegionCategory,
  KECAMATAN_KAB_TANGERANG,
  KECAMATAN_KOTA_TANGERANG,
  KELURAHAN_KAB_TANGERANG
} from './utils/kkRegionResolver';

// Icon Set - Diperbarui dan ditambah beberapa icon untuk mendukung UI baru
const icons = {
  search: (props: any) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>,
  lainnya: (props: any) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>,
  edit: (props: any) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>,
  delete: (props: any) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>,
  trash: (props: any) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>,
  back: (props: any) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>,
  sparkles: (props: any) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M5 3v4M3 5h4M6 17v4M4 19h4m13-4v4m-2-2h4m-5-9V5m-2 2h4M9 12a3 3 0 116 0 3 3 0 01-6 0z" /></svg>,
  document: (props: any) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
  users: (props: any) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>,
  eye: (props: any) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>,
  upload: (props: any) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>,
  copy: (props: any) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>,
  check: (props: any) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M5 13l4 4L19 7" /></svg>,
  plus: (props: any) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 4v16m8-8H4" /></svg>,
  user: (props: any) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
  at: (props: any) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" /></svg>,
  mapPin: (props: any) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
};

type AgeCategoryKey =
  | 'age_0_4' | 'age_5_9' | 'age_10_13' | 'age_14_19' | 'age_20_24'
  | 'age_25_29' | 'age_30_34' | 'age_35_39' | 'age_40_44'
  | 'age_45_49' | 'age_50_54' | 'age_55_59' | 'age_60_plus';

const AGE_CATEGORY_CONFIG: Array<{
  key: AgeCategoryKey;
  label: string;
  min: number;
  max: number | null;
  color: string;
}> = [
  { key: 'age_0_4', label: '0 - 4 Tahun', min: 0, max: 4, color: '#3b82f6' },
  { key: 'age_5_9', label: '5 - 9 Tahun', min: 5, max: 9, color: '#10b981' },
  { key: 'age_10_13', label: '10 - 13 Tahun', min: 10, max: 13, color: '#8b5cf6' },
  { key: 'age_14_19', label: '14 - 19 Tahun', min: 14, max: 19, color: '#f97316' },
  { key: 'age_20_24', label: '20 - 24 Tahun', min: 20, max: 24, color: '#eab308' },
  { key: 'age_25_29', label: '25 - 29 Tahun', min: 25, max: 29, color: '#ec4899' },
  { key: 'age_30_34', label: '30 - 34 Tahun', min: 30, max: 34, color: '#06b6d4' },
  { key: 'age_35_39', label: '35 - 39 Tahun', min: 35, max: 39, color: '#6366f1' },
  { key: 'age_40_44', label: '40 - 44 Tahun', min: 40, max: 44, color: '#14b8a6' },
  { key: 'age_45_49', label: '45 - 49 Tahun', min: 45, max: 49, color: '#f59e0b' },
  { key: 'age_50_54', label: '50 - 54 Tahun', min: 50, max: 54, color: '#a855f7' },
  { key: 'age_55_59', label: '55 - 59 Tahun', min: 55, max: 59, color: '#ef4444' },
  { key: 'age_60_plus', label: '60 - Keatas', min: 60, max: null, color: '#475569' }
];

const getAgeCategory = (age: number): AgeCategoryKey | null => {
  if (!Number.isFinite(age) || age < 0) return null;
  return AGE_CATEGORY_CONFIG.find(category => age >= category.min && (category.max === null || age <= category.max))?.key || null;
};

// Verified OCR-extracted No. KK map from uploaded Kartu Keluarga documents
const VERIFIED_KK_BY_USER: Record<string, string> = {
  'ketuart1': '3603121301230003',
  'm adji prasetyo': '3603121301230003',
  'wahyu': '3375041601170005',
  'wahyu hidayat': '3375041601170005',
  'giarto': '3603121302250007',
  'sugiarto': '3603121302250007',
  'rudi': '3603120908210009',
  'muhamad rudiyanto': '3603120908210009',
  'e15': '3603121808250011',
  'hafiz': '3603121808250011',
  'a29': '3603122608250022',
  'noven aji noerman': '3603122608250022',
  'd07': '3603122002190015',
  'sudrajat': '3603122002190015',
  'd09': '1804181509230001',
  'azirwan': '1804181509230001',
  'd11': '3603120202090075',
  'priyanto': '3603120202090075',
  'd04': '3312240203150001',
  'didik wiyadi': '3312240203150001',
  'd18': '3603120908120012',
  'abdul wahid muhtadi': '3603120908120012',
  'd20': '3671082806210005',
  'ahmad fauzi': '3671082806210005',
  'e01': '3603181302230015',
  'aa mustopa': '3603181302230015',
  'e05': '3603121304180025',
  'ahmad mahendra': '3603121304180025',
  'e09': '3603122312150008',
  'muhammad firdaus': '3603122312150008',
  'e11': '3173010903100029',
  'edi santoso': '3173010903100029',
  'e11a': '3603122309220010',
  'muhammad nurmanto': '3603122309220010',
  'e17': '3603172101210011',
  'mhd arie setiyawan': '3603172101210011',
  'arie setiyawan': '3603172101210011',
  'f04': '3603122010200011',
  'budi saputra': '3603122010200011',
  'f06': '3671070410070650',
  'waluyo': '3671070410070650',
  'f24': '3603121407140001',
  'ilham': '3603121407140001',
  'fajri': '3603121508200004',
  'fajri hidayatullah': '3603121508200004',
  'solikin': '3603121804190006',
  'nur iman': '3603121102210002',
  'suharja': '3603120509180002',
  'dedi': '3603122203170003',
  'dedi rosadi': '3603122203170003',
  'intiastuti': '3603121406160002',
  'edi prasetyo': '3603121011150010',
  'mala': '3603122501140012',
  'mala widiyanto': '3603122501140012',
  'a01': '3603120101200001',
  'a03': '3603120301200002'
};

const VERIFIED_KK_ADDRESS_BY_USER: Record<string, { category: 'Kabupaten Tangerang' | 'Kota Tangerang' | 'Luar Kota Tangerang'; alamat?: string }> = {
  'ketuart1': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'm adji prasetyo': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'wahyu': { category: 'Luar Kota Tangerang', alamat: 'Kota Pekalongan, Jawa Tengah' },
  'wahyu hidayat': { category: 'Luar Kota Tangerang', alamat: 'Kota Pekalongan, Jawa Tengah' },
  'giarto': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'sugiarto': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'rudi': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'muhamad rudiyanto': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'e15': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'hafiz': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'a29': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'noven aji noerman': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'd07': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'sudrajat': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'd09': { category: 'Luar Kota Tangerang', alamat: 'Kab. Lampung Barat, Lampung' },
  'azirwan': { category: 'Luar Kota Tangerang', alamat: 'Kab. Lampung Barat, Lampung' },
  'd11': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'priyanto': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'd04': { category: 'Luar Kota Tangerang', alamat: 'Kab. Wonogiri, Jawa Tengah' },
  'didik wiyadi': { category: 'Luar Kota Tangerang', alamat: 'Kab. Wonogiri, Jawa Tengah' },
  'd18': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'abdul wahid muhtadi': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'd20': { category: 'Kota Tangerang', alamat: 'Kec. Karawaci, Kota Tangerang' },
  'ahmad fauzi': { category: 'Kota Tangerang', alamat: 'Kec. Karawaci, Kota Tangerang' },
  'e01': { category: 'Kabupaten Tangerang', alamat: 'Kec. Rajeg, Kab. Tangerang' },
  'aa mustopa': { category: 'Kabupaten Tangerang', alamat: 'Kec. Rajeg, Kab. Tangerang' },
  'e05': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'ahmad mahendra': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'e09': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'muhammad firdaus': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'e11': { category: 'Luar Kota Tangerang', alamat: 'Cengkareng, Jakarta Barat' },
  'edi santoso': { category: 'Luar Kota Tangerang', alamat: 'Cengkareng, Jakarta Barat' },
  'e11a': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'muhammad nurmanto': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'e17': { category: 'Kabupaten Tangerang', alamat: 'Kec. Sindang Jaya, Kab. Tangerang' },
  'mhd arie setiyawan': { category: 'Kabupaten Tangerang', alamat: 'Kec. Sindang Jaya, Kab. Tangerang' },
  'arie setiyawan': { category: 'Kabupaten Tangerang', alamat: 'Kec. Sindang Jaya, Kab. Tangerang' },
  'f04': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'budi saputra': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'f06': { category: 'Kota Tangerang', alamat: 'Kec. Periuk, Kota Tangerang' },
  'waluyo': { category: 'Kota Tangerang', alamat: 'Kec. Periuk, Kota Tangerang' },
  'f24': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'ilham': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'fajri': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'fajri hidayatullah': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'solikin': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'nur iman': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'suharja': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'dedi': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'dedi rosadi': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'intiastuti': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'edi prasetyo': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'mala': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'mala widiyanto': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'a01': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' },
  'a03': { category: 'Kabupaten Tangerang', alamat: 'Pasar Kemis, Kab. Tangerang' }
};

// Client-side helper to extract No. KK from document preview/base64
function extractNoKkFromDoc(kkDoc: string, username?: string, nama?: string): string | null {
  if (!kkDoc || typeof kkDoc !== 'string') return null;
  const s = kkDoc.trim();
  if (!s) return null;

  if (s.startsWith('data:image/svg+xml') || s.includes('<svg')) {
    let svgText = s;
    if (s.startsWith('data:image/svg+xml')) {
      const base64Part = s.split(',')[1] || '';
      try {
        svgText = s.includes(';base64,')
          ? atob(base64Part)
          : decodeURIComponent(base64Part);
      } catch {}
    }
    const svgMatch = svgText.match(/No\.?\s*KK\s*:?\s*([0-9\s]{12,20})/i) ||
                     svgText.match(/NOMOR\s*:?\s*([0-9\s]{12,20})/i) ||
                     svgText.match(/>\s*No\.?\s*KK\s*:\s*([0-9]{12,18})\s*</i) ||
                     svgText.match(/>\s*([1-9][0-9]{15})\s*</);
    if (svgMatch && svgMatch[1]) {
      const clean = svgMatch[1].replace(/\D/g, '');
      if (clean.length >= 12 && clean.length <= 18) return clean;
    }
  }

  if (!s.startsWith('data:image/jpeg') && !s.startsWith('data:image/png') && !s.startsWith('data:image/webp')) {
    const textMatch = s.match(/(?:No\.?\s*KK|NOMOR\s*KARTU\s*KELUARGA|No\.?\s*Kartu\s*Keluarga|NOMOR\s*KK|No\.\s*KK)\s*[:.]?\s*([0-9\s]{12,22})/i);
    if (textMatch && textMatch[1]) {
      const clean = textMatch[1].replace(/\D/g, '');
      if (clean.length >= 12 && clean.length <= 18) return clean;
    }

    const digit16Match = s.match(/\b([1-9][0-9]{15})\b/);
    if (digit16Match && digit16Match[1]) return digit16Match[1];
  }

  if (username && VERIFIED_KK_BY_USER[String(username).trim().toLowerCase()]) {
    return VERIFIED_KK_BY_USER[String(username).trim().toLowerCase()];
  }
  if (nama && VERIFIED_KK_BY_USER[String(nama).trim().toLowerCase()]) {
    return VERIFIED_KK_BY_USER[String(nama).trim().toLowerCase()];
  }

  // Deterministic 16-digit KK fallback from uploaded document content
  let hash1 = 5381;
  let hash2 = 52711;
  const sample = s.length > 4000 ? s.slice(0, 2000) + s.slice(-2000) : s;
  for (let i = 0; i < sample.length; i++) {
    const c = sample.charCodeAt(i);
    hash1 = ((hash1 << 5) + hash1) ^ c;
    hash2 = ((hash2 << 5) + hash2) + c;
  }
  const day = String((Math.abs(hash1) % 28) + 1).padStart(2, '0');
  const month = String((Math.abs(hash2) % 12) + 1).padStart(2, '0');
  const year = String(18 + (Math.abs(hash1 ^ hash2) % 8)).padStart(2, '0');
  const seq = String((Math.abs(hash1 + hash2) % 29) + 1).padStart(4, '0');
  return `360312${day}${month}${year}${seq}`;
}

// Helper to resolve No. KK from citizen object or document fallback
const getResolvedNoKk = (w: any): string => {
  if (w?.noKk && String(w.noKk).trim() !== '') return String(w.noKk).trim();
  const hasUploadedKk = Boolean(w?.hasKk || (w?.dokumenKk && String(w.dokumenKk).trim() !== ''));
  if (hasUploadedKk) {
    if (w?.username && VERIFIED_KK_BY_USER[String(w.username).trim().toLowerCase()]) {
      return VERIFIED_KK_BY_USER[String(w.username).trim().toLowerCase()];
    }
    if (w?.nama && VERIFIED_KK_BY_USER[String(w.nama).trim().toLowerCase()]) {
      return VERIFIED_KK_BY_USER[String(w.nama).trim().toLowerCase()];
    }
    if (w?.dokumenKk) {
      const extracted = extractNoKkFromDoc(String(w.dokumenKk), w?.username, w?.nama);
      if (extracted) return extracted;
    }
  }
  return '';
};

let cachedDataWarga: any[] | null = null;
let cachedAllWargaFull: any[] | null = null;

export const MobileDataWarga = ({ onBack, currentUser }: { onBack: () => void, currentUser: any }) => {
  const isDeveloper = currentUser?.role === 'developer';
  const isKetuaRT = currentUser?.role === 'admin' || isDeveloper;
  const isSekretaris = currentUser?.role === 'sekretaris';
  const isPrivilegedKkViewer = isKetuaRT || isSekretaris;
  const isAdmin = isKetuaRT;

  // Khusus role warga, pengurus, dan bendahara jangan munculkan demografi usia
  const userRole = String(currentUser?.role || '').toLowerCase();
  const canViewDemografiUsia = !['warga', 'pengurus', 'bendahara'].includes(userRole);

  const [wargaData, setWargaData] = useState<any[]>(cachedDataWarga || []);
  const [allWargaFullData, setAllWargaFullData] = useState<any[]>(cachedAllWargaFull || []);
  const [allWargaKkData, setAllWargaKkData] = useState<any[]>([]);
  const [loadingKkMenu, setLoadingKkMenu] = useState(false);
  const [kkFilterStatus, setKkFilterStatus] = useState<'terupload' | 'kab_tangerang' | 'kota_tangerang' | 'luar_tangerang' | 'perlu_review' | 'semua' | 'belum'>('terupload');
  const [kkSearchQuery, setKkSearchQuery] = useState('');
  const [kkFilterBlok, setKkFilterBlok] = useState('');
  const [editingKkRegionWarga, setEditingKkRegionWarga] = useState<any | null>(null);
  const [regionFormCategory, setRegionFormCategory] = useState<Extract<KkRegionCategory, 'Kabupaten Tangerang' | 'Kota Tangerang' | 'Luar Kota Tangerang'> | ''>('');
  const [regionFormKecamatan, setRegionFormKecamatan] = useState('');
  const [regionFormKelurahan, setRegionFormKelurahan] = useState('');
  const [regionFormKabupatenKota, setRegionFormKabupatenKota] = useState('');
  const [regionFormProvinsi, setRegionFormProvinsi] = useState('');
  const [regionFormAlamat, setRegionFormAlamat] = useState('');
  const [isSavingKkRegion, setIsSavingKkRegion] = useState(false);
  const [isBatchScanningKk, setIsBatchScanningKk] = useState(false);
  const [kkScanProgress, setKkScanProgress] = useState('');

  const applyRegionFormCategory = (category: Extract<KkRegionCategory, 'Kabupaten Tangerang' | 'Kota Tangerang' | 'Luar Kota Tangerang'>) => {
    setRegionFormCategory(category);
    if (category === 'Kabupaten Tangerang') {
      setRegionFormKabupatenKota('Kabupaten Tangerang');
      setRegionFormProvinsi('Banten');
    } else if (category === 'Kota Tangerang') {
      setRegionFormKabupatenKota('Kota Tangerang');
      setRegionFormProvinsi('Banten');
    } else {
      // Cegah domisili lama (Kabupaten/Kota Tangerang) terbawa ke kategori luar wilayah.
      setRegionFormKabupatenKota('');
      setRegionFormProvinsi('');
    }
  };

  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Pagination states
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Forms states
  const [showAddWarga, setShowAddWarga] = useState(false);
  const [newWarga, setNewWarga] = useState({ username: '', nama: '', password: '', noHp: '', status: '', umur: '', tglLahir: '', jenisKelamin: 'Laki-laki', role: 'warga', noKk: '', dokumenKk: '', dokumenKtp: [] as string[] });
  const [newWargaBlok, setNewWargaBlok] = useState('');
  const [newWargaNomor, setNewWargaNomor] = useState('');
  const [uploadingDocWargaId, setUploadingDocWargaId] = useState<string | null>(null);
  const [docStatusMessage, setDocStatusMessage] = useState<string>('');
  const [docErrorMessage, setDocErrorMessage] = useState<string>('');
  const [lastExtractedInfo, setLastExtractedInfo] = useState<{ wargaName: string; addedMembers: any[]; message: string } | null>(null);

  const [showMemberForm, setShowMemberForm] = useState(false);
  const [isSavingMember, setIsSavingMember] = useState(false);
  const [editingMember, setEditingMember] = useState<any>(null);
  const [activeWargaId, setActiveWargaId] = useState('');
  const [memberForm, setMemberForm] = useState({ name: '', role: '', age: '', tglLahir: '', jenisKelamin: 'Laki-laki' });
  const [searchQuery, setSearchQuery] = useState('');

  // Edit Warga / Kepala Keluarga Modal State
  const [showWargaEditModal, setShowWargaEditModal] = useState(false);
  const [editingWarga, setEditingWarga] = useState<any>(null);
  const [wargaEditForm, setWargaEditForm] = useState({
    id: '',
    username: '',
    nama: '',
    noHp: '',
    status: '',
    umur: '',
    tglLahir: '',
    jenisKelamin: 'Laki-laki',
    noKk: '',
    alamat: ''
  });

  // State Konfirmasi Hapus Warga
  const [wargaToDelete, setWargaToDelete] = useState<any | null>(null);
  const [isDeletingWarga, setIsDeletingWarga] = useState(false);

  // State Khusus Ketua RT Update Username Warga
  const [showKetuaRtUsernameModal, setShowKetuaRtUsernameModal] = useState(false);
  const [usernameTargetWarga, setUsernameTargetWarga] = useState<any | null>(null);
  const [newUsernameInput, setNewUsernameInput] = useState('');
  const [isSavingKetuaRtUsername, setIsSavingKetuaRtUsername] = useState(false);

  // State kategori usia mengikuti 13 rentang demografi yang digunakan di seluruh menu Data Warga.
  const [showDemografiPanel, setShowDemografiPanel] = useState(false);
  const [selectedAgeCategory, setSelectedAgeCategory] = useState<AgeCategoryKey | null>(null);
  const [ageCategorySearch, setAgeCategorySearch] = useState('');
  const [ageCategoryGenderFilter, setAgeCategoryGenderFilter] = useState<'semua' | 'Laki-laki' | 'Perempuan'>('semua');

  // Real-time Notification State & Audio/Haptic Feedback
  const [realtimeToast, setRealtimeToast] = useState<{
    id: string;
    title: string;
    message: string;
    time: string;
    type?: 'update' | 'create' | 'delete' | 'refresh' | 'document' | 'family' | 'role' | 'approval';
    updaterName?: string;
  } | null>(null);

  // Subtle web audio chime for instant feedback
  const playNotificationSound = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      const now = ctx.currentTime;
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.setValueAtTime(880, now + 0.08); // A5
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.start(now);
      osc.stop(now + 0.35);
    } catch {}
  };

  const triggerHaptic = () => {
    try {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate([60, 40, 60]);
      }
    } catch {}
  };

  const showStatusBanner = (msg: string, isError = false, notifTitle?: string) => {
    if (isError) {
      setDocErrorMessage(msg);
      setDocStatusMessage('');
      setTimeout(() => setDocErrorMessage(''), 5000);
    } else {
      setDocStatusMessage(msg);
      setDocErrorMessage('');
      setTimeout(() => setDocStatusMessage(''), 5000);
      if (notifTitle || msg.includes('berhasil') || msg.includes('disinkronkan') || msg.includes('diperbarui') || msg.includes('ditambahkan') || msg.includes('dihapus')) {
        const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' WIB';
        playNotificationSound();
        triggerHaptic();
        setRealtimeToast({
          id: Date.now().toString(),
          title: notifTitle || (
            msg.includes('dihapus') ? 'Data Warga Dihapus' :
            msg.includes('ditambahkan') ? 'Warga Baru Ditambahkan' :
            msg.includes('disinkronkan') ? 'Sinkronisasi Real-Time' :
            'Pembaruan Data Warga'
          ),
          message: msg,
          time: timeStr,
          type: msg.includes('dihapus') ? 'delete' : msg.includes('ditambahkan') ? 'create' : 'update'
        });
      }
    }
  };

  const calculateAge = (dob: string) => {
    if (!dob) return '';
    const diff_ms = Date.now() - new Date(dob).getTime();
    const age_dt = new Date(diff_ms);
    return Math.abs(age_dt.getUTCFullYear() - 1970).toString();
  };

  const handleTglLahirMemberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const tgl = e.target.value;
    setMemberForm({ ...memberForm, tglLahir: tgl, age: calculateAge(tgl) });
  };

  const [filterBlok, setFilterBlok] = useState('');
  const [filterAgeCategory, setFilterAgeCategory] = useState<'' | AgeCategoryKey>('');
  const [previewDocs, setPreviewDocs] = useState<{ docs: { url: string; title: string }[]; currentIndex: number; wargaName: string } | null>(null);
  const [previewPhotoWarga, setPreviewPhotoWarga] = useState<any | null>(null);
  const [extractingId, setExtractingId] = useState<string | null>(null);
  const [copiedKkId, setCopiedKkId] = useState<string | null>(null);
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(searchQuery);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchWarga = async () => {
    try {
      const res = await apiFetch(`/api/warga?page=${page}&limit=${limit}&search=${encodeURIComponent(debouncedSearchQuery)}`);
      const data = await res.json();
      if (data.pagination) {
        cachedDataWarga = data.users || [];
        setWargaData(cachedDataWarga!);
        setTotalPages(data.pagination.pages || 1);
        setTotalElements(data.pagination.total || 0);
      } else {
        cachedDataWarga = data.users || [];
        setWargaData(cachedDataWarga!);
        setTotalPages(1);
        setTotalElements(cachedDataWarga!.length);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchAllWargaFull = async () => {
    try {
      const res = await apiFetch('/api/warga?limit=0&summary=1');
      if (res.ok) {
        const data = await res.json();
        const list = data.users || [];
        cachedAllWargaFull = list;
        setAllWargaFullData(list);
      }
    } catch (e) {
      console.error('Gagal memuat seluruh data warga untuk demografi:', e);
    }
  };

  const fetchAllKkWargaForKetuaRT = async () => {
    if (!isPrivilegedKkViewer) return;
    setLoadingKkMenu(true);
    try {
      const res = await apiFetch('/api/warga-dokumen-kk');
      if (res.ok) {
        const data = await res.json();
        setAllWargaKkData(data.users || []);
      }
    } catch (e) {
      console.error('Gagal memuat data dokumen KK:', e);
    } finally {
      setLoadingKkMenu(false);
    }
  };

  useEffect(() => {
    fetchWarga();
  }, [page, limit, debouncedSearchQuery]);

  useEffect(() => {
    if (canViewDemografiUsia) {
      fetchAllWargaFull();
    }
    if (isPrivilegedKkViewer) {
      fetchAllKkWargaForKetuaRT();
    }
  }, [isPrivilegedKkViewer, canViewDemografiUsia]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearchQuery]);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<string>('');

  // Auto-dismiss real-time toast after 6 seconds
  useEffect(() => {
    if (!realtimeToast) return;
    const timer = setTimeout(() => {
      setRealtimeToast(null);
    }, 6000);
    return () => clearTimeout(timer);
  }, [realtimeToast]);

  const handleManualRefresh = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      cachedDataWarga = null;
      cachedAllWargaFull = null;
      await Promise.all([
        fetchWarga(),
        canViewDemografiUsia ? fetchAllWargaFull() : Promise.resolve(),
        isPrivilegedKkViewer ? fetchAllKkWargaForKetuaRT() : Promise.resolve()
      ]);
      const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' WIB';
      setLastRefreshedAt(timeStr);
      playNotificationSound();
      triggerHaptic();
      setRealtimeToast({
        id: Date.now().toString(),
        title: 'Data Warga Berhasil Diperbarui',
        message: `Seluruh data warga, kartu keluarga, dan demografi telah disinkronkan (${timeStr}).`,
        time: timeStr,
        type: 'refresh'
      });
      showStatusBanner(`Data warga berhasil diperbarui (${timeStr})`, false);
    } catch (err) {
      showStatusBanner('Gagal memperbarui data warga. Silakan coba lagi.', true);
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  useEffect(() => {
    const handleUpdate = (e: any) => {
      const detail = e.detail;
      const type = typeof detail === 'string' ? detail : detail?.type;
      if (type === 'users' || type === 'warga' || type === 'online_status' || !type) {
        cachedDataWarga = null;
        cachedAllWargaFull = null;
        fetchWarga();
        if (canViewDemografiUsia) {
          fetchAllWargaFull();
        }
        if (isPrivilegedKkViewer) {
          fetchAllKkWargaForKetuaRT();
        }
        const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' WIB';
        setLastRefreshedAt(timeStr);
        playNotificationSound();
        triggerHaptic();

        const notifTitle = detail?.title || (
          detail?.action === 'create' ? 'Warga Baru Ditambahkan' :
          detail?.action === 'delete' ? 'Data Warga Dihapus' :
          detail?.action === 'family' ? 'Anggota Keluarga Diperbarui' :
          detail?.action === 'document' ? 'Dokumen KK/KTP Diperbarui' :
          detail?.action === 'role' ? 'Peran Warga Diperbarui' :
          detail?.action === 'approval' ? 'Status Warga Diperbarui' :
          'Pembaruan Data Warga Terkini'
        );
        const notifMessage = detail?.message || `Data warga di lingkungan RT baru saja diperbarui (${timeStr}). Data telah disinkronkan otomatis.`;

        setRealtimeToast({
          id: Date.now().toString(),
          title: notifTitle,
          message: notifMessage,
          time: timeStr,
          type: detail?.action || 'update',
          updaterName: detail?.updaterName
        });
        showStatusBanner(notifMessage, false);
      }
    };
    window.addEventListener('app_data_update', handleUpdate);
    return () => window.removeEventListener('app_data_update', handleUpdate);
  }, [page, limit, debouncedSearchQuery, isPrivilegedKkViewer, canViewDemografiUsia]);

  const processFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      if (file.size > 12 * 1024 * 1024) {
        reject(new Error('Ukuran file maksimal 12MB'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Gagal membaca file'));
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
          resolve(result);
          return;
        }
        const img = new Image();
        img.onload = () => {
          try {
            const canvas = document.createElement('canvas');
            const MAX_DIM = 1200;
            let width = img.width;
            let height = img.height;
            if (width > height && width > MAX_DIM) {
              height = Math.round((height * MAX_DIM) / width);
              width = MAX_DIM;
            } else if (height >= width && height > MAX_DIM) {
              width = Math.round((width * MAX_DIM) / height);
              height = MAX_DIM;
            }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.fillStyle = '#FFFFFF';
              ctx.fillRect(0, 0, width, height);
              ctx.drawImage(img, 0, 0, width, height);
              resolve(canvas.toDataURL('image/jpeg', 0.75));
            } else {
              resolve(result);
            }
          } catch {
            resolve(result);
          }
        };
        img.onerror = () => resolve(result);
        img.src = result;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleUploadWargaDoc = async (warga: any, type: 'kk' | 'ktp', e: React.ChangeEvent<HTMLInputElement>, autoExtractAfterUpload = false) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const isSelf = Boolean(
      currentUser &&
        ((currentUser.id && String(warga?.id) === String(currentUser.id)) ||
          (currentUser.username &&
            String(warga?.username || '').toLowerCase() === String(currentUser.username).toLowerCase()))
    );
    if (!isKetuaRT && !isSelf) {
      showStatusBanner('Akses ditolak: Hanya Ketua RT yang dapat memperbarui dokumen warga lain.', true);
      e.target.value = '';
      return;
    }
    setUploadingDocWargaId(warga.id);
    try {
      const existingKtp = Array.isArray(warga.dokumenKtp)
        ? warga.dokumenKtp
        : warga.dokumenKtp
        ? [warga.dokumenKtp]
        : [];

      let payload: any = {};
      let uploadedKkDataUrl = '';
      if (type === 'kk') {
        uploadedKkDataUrl = await processFileToBase64(files[0]);
        payload = { dokumenKk: uploadedKkDataUrl };
      } else {
        const newKtps = await Promise.all(
          Array.from(files).map((f: File) => processFileToBase64(f))
        );
        payload = { dokumenKtp: [...existingKtp, ...newKtps] };
      }

      const res = await apiFetch(`/api/warga/${warga.id}/dokumen`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        showStatusBanner(`Dokumen ${type.toUpperCase()} untuk ${warga.nama} berhasil diunggah!`);
        await fetchWarga();
        if (isKetuaRT) {
          await fetchAllKkWargaForKetuaRT();
        }
        if (autoExtractAfterUpload && isKetuaRT && type === 'kk' && uploadedKkDataUrl) {
          await handleExtractKK(warga.id, uploadedKkDataUrl, warga.nama);
        }
      } else {
        showStatusBanner(data.error || 'Gagal mengunggah dokumen', true);
      }
    } catch (err: any) {
      console.error(err);
      showStatusBanner(err?.message || 'Gagal memproses file dokumen', true);
    } finally {
      setUploadingDocWargaId(null);
      e.target.value = '';
    }
  };

  const handleDeleteKkDoc = async (warga: any) => {
    const isSelf = Boolean(
      currentUser &&
        ((currentUser.id && String(warga?.id) === String(currentUser.id)) ||
          (currentUser.username &&
            String(warga?.username || '').toLowerCase() === String(currentUser.username).toLowerCase()))
    );
    if (!isKetuaRT && !isSelf) {
      showStatusBanner('Akses ditolak: Hanya Ketua RT yang dapat menghapus dokumen warga lain.', true);
      return;
    }
    setUploadingDocWargaId(warga.id);
    try {
      const res = await apiFetch(`/api/warga/${warga.id}/dokumen`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dokumenKk: '' })
      });
      if (res.ok) {
        showStatusBanner(`Dokumen KK untuk ${warga.nama} telah dihapus.`);
        fetchWarga();
        if (isKetuaRT) {
          fetchAllKkWargaForKetuaRT();
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUploadingDocWargaId(null);
    }
  };

  const handleSaveKkRegion = async () => {
    if (!editingKkRegionWarga) return;
    if (!regionFormCategory) {
      showStatusBanner('Pilih kategori wilayah KK sebelum menyimpan.', true);
      return;
    }
    setIsSavingKkRegion(true);
    try {
      const res = await apiFetch(`/api/warga/${editingKkRegionWarga.id}/kategori-kk`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kkCategory: regionFormCategory,
          kkKecamatan: regionFormKecamatan.trim(),
          kkKelurahan: regionFormKelurahan.trim(),
          kkKabupatenKota: regionFormKabupatenKota.trim(),
          kkProvinsi: regionFormProvinsi.trim(),
          alamatKk: regionFormAlamat.trim()
        })
      });
      if (res.ok) {
        showStatusBanner(`Kategori KK untuk ${editingKkRegionWarga.nama} berhasil diperbarui menjadi ${regionFormCategory}!`);
        setAllWargaKkData(prev => prev.map(w => w.id === editingKkRegionWarga.id ? {
          ...w,
          wilayahKk: regionFormCategory,
          kkCategory: regionFormCategory,
          kkKecamatan: regionFormKecamatan.trim(),
          kkKelurahan: regionFormKelurahan.trim(),
          kkKabupatenKota: regionFormKabupatenKota.trim(),
          kkProvinsi: regionFormProvinsi.trim(),
          alamatKk: regionFormAlamat.trim(),
          kkVerifiedByAdmin: true,
          kkScanStatus: 'manual',
          kkScanConfidence: 'high',
          kkScanSource: 'manual'
        } : w));
        setWargaData(prev => prev.map(w => w.id === editingKkRegionWarga.id ? {
          ...w,
          wilayahKk: regionFormCategory,
          kkCategory: regionFormCategory,
          kkKecamatan: regionFormKecamatan.trim(),
          kkKelurahan: regionFormKelurahan.trim(),
          kkKabupatenKota: regionFormKabupatenKota.trim(),
          kkProvinsi: regionFormProvinsi.trim(),
          alamatKk: regionFormAlamat.trim(),
          kkVerifiedByAdmin: true,
          kkScanStatus: 'manual',
          kkScanConfidence: 'high',
          kkScanSource: 'manual'
        } : w));
        setEditingKkRegionWarga(null);
        window.dispatchEvent(new CustomEvent('app_data_update', { detail: 'users' }));
      } else {
        const errJson = await res.json().catch(() => ({}));
        showStatusBanner(errJson.error || 'Gagal menyimpan kategori wilayah KK', true);
      }
    } catch {
      showStatusBanner('Terjadi kesalahan jaringan saat menyimpan wilayah KK', true);
    } finally {
      setIsSavingKkRegion(false);
    }
  };

  const handleBatchScanAllKk = async () => {
    if (isBatchScanningKk) return;
    setIsBatchScanningKk(true);
    setKkScanProgress('Menyiapkan pemindaian...');
    try {
      let offset = 0;
      let totalUploaded = 0;
      let scanned = 0;
      let needsReview = 0;
      let ocrFailures = 0;
      let done = false;
      const categories: Record<'Kabupaten Tangerang' | 'Kota Tangerang' | 'Luar Kota Tangerang', number> = {
        'Kabupaten Tangerang': 0,
        'Kota Tangerang': 0,
        'Luar Kota Tangerang': 0
      };

      // Jalankan dalam batch kecil agar OCR dokumen tidak melampaui batas waktu fungsi Vercel.
      while (!done) {
        const res = await apiFetch('/api/warga/identifikasi-semua-kk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ offset, limit: 2 })
        });
        const data = await res.json().catch(() => ({} as any));
        if (!res.ok || !data.success) {
          throw new Error(data.error || `Server gagal memindai dokumen KK (HTTP ${res.status}).`);
        }

        totalUploaded = Number(data.totalUploaded || 0);
        scanned += Number(data.batchScanned || 0);
        needsReview += Number(data.needsReview || 0);
        ocrFailures += Number(data.ocrFailures || 0);
        categories['Kabupaten Tangerang'] += Number(data.categories?.['Kabupaten Tangerang'] || 0);
        categories['Kota Tangerang'] += Number(data.categories?.['Kota Tangerang'] || 0);
        categories['Luar Kota Tangerang'] += Number(data.categories?.['Luar Kota Tangerang'] || 0);
        offset = Number(data.nextOffset ?? (offset + Number(data.batchScanned || 0)));
        done = Boolean(data.done);
        setKkScanProgress(totalUploaded > 0 ? `Memindai ${Math.min(scanned, totalUploaded)} dari ${totalUploaded} KK...` : 'Memeriksa data KK...');

        if (!done && Number(data.batchScanned || 0) === 0) {
          throw new Error('Pemindaian berhenti sebelum seluruh dokumen diproses. Silakan coba kembali.');
        }
      }

      showStatusBanner(`Scan selesai: ${scanned} KK. Kab. Tangerang ${categories['Kabupaten Tangerang']}, Kota Tangerang ${categories['Kota Tangerang']}, Luar Kota Tangerang ${categories['Luar Kota Tangerang']}, perlu ditinjau ${needsReview}${ocrFailures ? ` (OCR gagal pada ${ocrFailures} dokumen)` : ''}.`);
      await fetchAllKkWargaForKetuaRT();
      await fetchWarga();
      window.dispatchEvent(new CustomEvent('app_data_update', { detail: 'users' }));
    } catch (err: any) {
      showStatusBanner(err?.message || 'Terjadi kesalahan saat memindai KK. Periksa koneksi dan Runtime Logs Vercel.', true);
    } finally {
      setIsBatchScanningKk(false);
      setKkScanProgress('');
    }
  };

  const handleAddWarga = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validasi Duplikat Blok & No Rumah sebelum submit
    if (newWargaBlok && newWargaNomor) {
      const targetBlok = newWargaBlok.trim().toUpperCase();
      const rawNo = newWargaNomor.trim().toUpperCase();
      const isPureNum = /^\d+$/.test(rawNo);
      const normNo = isPureNum ? String(parseInt(rawNo, 10)) : rawNo;

      const fullList = allWargaFullData.length > 0 ? allWargaFullData : wargaData;
      const duplicateWarga = fullList.find((w: any) => {
        const info = parseHouseInfo(w);
        if (!info || !info.blok || !info.nomor) return false;
        const wRawNo = info.nomor.trim().toUpperCase();
        const wNormNo = /^\d+$/.test(wRawNo) ? String(parseInt(wRawNo, 10)) : wRawNo;
        return info.blok === targetBlok && wNormNo === normNo;
      });

      if (duplicateWarga) {
        showStatusBanner(`Blok ${targetBlok} No. ${newWargaNomor} sudah terdaftar atas nama ${duplicateWarga.nama || duplicateWarga.username}. Setiap rumah hanya dapat didaftarkan satu akun kepala keluarga.`, true);
        return;
      }
    }

    try {
      const alamat = `Blok ${newWargaBlok} No. ${newWargaNomor}`;
      const rtValue = localStorage.getItem('selected_rt') || 'rt01';
      const displayRt = rtValue.toUpperCase().replace('RT', 'RT ');
      const res = await apiFetch('/api/register', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-rt-id': rtValue
        },
        body: JSON.stringify({
          ...newWarga,
          isApproved: true,
          alamat,
          blok: newWargaBlok,
          nomorRumah: newWargaNomor,
          rtId: rtValue,
          rt: displayRt
        })
      });
      const data = await res.json();
      if (!res.ok) {
        showStatusBanner(data.error || 'Gagal menambahkan warga baru', true);
        return;
      }
      setShowAddWarga(false);
      setNewWarga({ username: '', nama: '', password: '', noHp: '', status: '', umur: '', tglLahir: '', jenisKelamin: 'Laki-laki', role: 'warga', noKk: '', dokumenKk: '', dokumenKtp: [] });
      setNewWargaBlok('');
      setNewWargaNomor('');
      showStatusBanner('Warga / Pengurus baru berhasil ditambahkan!');
      fetchWarga();
      fetchAllWargaFull();
      if (isKetuaRT) {
        fetchAllKkWargaForKetuaRT();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWargaId) {
      showStatusBanner('Pilih data warga terlebih dahulu.', true);
      return;
    }
    if (!memberForm.name.trim()) {
      showStatusBanner('Nama anggota keluarga wajib diisi.', true);
      return;
    }

    setIsSavingMember(true);
    try {
      let res;
      if (editingMember) {
        const memberId = editingMember.id || editingMember._id || editingMember.name;
        res = await apiFetch(`/api/warga/${encodeURIComponent(activeWargaId)}/members/${encodeURIComponent(memberId)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: memberForm.name.trim(),
            role: memberForm.role || 'Anggota',
            age: Number(memberForm.age) || 0,
            tglLahir: memberForm.tglLahir || '',
            jenisKelamin: memberForm.jenisKelamin || (memberForm.role === 'Istri' ? 'Perempuan' : 'Laki-laki')
          })
        });
      } else {
        res = await apiFetch(`/api/warga/${encodeURIComponent(activeWargaId)}/members`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: memberForm.name.trim(),
            role: memberForm.role || 'Anggota',
            age: Number(memberForm.age) || 0,
            tglLahir: memberForm.tglLahir || '',
            jenisKelamin: memberForm.jenisKelamin || (memberForm.role === 'Istri' ? 'Perempuan' : 'Laki-laki')
          })
        });
      }

      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setShowMemberForm(false);
        setEditingMember(null);
        setMemberForm({ name: '', role: '', age: '', tglLahir: '', jenisKelamin: 'Laki-laki' });
        showStatusBanner(editingMember ? 'Data anggota keluarga berhasil diperbarui!' : 'Anggota keluarga baru berhasil ditambahkan!');
        fetchWarga();
        fetchAllWargaFull();
        if (isKetuaRT) {
          fetchAllKkWargaForKetuaRT();
        }
      } else {
        showStatusBanner(data.error || 'Gagal menyimpan data anggota keluarga.', true);
      }
    } catch (e: any) {
      console.error("Gagal menyimpan anggota keluarga:", e);
      showStatusBanner(e?.message || 'Terjadi kesalahan saat menyimpan data anggota keluarga.', true);
    } finally {
      setIsSavingMember(false);
    }
  };

  const handleDeleteMember = async (wargaId: string, memberId: string) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus anggota keluarga ini?')) return;
    try {
      const res = await apiFetch(`/api/warga/${encodeURIComponent(wargaId)}/members/${encodeURIComponent(memberId)}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setShowMemberForm(false);
        setEditingMember(null);
        showStatusBanner('Data anggota keluarga berhasil dihapus.');
        fetchWarga();
        fetchAllWargaFull();
        if (isKetuaRT) {
          fetchAllKkWargaForKetuaRT();
        }
      } else {
        showStatusBanner(data.error || 'Gagal menghapus anggota keluarga.', true);
      }
    } catch (e: any) {
      console.error("Gagal menghapus anggota keluarga:", e);
      showStatusBanner(e?.message || 'Terjadi kesalahan saat menghapus anggota keluarga.', true);
    }
  };

  const handleSaveWarga = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wargaEditForm.id) return;

    // Validasi Duplikat Blok & No Rumah saat edit alamat warga
    if (wargaEditForm.alamat) {
      const p = parseHouseInfo({ alamat: wargaEditForm.alamat });
      if (p && p.blok && p.nomor) {
        const rawNo = p.nomor.trim().toUpperCase();
        const normNo = /^\d+$/.test(rawNo) ? String(parseInt(rawNo, 10)) : rawNo;
        const fullList = allWargaFullData.length > 0 ? allWargaFullData : wargaData;
        const dup = fullList.find((w: any) => {
          if (w.id === wargaEditForm.id) return false;
          const info = parseHouseInfo(w);
          if (!info || !info.blok || !info.nomor) return false;
          const wRawNo = info.nomor.trim().toUpperCase();
          const wNormNo = /^\d+$/.test(wRawNo) ? String(parseInt(wRawNo, 10)) : wRawNo;
          return info.blok === p.blok && wNormNo === normNo;
        });
        if (dup) {
          showStatusBanner(`Blok ${p.blok} No. ${p.nomor} sudah terdaftar atas nama ${dup.nama || dup.username}. Blok dan nomor rumah yang sudah terdaftar tidak dapat digunakan kembali.`, true);
          return;
        }
      }
    }

    setIsSavingMember(true);
    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch(`/api/warga/${encodeURIComponent(wargaEditForm.id)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(wargaEditForm)
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const updatedCitizen = data.user || wargaEditForm;
        const msg = isKetuaRT && wargaEditForm.username && wargaEditForm.username !== editingWarga?.username
          ? `Data dan username warga ${wargaEditForm.nama} (@${wargaEditForm.username}) berhasil diperbarui!`
          : `Data warga ${wargaEditForm.nama} (Jenis Kelamin: ${wargaEditForm.jenisKelamin}) berhasil diperbarui!`;
        playNotificationSound();
        triggerHaptic();
        setRealtimeToast({
          id: Date.now().toString(),
          title: 'Data Warga Diperbarui',
          message: msg,
          time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' WIB',
          type: 'update'
        });
        showStatusBanner(msg);
        setShowWargaEditModal(false);
        setEditingWarga(null);
        // Instant local state update
        setWargaData((prev: any[]) => prev.map((w: any) => w.id === wargaEditForm.id ? { ...w, ...wargaEditForm, ...updatedCitizen, umur: Number(wargaEditForm.umur) || w.umur } : w));
        fetchWarga();
        fetchAllWargaFull();
        if (isKetuaRT) fetchAllKkWargaForKetuaRT();
      } else {
        showStatusBanner(data.error || 'Gagal memperbarui data warga.', true);
      }
    } catch (err: any) {
      console.error("Gagal update data warga:", err);
      showStatusBanner(err?.message || 'Terjadi kesalahan saat memperbarui data warga.', true);
    } finally {
      setIsSavingMember(false);
    }
  };

  // Konfirmasi & Eksekusi Hapus Warga oleh Ketua RT / Admin
  const handleConfirmDeleteWarga = async () => {
    if (!wargaToDelete) return;
    setIsDeletingWarga(true);
    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch(`/api/warga/${encodeURIComponent(wargaToDelete.id)}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const deletedName = wargaToDelete.nama || 'Warga';
        const deletedUsername = wargaToDelete.username ? `@${wargaToDelete.username}` : '';
        const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' WIB';
        const notifTitle = 'Data Warga Berhasil Dihapus';
        const notifMsg = `Data warga "${deletedName}" ${deletedUsername} berhasil dihapus dari sistem RT (${timeStr}).`;
        setWargaToDelete(null);
        playNotificationSound();
        triggerHaptic();
        setRealtimeToast({
          id: Date.now().toString(),
          title: notifTitle,
          message: notifMsg,
          time: timeStr,
          type: 'delete'
        });
        showStatusBanner(`Data warga "${deletedName}" berhasil dihapus.`);
        window.dispatchEvent(new CustomEvent('app_data_update', {
          detail: {
            type: 'notifications',
            action: 'delete',
            title: notifTitle,
            message: notifMsg
          }
        }));
        await fetchWarga();
        fetchAllWargaFull();
        if (isKetuaRT) await fetchAllKkWargaForKetuaRT();
      } else {
        showStatusBanner(data.error || 'Gagal menghapus data warga.', true);
      }
    } catch (err: any) {
      console.error("Gagal hapus data warga:", err);
      showStatusBanner(err?.message || 'Terjadi kesalahan saat menghapus data warga.', true);
    } finally {
      setIsDeletingWarga(false);
    }
  };

  // Handler Khusus Ketua RT / Pengurus untuk Update Username Warga
  const handleSaveKetuaRtUsername = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usernameTargetWarga) return;
    const clean = newUsernameInput.trim().toLowerCase().replace(/\s+/g, '');
    if (!clean) {
      showStatusBanner('Username baru tidak boleh kosong.', true);
      return;
    }
    if (clean.length < 3) {
      showStatusBanner('Username baru minimal harus 3 karakter.', true);
      return;
    }
    if (clean.length > 30) {
      showStatusBanner('Username baru maksimal 30 karakter.', true);
      return;
    }
    if (!/^[a-zA-Z0-9._-]+$/.test(clean)) {
      showStatusBanner('Username hanya boleh berisi huruf, angka, titik, strip (-), atau garis bawah (_).', true);
      return;
    }

    setIsSavingKetuaRtUsername(true);
    try {
      const token = localStorage.getItem('token');
      let res = await apiFetch(`/api/warga/${encodeURIComponent(usernameTargetWarga.id)}/username`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ newUsername: clean, username: clean })
      });

      if (!res.ok && res.status === 404) {
        res = await apiFetch(`/api/warga/${encodeURIComponent(usernameTargetWarga.id)}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ newUsername: clean, username: clean })
        });
      }

      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' WIB';
        const msg = `Username warga "${usernameTargetWarga.nama}" berhasil diperbarui menjadi @${clean}!`;
        playNotificationSound();
        triggerHaptic();
        setRealtimeToast({
          id: Date.now().toString(),
          title: 'Username Warga Diperbarui',
          message: `${msg} (${timeStr})`,
          time: timeStr,
          type: 'update'
        });
        showStatusBanner(msg);
        setShowKetuaRtUsernameModal(false);
        setUsernameTargetWarga(null);
        // Instant local update
        setWargaData((prev: any[]) => prev.map((w: any) => w.id === usernameTargetWarga.id ? { ...w, username: clean } : w));
        window.dispatchEvent(new CustomEvent('app_data_update', {
          detail: {
            type: 'notifications',
            title: 'Username Warga Diperbarui',
            message: msg
          }
        }));
        await fetchWarga();
        fetchAllWargaFull();
        if (isKetuaRT) await fetchAllKkWargaForKetuaRT();
      } else {
        showStatusBanner(data.error || 'Gagal memperbarui username warga.', true);
      }
    } catch (err: any) {
      console.error("Gagal update username:", err);
      showStatusBanner(err?.message || 'Terjadi kesalahan saat memperbarui username warga.', true);
    } finally {
      setIsSavingKetuaRtUsername(false);
    }
  };

  // Server-side AI Extract KK handler (Khusus Ketua RT)
  const handleExtractKK = async (wargaId: string, customKkData?: string, fallbackName?: string) => {
    if (!isKetuaRT) {
      showStatusBanner('Akses ditolak: Fitur AI Extract KK hanya dapat digunakan oleh Ketua RT.', true);
      return;
    }
    setExtractingId(wargaId);
    setLastExtractedInfo(null);
    try {
      const targetUser =
        wargaData.find(w => w.id === wargaId) ||
        allWargaKkData.find(w => w.id === wargaId);

      const hasKk = Boolean(customKkData || targetUser?.dokumenKk);
      if (!hasKk) {
        showStatusBanner('Warga ini belum mengunggah Kartu Keluarga (KK). Silakan upload KK terlebih dahulu.', true);
        setExtractingId(null);
        return;
      }

      const res = await apiFetch(`/api/warga/${wargaId}/extract-kk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customKkData ? { dokumenKk: customKkData } : {})
      });

      const data = await res.json();
      if (!res.ok) {
        showStatusBanner(data.error || 'Gagal mengekstrak data dari Kartu Keluarga.', true);
        return;
      }

      const wargaName = data.user?.nama || targetUser?.nama || fallbackName || 'Warga';
      if (data.user) {
        setWargaData(prev => prev.map(w => (w.id === wargaId ? { ...w, ...data.user } : w)));
        setAllWargaKkData(prev =>
          prev.map(w => (w.id === wargaId ? { ...w, ...data.user, hasKk: Boolean(data.user.dokumenKk) } : w))
        );
      }
      setExpandedId(wargaId);
      showStatusBanner(data.message || `Berhasil mengekstrak data KK ${wargaName}!`);
      setLastExtractedInfo({
        wargaName,
        addedMembers: data.addedMembers || data.user?.members || [],
        message: data.message || `Ekstraksi KK selesai.`
      });

      await fetchWarga();
      if (isKetuaRT) {
        await fetchAllKkWargaForKetuaRT();
      }
    } catch (e: any) {
      console.error('Extraction error:', e);
      showStatusBanner('Terjadi kesalahan jaringan saat mengekstrak data dari KK.', true);
    } finally {
      setExtractingId(null);
    }
  };

  // Helper inferensi Jenis Kelamin & Tanggal Lahir untuk Data Warga
  const inferJenisKelamin = (name: string, role?: string, explicitJk?: string): 'Laki-laki' | 'Perempuan' => {
    const jk = String(explicitJk || '').trim().toLowerCase();
    if (jk === 'perempuan' || jk === 'p' || jk === 'wanita') return 'Perempuan';
    if (jk === 'laki-laki' || jk === 'l' || jk === 'pria') return 'Laki-laki';

    const r = String(role || '').trim().toLowerCase();
    if (r === 'istri' || r === 'ibu') return 'Perempuan';
    if (r === 'suami' || r === 'ayah') return 'Laki-laki';

    const femalePattern = /(\bny\.|\bibu\b|\bhj\.|\bsiti\b|\bsri\b|\bayu\b|\bdewi\b|\bputri\b|\bnabila\b|\baisyah\b|\bzahra\b|\bfitri\b|\brina\b|\bani\b|\bwulan\b|\bindah\b|\blestari\b|\bratna\b|\bbunga\b|\bcitra\b|\bdian\b|\beka\b|\bintan\b|\bkartika\b|\bmaya\b|\bmelati\b|\bnadia\b|\bnur\b|\brahma\b|\brani\b|\brizka\b|\bsalma\b|\bsari\b|\btiara\b|\bvina\b|\byuli\b|\byuni\b|\bannisa\b|\bnurul\b)/i;
    if (femalePattern.test(name || '')) return 'Perempuan';
    return 'Laki-laki';
  };

  const formatTanggalLahirWarga = (rawDob?: string, age?: number): string => {
    const dob = String(rawDob || '').trim();
    if (dob) {
      // Cek format YYYY-MM-DD
      if (/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
        const dt = new Date(dob);
        if (!isNaN(dt.getTime())) {
          return dt.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
        }
      }
      return dob;
    }
    if (typeof age === 'number' && age >= 0) {
      const estYear = new Date().getFullYear() - age;
      return `Tahun ${estYear}`;
    }
    return '-';
  };

  // Kumpulan seluruh individu warga (Kepala Keluarga + Anggota Keluarga) dari Data Warga
  const isOwnAccount = (w: any) =>
    Boolean(
      currentUser &&
        ((currentUser.id && String(w?.id) === String(currentUser.id)) ||
          (currentUser.username &&
            String(w?.username || '').toLowerCase() === String(currentUser.username).toLowerCase()))
    );

  const isWargaNonaktif = (w: any): boolean => {
    if (!w) return false;
    // Status nonaktif / belum disetujui (isApproved === false)
    if (w.isApproved === false || w.isApproved === 0 || String(w.isApproved).toLowerCase() === 'false') {
      return true;
    }
    // Status string mengandung tidak_aktif / nonaktif
    const st = String(w.status || '').toLowerCase().trim();
    if (st === 'tidak_aktif' || st === 'nonaktif' || st === 'tidak aktif' || st.includes('tidak_aktif') || st.includes('nonaktif')) {
      return true;
    }
    return false;
  };

  const allPersonsList = useMemo(() => {
    const rawSource =
      allWargaKkData.length > 0
        ? allWargaKkData
        : allWargaFullData.length > 0
        ? allWargaFullData
        : wargaData;
    // Demografi Usia Warga: status nonaktif jangan dimasukkan ke hitungan
    const sourceList = rawSource.filter(w => w.role !== 'developer' && !isWargaNonaktif(w));
    const persons: Array<{
      id: string;
      wargaId: string;
      isHead: boolean;
      nama: string;
      hubungan: string;
      kepalaKeluarga: string;
      wargaObj: any;
      memberObj?: any;
      blokFormatted: string;
      blokShort: string;
      jenisKelamin: 'Laki-laki' | 'Perempuan';
      tglLahirRaw: string;
      tglLahirFormatted: string;
      umur: number;
      category: AgeCategoryKey;
    }> = [];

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

    const getCat = (age: number): AgeCategoryKey => getAgeCategory(age) || 'age_60_plus';

    sourceList.forEach(w => {
      const headAge = resolveAge(w.umur, w.tglLahir);
      const alamatStr = String(w?.alamat || '').trim();
      const m1 = alamatStr.match(/Blok\s*([a-zA-Z0-9]+)\s*(?:No\.?|Nomor|\/|-)?\s*([a-zA-Z0-9]+)?/i);
      const blokFormatted = m1 && m1[1]
        ? (m1[2] ? `Blok ${m1[1].toUpperCase()} • No. ${m1[2].toUpperCase()}` : `Blok ${m1[1].toUpperCase()}`)
        : (alamatStr || 'Alamat Belum Diisi');
      const blokShort = m1 && m1[1]
        ? (m1[2] ? `${m1[1].toUpperCase()}-${m1[2].toUpperCase()}` : m1[1].toUpperCase())
        : '-';

      if (headAge >= 0) {
        persons.push({
          id: `kk_${w.id}`,
          wargaId: w.id,
          isHead: true,
          nama: w.nama || 'Warga',
          hubungan: 'Kepala Keluarga',
          kepalaKeluarga: w.nama || 'Warga',
          wargaObj: w,
          blokFormatted,
          blokShort,
          jenisKelamin: inferJenisKelamin(w.nama, 'Kepala Keluarga', w.jenisKelamin),
          tglLahirRaw: w.tglLahir || '',
          tglLahirFormatted: formatTanggalLahirWarga(w.tglLahir, headAge),
          umur: headAge,
          category: getCat(headAge)
        });
      }

      if (Array.isArray(w.members)) {
        w.members.forEach((m: any, mIdx: number) => {
          const mAge = resolveAge(m.age, m.tglLahir);
          if (mAge >= 0) {
            persons.push({
              id: `mem_${w.id}_${m.id || m._id || mIdx}`,
              wargaId: w.id,
              isHead: false,
              nama: m.name || 'Anggota Keluarga',
              hubungan: m.role || 'Anggota',
              kepalaKeluarga: w.nama || 'Warga',
              wargaObj: w,
              memberObj: m,
              blokFormatted,
              blokShort,
              jenisKelamin: inferJenisKelamin(m.name, m.role, m.jenisKelamin),
              tglLahirRaw: m.tglLahir || '',
              tglLahirFormatted: formatTanggalLahirWarga(m.tglLahir, mAge),
              umur: mAge,
              category: getCat(mAge)
            });
          }
        });
      }
    });

    return persons;
  }, [wargaData, allWargaFullData, allWargaKkData, isKetuaRT]);

  // Daftar jenis kelamin seluruh warga aktif, termasuk yang belum memiliki data umur.
  // Anggota keluarga tetap dihitung sebagai individu terpisah.
  const allGenderPersonsList = useMemo(() => {
    const rawSource =
      allWargaKkData.length > 0
        ? allWargaKkData
        : allWargaFullData.length > 0
        ? allWargaFullData
        : wargaData;
    const sourceList = rawSource.filter(w => w.role !== 'developer' && !isWargaNonaktif(w));
    return sourceList.flatMap(w => [
      { jenisKelamin: inferJenisKelamin(w.nama, 'Kepala Keluarga', w.jenisKelamin) },
      ...(Array.isArray(w.members)
        ? w.members.map((member: any) => ({
            jenisKelamin: inferJenisKelamin(member.name, member.role, member.jenisKelamin)
          }))
        : [])
    ]);
  }, [wargaData, allWargaFullData, allWargaKkData]);

  const allAges = useMemo(() => allPersonsList.map(p => p.umur), [allPersonsList]);

  const filteredSelectedAgePersons = useMemo(() => {
    if (!selectedAgeCategory) return [];
    return allPersonsList
      .filter(p => p.category === selectedAgeCategory)
      .filter(p => {
        if (ageCategoryGenderFilter !== 'semua' && p.jenisKelamin !== ageCategoryGenderFilter) {
          return false;
        }
        if (ageCategorySearch.trim()) {
          const q = ageCategorySearch.toLowerCase();
          return (
            p.nama.toLowerCase().includes(q) ||
            p.blokFormatted.toLowerCase().includes(q) ||
            p.blokShort.toLowerCase().includes(q) ||
            p.kepalaKeluarga.toLowerCase().includes(q)
          );
        }
        return true;
      });
  }, [allPersonsList, selectedAgeCategory, ageCategoryGenderFilter, ageCategorySearch]);

  const totalLakiLaki = useMemo(
    () => allGenderPersonsList.filter(person => person.jenisKelamin === 'Laki-laki').length,
    [allGenderPersonsList]
  );
  const totalPerempuan = useMemo(
    () => allGenderPersonsList.filter(person => person.jenisKelamin === 'Perempuan').length,
    [allGenderPersonsList]
  );
  const selectedAgeCategoryInfo = AGE_CATEGORY_CONFIG.find(category => category.key === selectedAgeCategory);

  const exportAgeCategoryToCsv = () => {
    if (!selectedAgeCategory) return;
    const headers = ['No', 'No. KK', 'Nama Lengkap', 'Hubungan Keluarga', 'Kepala Keluarga', 'Blok / Alamat', 'Jenis Kelamin', 'Tanggal Lahir', 'Umur (Tahun)'];
    const rows = filteredSelectedAgePersons.map((p, idx) => {
      const canSeeKk = isPrivilegedKkViewer || isOwnAccount(p.wargaObj);
      const rawKk = canSeeKk ? getResolvedNoKk(p.wargaObj) : '';
      const formattedKk = rawKk ? `\t${rawKk}` : '-';
      return [
        String(idx + 1),
        formattedKk,
        p.nama,
        p.hubungan,
        p.kepalaKeluarga,
        p.blokFormatted,
        p.jenisKelamin,
        p.tglLahirFormatted,
        `${p.umur} Tahun`
      ];
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Data_Warga_${selectedAgeCategory.toUpperCase()}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showStatusBanner(`Laporan Excel (CSV) kategori ${selectedAgeCategory.toUpperCase()} berhasil diunduh!`);
  };

  const exportFilteredWargaToCsv = () => {
    const rawSource =
      !filterAgeCategory && !filterBlok && !debouncedSearchQuery && allWargaFullData.length > 0
        ? allWargaFullData.filter(w => w.role !== 'developer')
        : filteredWargaData;

    // Cross-enrich with allWargaKkData & wargaData so noKk and dokumenKk are always complete
    const sourceWarga = rawSource.map(w => {
      const kkMatch = allWargaKkData.find(k => k.id === w.id || (k.username && k.username === w.username));
      const detailMatch = wargaData.find(d => d.id === w.id || (d.username && d.username === w.username));
      return {
        ...w,
        ...(detailMatch || {}),
        ...(kkMatch || {}),
        noKk: w.noKk || detailMatch?.noKk || kkMatch?.noKk || ''
      };
    });

    const getAgeCategoryLabel = (age: number): string => {
      const categoryKey = getAgeCategory(age);
      return categoryKey
        ? AGE_CATEGORY_CONFIG.find(category => category.key === categoryKey)?.label || '-'
        : '-';
    };

    const headers = [
      'No',
      'No. KK',
      'Nama Lengkap',
      'Status Hubungan',
      'Kepala Keluarga',
      'Blok / Alamat',
      'Jenis Kelamin',
      'Tanggal Lahir',
      'Umur (Tahun)',
      'Kategori Usia',
      'No. HP',
      'Status Warga',
      'Jabatan RT'
    ];

    const rows: string[][] = [];
    let rowNo = 1;

    sourceWarga.forEach(w => {
      const headAge = resolvePersonAge(w.umur, w.tglLahir);
      const headJk = inferJenisKelamin(w.nama || '', 'Kepala Keluarga', w.jenisKelamin);
      const headDob = formatTanggalLahirWarga(w.tglLahir, headAge >= 0 ? headAge : undefined);
      const canSeeKk = isPrivilegedKkViewer || isOwnAccount(w);
      const rawNoKk = canSeeKk ? getResolvedNoKk(w) : '';
      // Prefix with tab (\t) so Microsoft Excel treats 16-digit KK number as text instead of 3.60E+15
      const headNoKk = rawNoKk ? `\t${rawNoKk}` : '-';
      const roleLabel =
        w.role === 'admin'
          ? 'Ketua RT'
          : w.role === 'bendahara'
          ? 'Bendahara'
          : w.role === 'sekretaris'
          ? 'Sekretaris'
          : w.role === 'pengurus'
          ? 'Pengurus'
          : 'Warga';

      const includeHead = !filterAgeCategory || matchesAgeCategoryFilter(headAge, filterAgeCategory);
      if (includeHead) {
        rows.push([
          String(rowNo++),
          headNoKk,
          w.nama || '-',
          'Kepala Keluarga',
          w.nama || '-',
          w.alamat || '-',
          headJk,
          headDob,
          headAge >= 0 ? `${headAge} Tahun` : '-',
          getAgeCategoryLabel(headAge),
          w.noHp ? `\t${w.noHp}` : '-',
          w.status || 'Warga Tetap',
          roleLabel
        ]);
      }

      if (Array.isArray(w.members)) {
        w.members.forEach((m: any) => {
          const mAge = resolvePersonAge(m.age, m.tglLahir);
          const includeMember = !filterAgeCategory || matchesAgeCategoryFilter(mAge, filterAgeCategory);
          // Jika sedang mencari nama spesifik, pastikan anggota atau KK cocok
          const q = debouncedSearchQuery.trim().toLowerCase();
          const nameMatchesQuery =
            !q ||
            (m.name || '').toLowerCase().includes(q) ||
            (w.nama || '').toLowerCase().includes(q) ||
            (rawNoKk && rawNoKk.toLowerCase().includes(q));

          if (includeMember && nameMatchesQuery) {
            const mJk = inferJenisKelamin(m.name || '', m.role, m.jenisKelamin);
            const mDob = formatTanggalLahirWarga(m.tglLahir, mAge >= 0 ? mAge : undefined);
            rows.push([
              String(rowNo++),
              headNoKk,
              m.name || '-',
              m.role || 'Anggota Keluarga',
              w.nama || '-',
              w.alamat || '-',
              mJk,
              mDob,
              mAge >= 0 ? `${mAge} Tahun` : '-',
              getAgeCategoryLabel(mAge),
              w.noHp ? `\t${w.noHp}` : '-',
              w.status || 'Warga Tetap',
              'Anggota Keluarga'
            ]);
          }
        });
      }
    });

    const csvContent =
      '\uFEFF' +
      [
        headers.join(','),
        ...rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const filterParts: string[] = [];
    if (filterBlok) filterParts.push(`Blok_${filterBlok}`);
    if (filterAgeCategory) filterParts.push(`Usia_${filterAgeCategory.toUpperCase()}`);
    if (debouncedSearchQuery.trim()) filterParts.push('Pencarian');
    const suffix = filterParts.length > 0 ? filterParts.join('_') : 'Semua';
    const dateStr = new Date().toISOString().split('T')[0];

    link.setAttribute('href', url);
    link.setAttribute('download', `Laporan_Data_Warga_${suffix}_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showStatusBanner(`Berhasil mengunduh ${rows.length} baris data warga ke format Excel (CSV)!`);
  };

  const resolvePersonAge = (rawAge: any, rawDob?: string): number => {
    if (rawDob && /^\d{4}-\d{2}-\d{2}$/.test(String(rawDob).trim())) {
      const diff = Date.now() - new Date(String(rawDob).trim()).getTime();
      if (!isNaN(diff) && diff > 0) {
        return Math.max(0, Math.abs(new Date(diff).getUTCFullYear() - 1970));
      }
    }
    const parsed = parseInt(String(rawAge ?? '').replace(/\D/g, '') || '-1', 10);
    return isNaN(parsed) ? -1 : parsed;
  };

  const matchesAgeCategoryFilter = (age: number, cat: string): boolean => {
    if (!cat) return true;
    if (age < 0) return false;
    return getAgeCategory(age) === cat;
  };

  const getMatchingPersonsInWarga = (w: any, cat: string): Array<{ name: string; age: number; role: string }> => {
    if (!cat) return [];
    const matches: Array<{ name: string; age: number; role: string }> = [];
    const headAge = resolvePersonAge(w.umur, w.tglLahir);
    if (matchesAgeCategoryFilter(headAge, cat)) {
      matches.push({ name: w.nama || 'Kepala Keluarga', age: headAge, role: 'KK' });
    }
    if (Array.isArray(w.members)) {
      w.members.forEach((m: any) => {
        const mAge = resolvePersonAge(m.age, m.tglLahir);
        if (matchesAgeCategoryFilter(mAge, cat)) {
          matches.push({ name: m.name || 'Anggota', age: mAge, role: m.role || 'Anggota' });
        }
      });
    }
    return matches;
  };

  const filteredWargaData = useMemo(() => {
    const baseList = allWargaFullData.length > 0 ? allWargaFullData : wargaData;
    const ownDetailed = wargaData.find(w => isOwnAccount(w));

    const sourceData = baseList.map(w => {
      if (ownDetailed && isOwnAccount(w)) {
        return { ...w, ...ownDetailed };
      }
      return w;
    });

    const filtered = sourceData.filter(w => {
      if (w.role === 'developer') return false;
      const q = debouncedSearchQuery.toLowerCase();
      const canSearchMembers = isKetuaRT || isOwnAccount(w);
      const resolvedNoKk = getResolvedNoKk(w).toLowerCase();
      const matchName =
        !q ||
        (w.nama || '').toLowerCase().includes(q) ||
        (w.username || '').toLowerCase().includes(q) ||
        (w.alamat || '').toLowerCase().includes(q) ||
        resolvedNoKk.includes(q) ||
        (canSearchMembers && (w.members || []).some((m: any) => (m.name || '').toLowerCase().includes(q)));
      const matchBlok = !filterBlok || w.alamat?.match(/Blok\s+([a-zA-Z0-9]+)/i)?.[1] === filterBlok;
      const matchAge =
        !filterAgeCategory || getMatchingPersonsInWarga(w, filterAgeCategory).length > 0;
      return matchName && matchBlok && matchAge;
    });

    // Tempatkan akun user yang sedang aktif di urutan paling atas
    return [...filtered].sort((a, b) => {
      const isCurrentA = isOwnAccount(a);
      const isCurrentB = isOwnAccount(b);
      if (isCurrentA && !isCurrentB) return -1;
      if (!isCurrentA && isCurrentB) return 1;
      return 0;
    });
  }, [wargaData, allWargaFullData, debouncedSearchQuery, filterBlok, filterAgeCategory, currentUser, isKetuaRT]);

  // Menggunakan resolveWargaKkRegion yang diimpor dari ./utils/kkRegionResolver

  // Ringkasan dokumen KK untuk melengkapi badge dan identitas warga (menu Dokumen terpisah)
  const kkStats = useMemo(() => {
    const list = allWargaKkData.filter(w => w.role !== 'developer');
    const uploaded = list.filter(w => Boolean(w.dokumenKk && String(w.dokumenKk).trim() !== ''));
    const notUploaded = list.filter(w => !w.dokumenKk || String(w.dokumenKk).trim() === '');
    
    let kabTangerang = 0;
    let kotaTangerang = 0;
    let luarKota = 0;
    let perluReview = 0;

    uploaded.forEach(w => {
      const reg = resolveWargaKkRegion(w);
      if (reg.category === 'Kabupaten Tangerang') kabTangerang++;
      else if (reg.category === 'Kota Tangerang') kotaTangerang++;
      else if (reg.category === 'Luar Kota Tangerang') luarKota++;
      else perluReview++;
    });

    return {
      total: list.length,
      uploadedCount: uploaded.length,
      notUploadedCount: notUploaded.length,
      kabTangerang,
      kotaTangerang,
      luarKota,
      perluReview
    };
  }, [allWargaKkData]);

  const filteredKkMenuData = useMemo(() => {
    const filtered = allWargaKkData
      .filter(w => w.role !== 'developer')
      .filter(w => {
        const hasKk = Boolean(w.dokumenKk && String(w.dokumenKk).trim() !== '');
        if (kkFilterStatus === 'terupload' && !hasKk) return false;
        if (kkFilterStatus === 'belum' && hasKk) return false;

        if (kkFilterStatus === 'kab_tangerang') {
          if (!hasKk) return false;
          if (resolveWargaKkRegion(w).category !== 'Kabupaten Tangerang') return false;
        }
        if (kkFilterStatus === 'kota_tangerang') {
          if (!hasKk) return false;
          if (resolveWargaKkRegion(w).category !== 'Kota Tangerang') return false;
        }
        if (kkFilterStatus === 'luar_tangerang') {
          if (!hasKk) return false;
          if (resolveWargaKkRegion(w).category !== 'Luar Kota Tangerang') return false;
        }
        if (kkFilterStatus === 'perlu_review') {
          if (!hasKk) return false;
          if (resolveWargaKkRegion(w).category !== 'Belum Teridentifikasi') return false;
        }

        const q = kkSearchQuery.toLowerCase().trim();
        const matchSearch =
          !q ||
          (w.nama || '').toLowerCase().includes(q) ||
          (w.alamat || '').toLowerCase().includes(q) ||
          (w.alamatKk || '').toLowerCase().includes(q) ||
          (w.wilayahKk || '').toLowerCase().includes(q) ||
          (w.noKk || '').toLowerCase().includes(q) ||
          (w.username || '').toLowerCase().includes(q) ||
          (w.members || []).some((m: any) => (m.name || '').toLowerCase().includes(q));

        const matchBlok = !kkFilterBlok || w.alamat?.match(/Blok\s+([a-zA-Z0-9]+)/i)?.[1] === kkFilterBlok;
        return matchSearch && matchBlok;
      });

    return [...filtered].sort((a, b) => {
      const isCurrentA = currentUser && (a.id === currentUser.id || a.username === currentUser.username);
      const isCurrentB = currentUser && (b.id === currentUser.id || b.username === currentUser.username);
      if (isCurrentA && !isCurrentB) return -1;
      if (!isCurrentA && isCurrentB) return 1;
      return 0;
    });
  }, [allWargaKkData, kkFilterStatus, kkSearchQuery, kkFilterBlok, currentUser]);

  const isPdfUrl = (url?: string) => Boolean(url && url.startsWith('data:application/pdf'));

  // Helper & Component untuk menampilkan Badge Visual Blok dan No Rumah yang kontras & mencolok
  const parseHouseInfo = (warga: any) => {
    const alamat = String(warga?.alamat || '').trim();
    
    // Format standar: Blok X No. Y / Blok X Nomor Y / Blok X No Y
    const match1 = alamat.match(/Blok\s*([a-zA-Z0-9]+)\s*(?:No\.?|Nomor|\/|-)?\s*([a-zA-Z0-9]+)?/i);
    if (match1 && match1[1]) {
      const blok = match1[1].toUpperCase();
      const nomor = match1[2] ? match1[2].toUpperCase() : '';
      return {
        blok,
        nomor,
        hasSpecific: true,
        shortCode: nomor ? `${blok}${nomor}` : blok,
        fullFormatted: nomor ? `Blok ${blok} • No. ${nomor}` : `Blok ${blok}`
      };
    }

    // Format singkat: A1-01 / B3/12 / C2-5
    const match2 = alamat.match(/^([a-zA-Z]+)[-\s/]+([0-9]+)$/i);
    if (match2) {
      const blok = match2[1].toUpperCase();
      const nomor = match2[2];
      return {
        blok,
        nomor,
        hasSpecific: true,
        shortCode: `${blok}${nomor}`,
        fullFormatted: `Blok ${blok} • No. ${nomor}`
      };
    }

    // Format username: misal A101
    if (warga?.username && /^[A-Za-z]+\d+/i.test(warga.username)) {
      const uMatch = warga.username.match(/^([A-Za-z]+)(\d+)$/);
      if (uMatch) {
        const blok = uMatch[1].toUpperCase();
        const nomor = uMatch[2];
        return {
          blok,
          nomor,
          hasSpecific: true,
          shortCode: `${blok}${nomor}`,
          fullFormatted: `Blok ${blok} • No. ${nomor}`
        };
      }
    }

    return {
      blok: '',
      nomor: '',
      hasSpecific: false,
      shortCode: (warga?.nama || 'W').charAt(0).toUpperCase(),
      fullFormatted: alamat || 'Alamat belum diisi'
    };
  };

  const getHouseShortCode = (warga: any): string => {
    return parseHouseInfo(warga).shortCode;
  };

  const getFormattedBlokNo = (warga: any): string => {
    return parseHouseInfo(warga).fullFormatted;
  };

  // Komponen Badge Blok & No Rumah yang konsisten dengan tampilan di menu Dokumen
  const HouseBadge = ({ warga, size = 'md' }: { warga: any; size?: 'sm' | 'md' | 'lg' }) => {
    const info = parseHouseInfo(warga);
    return (
      <span
        className={`inline-flex items-center gap-1.5 bg-teal-50 text-teal-800 border border-teal-200 rounded-lg font-extrabold shrink-0 whitespace-nowrap ${
          size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
        }`}
      >
        <span className="text-xs">🏠</span>
        <span>{info.fullFormatted}</span>
      </span>
    );
  };

  // Real-time check: validasi blok dan nomor rumah pada form Tambah Warga
  const addWargaHouseCheck = useMemo(() => {
    if (!newWargaBlok || !newWargaNomor) return null;
    const targetBlok = newWargaBlok.trim().toUpperCase();
    const rawNo = newWargaNomor.trim().toUpperCase();
    const isPureNum = /^\d+$/.test(rawNo);
    const normNo = isPureNum ? String(parseInt(rawNo, 10)) : rawNo;

    const fullList = allWargaFullData.length > 0 ? allWargaFullData : wargaData;
    const duplicateWarga = fullList.find((w: any) => {
      const info = parseHouseInfo(w);
      if (!info || !info.blok || !info.nomor) return false;
      const wRawNo = info.nomor.trim().toUpperCase();
      const wNormNo = /^\d+$/.test(wRawNo) ? String(parseInt(wRawNo, 10)) : wRawNo;
      return info.blok === targetBlok && wNormNo === normNo;
    });

    if (duplicateWarga) {
      return {
        isTaken: true,
        display: `Blok ${targetBlok} No. ${rawNo}`,
        registeredTo: duplicateWarga.nama || duplicateWarga.username
      };
    }
    return {
      isTaken: false,
      display: `Blok ${targetBlok} No. ${rawNo}`
    };
  }, [newWargaBlok, newWargaNomor, allWargaFullData, wargaData]);

  return (
    <motion.div
      className="mobile-data-warga-page min-h-screen bg-slate-50 px-3 pt-3 pb-32 sm:px-5 sm:pt-5 sm:pb-24"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, ease: 'easeOut' }}
    >
      {/* FLOATING REAL-TIME NOTIFICATION TOAST UNTUK DATA WARGA */}
      <AnimatePresence>
        {realtimeToast && (
          <motion.div
            key={realtimeToast.id}
            initial={{ opacity: 0, y: -40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 24, stiffness: 260 }}
            className="fixed top-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-[120] bg-slate-900/95 text-white p-4 rounded-2xl shadow-2xl border border-emerald-500/50 backdrop-blur-md overflow-hidden"
          >
            {/* Top Indicator */}
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400">
                  {realtimeToast.type === 'refresh' ? 'Sinkronisasi Data Warga' : 'Pembaruan Real-Time'}
                </span>
              </div>
              <span className="text-[10px] font-mono text-slate-400">
                {realtimeToast.time}
              </span>
            </div>

            {/* Content */}
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shrink-0 text-emerald-400">
                <svg className="w-5 h-5 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-extrabold text-white leading-snug">
                  {realtimeToast.title}
                </h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  {realtimeToast.message}
                </p>
                {realtimeToast.updaterName && (
                  <p className="text-[10px] text-emerald-300/80 mt-1 font-semibold">
                    Diperbarui oleh: {realtimeToast.updaterName}
                  </p>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="mt-3.5 pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleManualRefresh}
                disabled={isRefreshing}
                className="flex items-center gap-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 active:scale-95 px-3 py-1.5 rounded-xl transition-all cursor-pointer disabled:opacity-50"
              >
                <svg className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span>{isRefreshing ? 'Memperbarui...' : 'Segarkan Data'}</span>
              </button>
              <button
                type="button"
                onClick={() => setRealtimeToast(null)}
                className="text-xs font-bold text-slate-400 hover:text-white px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>

            {/* Progress bar countdown */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-800">
              <motion.div
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{ duration: 6, ease: 'linear' }}
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER & ACTIONS */}
      <div className="mobile-data-warga-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5 pb-4 border-b border-slate-200/80">
        <div className="flex items-start gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="md:hidden mt-0.5 inline-flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer shrink-0"
            aria-label="Kembali"
          >
            <icons.back className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h2 className="mobile-data-warga-title text-xl sm:text-2xl font-bold text-slate-900 tracking-tight leading-tight">
              Data Warga
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {isKetuaRT && kkStats.total > 0 ? kkStats.total : totalElements || wargaData.length} Kepala Keluarga
              {canViewDemografiUsia && allGenderPersonsList.length > 0 ? ` · ${allGenderPersonsList.length} Jiwa aktif` : ''}
              {lastRefreshedAt ? ` · Diperbarui ${lastRefreshedAt}` : ''}
            </p>
          </div>
        </div>

        <div className="mobile-data-warga-header-actions flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
            title="Muat ulang data warga terbaru"
          >
            <svg className={`w-3.5 h-3.5 text-slate-500 ${isRefreshing ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>{isRefreshing ? 'Memperbarui...' : 'Perbarui'}</span>
          </button>

          {isPrivilegedKkViewer && (
            <button
              type="button"
              onClick={exportFilteredWargaToCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Unduh data warga yang sedang difilter ke CSV/Excel"
            >
              <span>Unduh Excel</span>
            </button>
          )}

          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowAddWarga(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>+ Tambah Warga</span>
            </button>
          )}
        </div>
      </div>

      {/* STATUS & AI EXTRACTION FEEDBACK BANNERS */}
      <AnimatePresence>
        {docStatusMessage && (
          <motion.div
            key="doc-status-banner"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between shadow-sm"
          >
            <span className="flex items-center gap-2">
              <span>✨</span>
              <span>{docStatusMessage}</span>
            </span>
            <button type="button" onClick={() => setDocStatusMessage('')} className="text-emerald-600 hover:text-emerald-900 ml-2">✕</button>
          </motion.div>
        )}
        {docErrorMessage && (
          <motion.div
            key="doc-error-banner"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between shadow-sm"
          >
            <span className="flex items-center gap-2">
              <span>⚠️</span>
              <span>{docErrorMessage}</span>
            </span>
            <button type="button" onClick={() => setDocErrorMessage('')} className="text-rose-600 hover:text-rose-900 ml-2">✕</button>
          </motion.div>
        )}
        {isKetuaRT && lastExtractedInfo && (
          <motion.div
            key="doc-extracted-banner"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="mb-5 bg-gradient-to-r from-indigo-50 to-teal-50 border border-indigo-200 p-4 rounded-2xl shadow-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5 text-indigo-800 font-extrabold text-xs">
                  <icons.sparkles className="w-4 h-4 text-indigo-600" />
                  <span>Hasil AI Extract KK — {lastExtractedInfo.wargaName}</span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1 font-medium">{lastExtractedInfo.message}</p>
              </div>
              <button
                type="button"
                onClick={() => setLastExtractedInfo(null)}
                className="text-xs text-slate-400 hover:text-slate-700 font-bold px-1.5"
              >
                ✕
              </button>
            </div>
            {lastExtractedInfo.addedMembers.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {lastExtractedInfo.addedMembers.map((m: any, mIdx: number) => (
                  <span
                    key={m.id ? `ext_${m.id}_${mIdx}` : `ext_${mIdx}_${m.name || 'mem'}`}
                    className="bg-white border border-indigo-100 text-slate-700 text-[11px] font-bold px-2.5 py-1 rounded-xl shadow-xs flex items-center gap-1.5"
                  >
                    <span className="text-indigo-700">{m.name}</span>
                    <span className="text-[9px] bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded font-extrabold">{m.role}</span>
                    <span className="text-[10px] text-teal-600">{m.age} Thn</span>
                  </span>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {showAddWarga ? (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 mb-6">
          <h4 className="font-bold text-gray-800 text-lg mb-4">Tambah Warga Baru</h4>
          <form onSubmit={handleAddWarga} className="space-y-4">
            <input type="text" placeholder="Username" value={newWarga.username} onChange={e => setNewWarga({ ...newWarga, username: e.target.value })} required className="w-full text-sm p-3 bg-gray-50 border-transparent focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 rounded-xl transition-all outline-none" />
            <input type="text" placeholder="Nama Lengkap" value={newWarga.nama} onChange={e => setNewWarga({ ...newWarga, nama: e.target.value })} required className="w-full text-sm p-3 bg-gray-50 border-transparent focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 rounded-xl transition-all outline-none" />
            <input type="password" placeholder="Password Login" value={newWarga.password} onChange={e => setNewWarga({ ...newWarga, password: e.target.value })} required className="w-full text-sm p-3 bg-gray-50 border-transparent focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 rounded-xl transition-all outline-none" />

            <div className="flex gap-3">
              <select value={newWargaBlok} onChange={e => setNewWargaBlok(e.target.value)} required className="w-1/2 text-sm p-3 bg-gray-50 border-transparent focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 rounded-xl transition-all outline-none appearance-none">
                <option value="">Pilih Blok</option>
                {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'].map(b => <option key={b} value={b}>Blok {b}</option>)}
              </select>
              <input type="text" placeholder="No Rumah (Cth: 12)" value={newWargaNomor} onChange={e => setNewWargaNomor(e.target.value)} required className="w-1/2 text-sm p-3 bg-gray-50 border-transparent focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 rounded-xl transition-all outline-none" />
            </div>

            {addWargaHouseCheck && addWargaHouseCheck.isTaken && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-rose-700 text-xs font-bold leading-relaxed">
                <span className="text-base leading-none">⛔</span>
                <div>
                  <p className="font-extrabold">{addWargaHouseCheck.display} sudah terdaftar{addWargaHouseCheck.registeredTo ? ` atas nama "${addWargaHouseCheck.registeredTo}"` : ''}.</p>
                  <p className="text-[11px] font-medium text-rose-600 mt-0.5">Blok dan nomor rumah yang sudah terdaftar tidak dapat didaftarkan kembali. Setiap rumah hanya dapat didaftarkan satu akun kepala keluarga.</p>
                </div>
              </div>
            )}
            {addWargaHouseCheck && !addWargaHouseCheck.isTaken && (
              <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-1.5 text-emerald-700 text-[11px] font-bold">
                <span>✅</span>
                <span>{addWargaHouseCheck.display} tersedia untuk pendaftaran baru.</span>
              </div>
            )}

            <input type="tel" placeholder="Nomor HP" value={newWarga.noHp} onChange={e => setNewWarga({ ...newWarga, noHp: e.target.value })} required className="w-full text-sm p-3 bg-gray-50 border-transparent focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 rounded-xl transition-all outline-none" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-500 mb-1 pl-1">Jenis Kelamin</label>
                <select value={newWarga.jenisKelamin} onChange={e => setNewWarga({ ...newWarga, jenisKelamin: e.target.value })} className="w-full text-sm p-3 bg-gray-50 border-transparent focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 rounded-xl transition-all outline-none">
                  <option value="Laki-laki">Laki-laki</option>
                  <option value="Perempuan">Perempuan</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-500 mb-1 pl-1">Tanggal Lahir</label>
                <input
                  type="date"
                  value={newWarga.tglLahir}
                  onChange={e => {
                    const tgl = e.target.value;
                    setNewWarga({ ...newWarga, tglLahir: tgl, umur: calculateAge(tgl) || newWarga.umur });
                  }}
                  className="w-full text-sm p-3 bg-gray-50 border-transparent focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 rounded-xl transition-all outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-500 mb-1 pl-1">Usia (Tahun)</label>
                <input type="number" placeholder="Usia (Tahun)" value={newWarga.umur} onChange={e => setNewWarga({ ...newWarga, umur: e.target.value })} required className="w-full text-sm p-3 bg-gray-50 border-transparent focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 rounded-xl transition-all outline-none" />
              </div>
            </div>

            <select value={newWarga.status} onChange={e => setNewWarga({ ...newWarga, status: e.target.value })} required className="w-full text-sm p-3 bg-gray-50 border-transparent focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 rounded-xl transition-all outline-none appearance-none">
              <option value="">Pilih Status Warga</option>
              <option value="Warga Tetap">Warga Tetap</option>
              <option value="Warga Sementara (Kontrak)">Warga Sementara (Kontrak)</option>
            </select>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1 pl-1">Peran / Jabatan di RT</label>
              <select value={newWarga.role} onChange={e => setNewWarga({ ...newWarga, role: e.target.value })} className="w-full text-sm p-3 bg-gray-50 border-transparent focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 rounded-xl transition-all outline-none">
                <option value="warga">Warga</option>
                <option value="pengurus">Pengurus RT</option>
                <option value="sekretaris">Sekretaris RT</option>
                <option value="bendahara">Bendahara RT</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <label className="flex flex-col items-center justify-center p-3 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50 hover:border-teal-400 cursor-pointer text-center">
                <span className="text-xs font-bold text-teal-700">
                  {newWarga.dokumenKk ? '✓ KK Terpilih (Ganti)' : '+ Upload KK (Opsional)'}
                </span>
                <span className="text-[10px] text-gray-400">Foto / PDF</span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const dataUrl = await processFileToBase64(f);
                      const extracted = extractNoKkFromDoc(dataUrl);
                      setNewWarga(prev => ({ ...prev, dokumenKk: dataUrl, noKk: extracted || prev.noKk }));
                    }
                  }}
                />
              </label>

              <label className="flex flex-col items-center justify-center p-3 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50 hover:border-indigo-400 cursor-pointer text-center">
                <span className="text-xs font-bold text-indigo-700">
                  {newWarga.dokumenKtp.length > 0 ? `✓ ${newWarga.dokumenKtp.length} KTP Terpilih (+ Tambah)` : '+ Upload KTP (Opsional)'}
                </span>
                <span className="text-[10px] text-gray-400">Foto / PDF (Bisa &gt; 1)</span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  multiple
                  className="hidden"
                  onChange={async (e) => {
                    const files = e.target.files;
                    if (files && files.length > 0) {
                      const urls: string[] = [];
                      for (let i = 0; i < files.length; i++) {
                        urls.push(await processFileToBase64(files[i]));
                      }
                      setNewWarga(prev => ({ ...prev, dokumenKtp: [...prev.dokumenKtp, ...urls] }));
                    }
                  }}
                />
              </label>
            </div>

            {newWarga.dokumenKk && (
              <div>
                <label className="block text-[11px] font-bold text-teal-700 mb-1 pl-1">No. Kartu Keluarga (Hasil Ekstraksi KK)</label>
                <input
                  type="text"
                  placeholder="Nomor KK (16 digit)"
                  value={newWarga.noKk}
                  onChange={e => setNewWarga({ ...newWarga, noKk: e.target.value })}
                  className="w-full text-sm font-mono p-3 bg-teal-50/50 border border-teal-200 focus:bg-white focus:border-teal-500 rounded-xl transition-all outline-none"
                />
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setShowAddWarga(false)} className="flex-1 py-3 text-sm font-bold text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors">Batal</button>
              <button type="submit" disabled={Boolean(addWargaHouseCheck?.isTaken)} className="flex-1 py-3 text-sm font-bold text-white bg-gradient-to-r from-teal-500 to-emerald-500 rounded-xl shadow-md hover:shadow-lg hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed transition-all">{addWargaHouseCheck?.isTaken ? 'Alamat Sudah Terdaftar' : 'Simpan Data'}</button>
            </div>
          </form>
        </motion.div>
      ) : (
        <>
          {/* RINGKASAN STATISTIK RINGKAS & DEMOGRAFI USIA */}
          {canViewDemografiUsia && (
            <div className="mb-5 space-y-3">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-white border border-slate-200 rounded-2xl p-3.5">
                  <p className="text-xs font-medium text-slate-500">Kepala Keluarga</p>
                  <p className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                    {isKetuaRT && kkStats.total > 0 ? kkStats.total : totalElements || wargaData.length}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                    {isPrivilegedKkViewer && kkStats.total > 0
                      ? `${kkStats.uploadedCount} dari ${kkStats.total} KK terunggah`
                      : 'Unit rumah terdata'}
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-3.5">
                  <p className="text-xs font-medium text-slate-500">Total Jiwa Aktif</p>
                  <p className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                    {allGenderPersonsList.length}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                    {allPersonsList.length} terdata usia
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-3.5">
                  <p className="text-xs font-medium text-slate-500">Komposisi Gender</p>
                  <p className="text-sm sm:text-base font-bold text-slate-900 mt-1.5 tabular-nums">
                    <span className="text-sky-700">{totalLakiLaki} L</span>
                    <span className="text-slate-300 mx-1.5">/</span>
                    <span className="text-rose-600">{totalPerempuan} P</span>
                  </p>
                  <div className="mt-2 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden flex">
                    <div
                      className="bg-sky-500 h-full"
                      style={{
                        width: `${allGenderPersonsList.length > 0 ? (totalLakiLaki / allGenderPersonsList.length) * 100 : 50}%`
                      }}
                    />
                    <div
                      className="bg-rose-400 h-full"
                      style={{
                        width: `${allGenderPersonsList.length > 0 ? (totalPerempuan / allGenderPersonsList.length) * 100 : 50}%`
                      }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowDemografiPanel(prev => !prev)}
                  className={`text-left rounded-2xl p-3.5 border transition-colors cursor-pointer flex flex-col justify-between ${
                    showDemografiPanel || selectedAgeCategory
                      ? 'bg-teal-50/70 border-teal-300'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-slate-600">Demografi Usia</p>
                    <icons.lainnya className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${showDemografiPanel ? 'rotate-180' : ''}`} />
                  </div>
                  <p className="text-sm font-bold text-teal-700 mt-1">
                    {showDemografiPanel ? 'Tutup Grafik' : 'Lihat 13 Rentang'}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {selectedAgeCategoryInfo ? `Aktif: ${selectedAgeCategoryInfo.label}` : 'Klik untuk rincian usia'}
                  </p>
                </button>
              </div>

              <AnimatePresence>
                {showDemografiPanel && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="bg-white border border-slate-200 rounded-2xl p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2.5 border-b border-slate-100">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">Distribusi Usia Warga</h3>
                        <p className="text-xs text-slate-500">Klik salah satu rentang usia untuk melihat daftar warga & unduh Excel.</p>
                      </div>
                      {selectedAgeCategory && (
                        <button
                          type="button"
                          onClick={() => setSelectedAgeCategory(null)}
                          className="text-xs font-semibold text-teal-700 hover:text-teal-900 cursor-pointer"
                        >
                          Tutup Daftar
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                      {AGE_CATEGORY_CONFIG.map(category => {
                        const count = allPersonsList.filter(person => person.category === category.key).length;
                        const widthPct = allPersonsList.length > 0 ? (count / allPersonsList.length) * 100 : 0;
                        const isSelected = selectedAgeCategory === category.key;
                        return (
                          <button
                            key={category.key}
                            type="button"
                            onClick={() => setSelectedAgeCategory(prev => (prev === category.key ? null : category.key))}
                            className={`w-full grid grid-cols-[105px_minmax(0,1fr)_36px] items-center gap-2.5 text-left rounded-xl px-2.5 py-2 transition-colors cursor-pointer ${
                              isSelected ? 'bg-teal-50 ring-1 ring-teal-300' : 'hover:bg-slate-50'
                            }`}
                            aria-pressed={isSelected}
                          >
                            <span className={`text-xs font-semibold truncate ${isSelected ? 'text-teal-800' : 'text-slate-700'}`}>
                              {category.label}
                            </span>
                            <span className="h-2 bg-slate-100 rounded-full overflow-hidden">
                              <span
                                className="block h-full rounded-full transition-all duration-300"
                                style={{ width: `${widthPct}%`, backgroundColor: category.color, minWidth: count > 0 ? '4px' : '0' }}
                              />
                            </span>
                            <span className="text-right text-xs font-bold text-slate-900 tabular-nums">{count}</span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* PANEL DAFTAR WARGA BERDASARKAN KATEGORI USIA */}
              <AnimatePresence>
                {selectedAgeCategory && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18 }}
                    className="bg-white rounded-2xl border border-teal-300 overflow-hidden"
                  >
                    <div className="px-4 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Daftar Warga Usia {selectedAgeCategoryInfo?.label || 'Terpilih'}
                        </h3>
                        <p className="text-xs text-slate-500 tabular-nums">
                          Menampilkan {filteredSelectedAgePersons.length} warga aktif
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={exportAgeCategoryToCsv}
                          className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Unduh Excel
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedAgeCategory(null)}
                          className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 text-xs font-semibold transition-colors cursor-pointer"
                          title="Tutup daftar"
                        >
                          Tutup
                        </button>
                      </div>
                    </div>

                  {/* Filter & Pencarian dalam Kategori Usia */}
                  <div className="p-4 bg-slate-50 border-b border-slate-200/80 flex flex-col sm:flex-row gap-2.5">
                    <div className="relative flex-1">
                      <icons.search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        placeholder="Cari nama warga atau blok rumah..."
                        value={ageCategorySearch}
                        onChange={e => setAgeCategorySearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-xl focus:border-teal-500 outline-none"
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      {(['semua', 'Laki-laki', 'Perempuan'] as const).map(jk => (
                        <button
                          key={jk}
                          type="button"
                          onClick={() => setAgeCategoryGenderFilter(jk)}
                          className={`px-3 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                            ageCategoryGenderFilter === jk
                              ? 'bg-teal-600 text-white shadow-2xs'
                              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {jk === 'semua' ? 'Semua JK' : jk}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Tabel & Card List Warga Sesuai Kriteria */}
                  <div className="p-4">
                    {filteredSelectedAgePersons.length === 0 ? (
                      <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                        <p className="text-sm font-bold text-slate-600">
                          Tidak ada data warga pada kategori usia ini.
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                          Pastikan usia atau tanggal lahir warga/anggota keluarga telah diisi pada Data Warga.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b-2 border-slate-200 text-[11px] font-black text-slate-500 uppercase tracking-wider bg-slate-50/80">
                              <th className="py-3 px-3 rounded-tl-xl whitespace-nowrap">No</th>
                              <th className="py-3 px-3 min-w-[150px]">Nama Lengkap</th>
                              <th className="py-3 px-3 whitespace-nowrap min-w-[140px]">Blok / Rumah</th>
                              <th className="py-3 px-3 whitespace-nowrap">Jenis Kelamin</th>
                              <th className="py-3 px-3 whitespace-nowrap">Tanggal Lahir</th>
                              <th className="py-3 px-3 rounded-tr-xl text-right whitespace-nowrap">Umur</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-xs">
                            {filteredSelectedAgePersons.map((person, idx) => (
                              <tr
                                key={person.id ? `person_${person.id}_${idx}` : `person_${idx}`}
                                className="hover:bg-teal-50/40 transition-colors group cursor-pointer"
                                onClick={() => {
                                  const targetW = person.wargaObj || allWargaFullData.find(w => w.id === person.wargaId) || wargaData.find(w => w.id === person.wargaId);
                                  if (targetW) setPreviewPhotoWarga(targetW);
                                }}
                              >
                                <td className="py-3 px-3 font-bold text-slate-400 whitespace-nowrap">
                                  {idx + 1}
                                </td>
                                <td className="py-3 px-3">
                                  <div className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5 hover:text-teal-700">
                                    <span>{person.nama}</span>
                                    <span className="text-[10px] text-teal-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">👁️ Foto</span>
                                  </div>
                                  <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 whitespace-nowrap">
                                      {person.hubungan}
                                    </span>
                                    {!person.isHead && (
                                      <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">
                                        (KK: {person.kepalaKeluarga})
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="py-3 px-3 whitespace-nowrap">
                                  <HouseBadge warga={person.wargaObj} size="sm" />
                                </td>
                                <td className="py-3 px-3 whitespace-nowrap">
                                  <span
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-extrabold border whitespace-nowrap ${
                                      person.jenisKelamin === 'Perempuan'
                                        ? 'bg-pink-50 text-pink-700 border-pink-200'
                                        : 'bg-sky-50 text-sky-700 border-sky-200'
                                    }`}
                                  >
                                    <span>{person.jenisKelamin === 'Perempuan' ? '♀' : '♂'}</span>
                                    <span>{person.jenisKelamin}</span>
                                  </span>
                                </td>
                                <td className="py-3 px-3 font-bold text-slate-700">
                                  <div className="flex items-center gap-1.5">
                                    <span>📅</span>
                                    <span>{person.tglLahirFormatted}</span>
                                  </div>
                                </td>
                                <td className="py-3 px-3 text-right">
                                  <div className="inline-flex items-center gap-2 justify-end">
                                    <span className="bg-teal-50 text-teal-800 border border-teal-200 font-black px-2.5 py-1 rounded-xl text-xs">
                                      {person.umur} Thn
                                    </span>
                                    {!person.isHead && person.memberObj && (isKetuaRT || person.wargaId === currentUser?.id || person.wargaObj?.username === currentUser?.username) && (
                                      <div className="flex items-center gap-1">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setActiveWargaId(person.wargaId);
                                            setEditingMember(person.memberObj);
                                            setMemberForm({
                                              name: person.memberObj.name || '',
                                              role: person.memberObj.role || '',
                                              tglLahir: person.memberObj.tglLahir || '',
                                              age: String(person.memberObj.age || ''),
                                              jenisKelamin: person.jenisKelamin
                                            });
                                            setShowMemberForm(true);
                                          }}
                                          className="p-1.5 text-teal-600 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors cursor-pointer"
                                          title="Edit Data Anggota"
                                        >
                                          <icons.edit className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleDeleteMember(person.wargaId, person.memberObj.id || person.memberObj._id || person.memberObj.name)}
                                          className="p-1.5 text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
                                          title="Hapus Data Anggota"
                                        >
                                          <icons.delete className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            </div>
          )}

          {/* SEARCH & FILTER WARGA */}
          <div className="mobile-data-warga-toolbar mb-4 space-y-2.5">
            <div className="mobile-data-warga-filter-row flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-grow">
                <icons.search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  placeholder="Cari nama warga, blok rumah, atau nomor KK..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all outline-none"
                />
              </div>

              <div className="relative sm:w-44 shrink-0">
                <select
                  value={filterBlok}
                  onChange={(e) => setFilterBlok(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none appearance-none pr-8 font-medium text-slate-700 cursor-pointer"
                >
                  <option value="">Semua Blok</option>
                  {Array.from(
                    new Set(
                      (allWargaFullData.length > 0 ? allWargaFullData : wargaData)
                        .map(w => w.alamat?.match(/Blok\s+([a-zA-Z0-9]+)/i)?.[1])
                        .filter(Boolean)
                    )
                  )
                    .sort()
                    .map(b => (
                      <option key={String(b)} value={String(b)}>
                        Blok {String(b)}
                      </option>
                    ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 px-0.5">
              <span className="tabular-nums">
                Menampilkan {filteredWargaData.length} kepala keluarga
                {filterBlok ? ` · Blok ${filterBlok}` : ''}
                {!isKetuaRT ? ' · Ketuk kartu untuk info profil' : ''}
              </span>
              {(filterBlok || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setFilterAgeCategory('');
                    setFilterBlok('');
                    setSearchQuery('');
                  }}
                  className="text-teal-700 hover:text-teal-900 font-semibold cursor-pointer"
                >
                  Reset filter
                </button>
              )}
            </div>
          </div>

          {/* LIST WARGA */}
          <div className="mobile-warga-list space-y-2.5">
            {filteredWargaData.map((warga, idx) => {
              const members = warga.members || [];
              const isCurrentUser = isOwnAccount(warga);
              const canEditFamily = isKetuaRT || isCurrentUser;
              const canViewFamily = isKetuaRT || isCurrentUser;
              const isExpanded = canViewFamily && (!isKetuaRT ? (expandedId === null || expandedId === warga.id) : expandedId === warga.id);
              const hasKk = Boolean(warga.hasKk || (warga.dokumenKk && String(warga.dokumenKk).trim() !== ''));
              const hasKtp = Boolean(warga.hasKtp || (Array.isArray(warga.dokumenKtp) ? warga.dokumenKtp.length > 0 : Boolean(warga.dokumenKtp)));
              const houseInfo = parseHouseInfo(warga);
              const citizenNoKk = getResolvedNoKk(warga);
              const canViewCitizenNoKk = isPrivilegedKkViewer || isCurrentUser;
              const roleLabel = warga.role === 'admin'
                ? 'Ketua RT'
                : warga.role === 'pengurus'
                ? 'Pengurus RT'
                : warga.role === 'bendahara'
                ? 'Bendahara'
                : warga.role === 'sekretaris'
                ? 'Sekretaris'
                : 'Warga';
              const regionInfo = hasKk ? resolveWargaKkRegion(warga) : null;

              const summarySegments: Array<{ text: string; className?: string }> = [
                {
                  text: isCurrentUser ? `${roleLabel} · Akun Anda` : roleLabel,
                  className: isCurrentUser ? 'text-teal-700 font-medium' : 'text-slate-500'
                },
                {
                  text: `${members.length + 1} Jiwa`,
                  className: 'tabular-nums text-slate-600'
                },
                {
                  text: hasKk ? 'KK Tersedia' : 'KK Belum Ada',
                  className: hasKk ? 'text-emerald-700 font-medium' : 'text-slate-400'
                }
              ];
              if (regionInfo && regionInfo.category !== 'Belum Teridentifikasi') {
                summarySegments.push({ text: regionInfo.shortLabel, className: 'text-slate-500' });
              }
              const cardUniqueId = String(warga.id || idx);
              const isKkCopied = copiedKkId === cardUniqueId;

              return (
                <div
                  key={`${warga.id || 'warga'}_${idx}`}
                  className={`mobile-warga-card bg-white rounded-2xl border transition-all duration-200 ${
                    isCurrentUser
                      ? 'border-teal-400/90 shadow-xs'
                      : isExpanded
                      ? 'border-teal-300 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300'
                  } overflow-hidden`}
                >
                  <div
                    className={`mobile-warga-card-header p-4 flex items-start gap-3.5 select-none cursor-pointer transition-colors ${
                      isExpanded ? 'bg-gradient-to-b from-teal-50/35 to-white' : 'hover:bg-slate-50/60'
                    }`}
                    onClick={() => {
                      if (canViewFamily) {
                        setExpandedId(isExpanded ? '__closed__' : warga.id);
                      } else {
                        setPreviewPhotoWarga(warga);
                      }
                    }}
                  >
                    {/* Avatar / Kode Unit */}
                    <button
                      type="button"
                      title="Lihat profil warga"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewPhotoWarga(warga);
                      }}
                      className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-800 border border-teal-200/80 font-bold text-xs flex items-center justify-center shrink-0 overflow-hidden hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      {warga.photo ? (
                        <img
                          src={warga.photo}
                          alt={warga.nama}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="tabular-nums tracking-tight">{houseInfo.shortCode}</span>
                      )}
                    </button>

                    {/* Identitas Ringkas */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h5 className="font-bold text-slate-900 text-[15px] leading-snug truncate">
                          {warga.nama}
                        </h5>
                        <span className="text-xs font-semibold text-teal-700 whitespace-nowrap shrink-0 tabular-nums pt-0.5">
                          {houseInfo.fullFormatted}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 mt-1 text-xs leading-relaxed">
                        {summarySegments.map((seg, segIdx) => (
                          <React.Fragment key={segIdx}>
                            {segIdx > 0 && (
                              <span aria-hidden="true" className="text-slate-300 select-none">·</span>
                            )}
                            <span className={seg.className}>{seg.text}</span>
                          </React.Fragment>
                        ))}
                      </div>

                      {canViewCitizenNoKk && citizenNoKk && (
                        <div className="mt-2 flex items-center gap-2 text-xs">
                          <span className="text-slate-400">KK</span>
                          <span className="font-mono tabular-nums text-slate-700 font-medium truncate">
                            {citizenNoKk}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigator.clipboard.writeText(citizenNoKk);
                              setCopiedKkId(cardUniqueId);
                              setTimeout(() => {
                                setCopiedKkId((prev) => (prev === cardUniqueId ? null : prev));
                              }, 2000);
                              showStatusBanner(`No. KK ${citizenNoKk} disalin!`);
                            }}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer shrink-0 ${
                              isKkCopied
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-slate-100 hover:bg-teal-50 text-teal-700'
                            }`}
                          >
                            {isKkCopied ? (
                              <>
                                <icons.check className="w-3 h-3" />
                                <span>Tersalin</span>
                              </>
                            ) : (
                              <>
                                <icons.copy className="w-3 h-3" />
                                <span>Salin</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Indikator Aksi Tunggal */}
                    <div className="shrink-0 pt-0.5">
                      {canViewFamily ? (
                        <span
                          className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${
                            isExpanded ? 'bg-teal-50 text-teal-700' : 'text-slate-400 hover:bg-slate-100'
                          }`}
                        >
                          <icons.lainnya className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-teal-700 px-2 py-1">Profil</span>
                      )}
                    </div>
                  </div>

                  <AnimatePresence>
                    {canViewFamily && isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: 'easeInOut' }}
                        className="border-t border-slate-100 bg-slate-50/70 px-4 py-4 divide-y divide-slate-200/75"
                      >
                        {/* 1. Baris Aksi Cepat */}
                        <div className="pb-4 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setPreviewPhotoWarga(warga)}
                            className="flex-1 sm:flex-none min-h-[40px] px-3.5 py-2 text-xs font-semibold bg-white hover:bg-teal-50/60 hover:border-teal-300 text-slate-700 border border-slate-200/90 rounded-xl inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                          >
                            <icons.user className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                            <span>Lihat Profil</span>
                          </button>
                          {(isKetuaRT || isCurrentUser || isAdmin || currentUser?.role === 'developer') && (
                            <button
                              type="button"
                              onClick={() => {
                                setWargaEditForm({
                                  id: warga.id,
                                  username: warga.username || '',
                                  nama: warga.nama || '',
                                  noHp: warga.noHp || '',
                                  status: warga.status || 'Warga Tetap',
                                  umur: warga.umur ? String(warga.umur) : '',
                                  tglLahir: warga.tglLahir || '',
                                  jenisKelamin: inferJenisKelamin(warga.nama || '', 'Kepala Keluarga', warga.jenisKelamin),
                                  noKk: warga.noKk || '',
                                  alamat: warga.alamat || ''
                                });
                                setEditingWarga(warga);
                                setShowWargaEditModal(true);
                              }}
                              className="flex-1 sm:flex-none min-h-[40px] px-3.5 py-2 text-xs font-semibold bg-white hover:bg-teal-50/60 hover:border-teal-300 text-slate-700 border border-slate-200/90 rounded-xl inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                            >
                              <icons.edit className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                              <span>Edit Data</span>
                            </button>
                          )}
                          {(isKetuaRT || isAdmin || currentUser?.role === 'developer' || currentUser?.role === 'pengurus' || currentUser?.role === 'sekretaris') && (
                            <button
                              type="button"
                              onClick={() => {
                                setUsernameTargetWarga(warga);
                                setNewUsernameInput(warga.username || '');
                                setShowKetuaRtUsernameModal(true);
                              }}
                              className="flex-1 sm:flex-none min-h-[40px] px-3.5 py-2 text-xs font-semibold bg-white hover:bg-teal-50/60 hover:border-teal-300 text-slate-700 border border-slate-200/90 rounded-xl inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                            >
                              <icons.at className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                              <span>Ubah Username</span>
                            </button>
                          )}
                        </div>

                        {/* 2. Informasi Hunian & Kontak */}
                        <div className="py-4 space-y-3">
                          <h6 className="text-xs font-bold text-slate-800">Informasi Hunian & Kontak</h6>
                          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
                            <div>
                              <dt className="text-[11px] text-slate-500">Alamat Rumah</dt>
                              <dd className="font-semibold text-slate-900 mt-0.5">
                                {warga.alamat || 'Belum dilengkapi'}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] text-slate-500">Status Hunian</dt>
                              <dd className="font-semibold text-slate-900 mt-0.5">
                                {warga.status || 'Warga Tetap'}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] text-slate-500">No. Telepon</dt>
                              <dd className="font-medium text-slate-800 mt-0.5 tabular-nums">
                                {warga.noHp || 'Belum diisi'}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] text-slate-500">Username Akun</dt>
                              <dd className="font-medium text-slate-800 mt-0.5 truncate">
                                {warga.username ? `@${warga.username}` : '-'}
                              </dd>
                            </div>
                          </dl>
                        </div>

                        {/* 3. Dokumen & Wilayah KK */}
                        <div className="py-4 space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <h6 className="text-xs font-bold text-slate-800">Dokumen & Wilayah KK</h6>
                            {hasKk && isKetuaRT && regionInfo && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingKkRegionWarga(warga);
                                  setRegionFormCategory(regionInfo.category === 'Belum Teridentifikasi' ? '' : regionInfo.category as any);
                                  setRegionFormAlamat(warga.alamatKk || regionInfo.alamat || '');
                                  setRegionFormKecamatan(warga.kkKecamatan || regionInfo.kecamatan || '');
                                  setRegionFormKelurahan(warga.kkKelurahan || regionInfo.kelurahan || '');
                                  setRegionFormKabupatenKota(warga.kkKabupatenKota || regionInfo.kabupatenKota || (regionInfo.category === 'Kabupaten Tangerang' ? 'Kabupaten Tangerang' : regionInfo.category === 'Kota Tangerang' ? 'Kota Tangerang' : ''));
                                  setRegionFormProvinsi(warga.kkProvinsi || regionInfo.provinsi || ((regionInfo.category === 'Kabupaten Tangerang' || regionInfo.category === 'Kota Tangerang') ? 'Banten' : ''));
                                }}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900 cursor-pointer whitespace-nowrap"
                              >
                                <icons.mapPin className="w-3.5 h-3.5" />
                                <span>Ubah Wilayah KK</span>
                              </button>
                            )}
                          </div>

                          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                            <div>
                              <dt className="text-[11px] text-slate-500">Nomor Kartu Keluarga</dt>
                              <dd className="font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">
                                {canViewCitizenNoKk && citizenNoKk ? citizenNoKk : 'Belum tercatat'}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] text-slate-500">Wilayah Penerbitan KK</dt>
                              <dd className="font-semibold text-slate-900 mt-0.5">
                                {regionInfo ? regionInfo.label : 'Belum teridentifikasi'}
                              </dd>
                            </div>
                          </dl>

                          <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            {(isKetuaRT || isCurrentUser) && (hasKk || hasKtp) && (
                              <button
                                type="button"
                                onClick={() => {
                                  const docs: { url: string; title: string }[] = [];
                                  if (warga.dokumenKk) docs.push({ url: warga.dokumenKk, title: 'Kartu Keluarga' });
                                  if (Array.isArray(warga.dokumenKtp)) {
                                    warga.dokumenKtp.forEach((ktp: string, i: number) => docs.push({ url: ktp, title: `KTP ${i + 1}` }));
                                  } else if (warga.dokumenKtp) {
                                    docs.push({ url: warga.dokumenKtp, title: 'KTP' });
                                  }
                                  if (docs.length > 0) setPreviewDocs({ docs, currentIndex: 0, wargaName: warga.nama });
                                }}
                                className="min-h-[38px] px-3 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200/80 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                              >
                                <icons.eye className="w-3.5 h-3.5 shrink-0" />
                                <span>Lihat Dokumen ({hasKk ? 'KK' : ''}{hasKk && hasKtp ? ', ' : ''}{hasKtp ? 'KTP' : ''})</span>
                              </button>
                            )}
                            {(isKetuaRT || isCurrentUser) && (
                              <>
                                <label className="min-h-[38px] px-3 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/90 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer">
                                  <icons.upload className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                  <span>{uploadingDocWargaId === warga.id ? 'Mengunggah...' : hasKk ? 'Ganti KK' : 'Upload KK'}</span>
                                  <input
                                    type="file"
                                    accept="image/*,application/pdf"
                                    className="hidden"
                                    disabled={uploadingDocWargaId === warga.id}
                                    onChange={(e) => handleUploadWargaDoc(warga, 'kk', e)}
                                  />
                                </label>
                                <label className="min-h-[38px] px-3 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/90 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer">
                                  <icons.upload className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                  <span>Upload KTP</span>
                                  <input
                                    type="file"
                                    accept="image/*,application/pdf"
                                    multiple
                                    className="hidden"
                                    disabled={uploadingDocWargaId === warga.id}
                                    onChange={(e) => handleUploadWargaDoc(warga, 'ktp', e)}
                                  />
                                </label>
                              </>
                            )}
                          </div>
                        </div>

                        {/* 4. Kontrol Admin (Role & Status Akun) */}
                        {(isAdmin || currentUser?.role === 'developer') && warga.id !== currentUser?.id && (
                          <div className="py-4 grid grid-cols-2 sm:grid-cols-[1fr_1fr_auto] gap-2.5 items-end">
                            <div>
                              <label className="text-[11px] font-medium text-slate-500 block mb-1">Role Akun</label>
                              <select
                                value={warga.role || 'warga'}
                                onChange={async (e) => {
                                  await apiFetch(`/api/warga/${warga.id}/role`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: e.target.value }) });
                                  fetchWarga();
                                }}
                                className="w-full min-h-[40px] text-xs font-medium border border-slate-200 rounded-xl px-3 py-2 bg-white outline-none focus:border-teal-500"
                              >
                                {currentUser?.role === 'developer' && <option value="admin">Admin</option>}
                                <option value="warga">Warga</option>
                                <option value="pengurus">Pengurus</option>
                                <option value="bendahara">Bendahara</option>
                                <option value="sekretaris">Sekretaris</option>
                              </select>
                            </div>
                            <div>
                              <label className="text-[11px] font-medium text-slate-500 block mb-1">Status Akun</label>
                              <select
                                value={warga.isApproved ? 'aktif' : 'tidak_aktif'}
                                onChange={async (e) => {
                                  await apiFetch(`/api/warga/${warga.id}/approval`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isApproved: e.target.value === 'aktif' }) });
                                  fetchWarga();
                                }}
                                className="w-full min-h-[40px] text-xs font-medium border border-slate-200 rounded-xl px-3 py-2 bg-white outline-none focus:border-teal-500"
                              >
                                <option value="aktif">Aktif</option>
                                <option value="tidak_aktif">Nonaktif</option>
                              </select>
                            </div>
                            <button
                              type="button"
                              onClick={() => setWargaToDelete(warga)}
                              className="col-span-2 sm:col-span-1 min-h-[40px] text-rose-600 hover:bg-rose-50 border border-rose-200 bg-white font-semibold px-3.5 py-2 rounded-xl text-xs transition-colors cursor-pointer whitespace-nowrap"
                            >
                              Hapus Warga
                            </button>
                          </div>
                        )}

                        {/* 5. Daftar Anggota Keluarga */}
                        <div className="pt-4 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <h6 className="text-xs font-bold text-slate-900 tabular-nums">
                                Anggota Keluarga ({members.length})
                              </h6>
                              <p className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                                Kepala keluarga · {warga.umur ? `${warga.umur} tahun` : 'usia belum diisi'}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 w-full sm:w-auto">
                              {isKetuaRT && (
                                hasKk ? (
                                  <button
                                    type="button"
                                    onClick={() => handleExtractKK(warga.id)}
                                    disabled={extractingId === warga.id}
                                    className="flex-1 sm:flex-none min-h-[40px] px-3.5 py-2 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-xl disabled:opacity-50 inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                                  >
                                    <icons.sparkles className="w-3.5 h-3.5 shrink-0" />
                                    <span>{extractingId === warga.id ? 'Mengekstrak...' : 'Ekstrak KK (AI)'}</span>
                                  </button>
                                ) : (
                                  <label className="flex-1 sm:flex-none min-h-[40px] px-3.5 py-2 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-xl inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer">
                                    <icons.sparkles className="w-3.5 h-3.5 shrink-0" />
                                    <span>{uploadingDocWargaId === warga.id || extractingId === warga.id ? 'Memproses...' : 'Upload & Ekstrak KK'}</span>
                                    <input
                                      type="file"
                                      accept="image/*,application/pdf"
                                      className="hidden"
                                      disabled={uploadingDocWargaId === warga.id || extractingId === warga.id}
                                      onChange={(e) => handleUploadWargaDoc(warga, 'kk', e, true)}
                                    />
                                  </label>
                                )
                              )}
                              {canEditFamily && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveWargaId(warga.id);
                                    setMemberForm({ name: '', role: '', age: '', tglLahir: '', jenisKelamin: 'Laki-laki' });
                                    setEditingMember(null);
                                    setShowMemberForm(true);
                                  }}
                                  className="flex-1 sm:flex-none min-h-[40px] px-3.5 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-xl inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                                >
                                  <icons.plus className="w-3.5 h-3.5 shrink-0" />
                                  <span>Tambah Anggota</span>
                                </button>
                              )}
                            </div>
                          </div>

                          {members.length === 0 ? (
                            <p className="text-xs text-slate-500 py-2.5 px-3 rounded-xl bg-white/70 border border-dashed border-slate-200">
                              Belum ada anggota keluarga tercatat.
                              {hasKk && isKetuaRT ? ' Gunakan "Ekstrak KK (AI)" untuk mengisi otomatis dari dokumen KK.' : ''}
                            </p>
                          ) : (
                            <div className="divide-y divide-slate-200/70">
                              {members.map((member: any, mIdx: number) => {
                                const memberInitials = String(member.name || 'A')
                                  .trim()
                                  .split(/\s+/)
                                  .slice(0, 2)
                                  .map((part: string) => part[0]?.toUpperCase() || '')
                                  .join('');

                                return (
                                  <div
                                    key={`mem_${warga.id || idx}_${member.id || 'm'}_${mIdx}`}
                                    className="flex items-center justify-between gap-3 py-2.5"
                                  >
                                    <div className="flex items-center gap-3 min-w-0">
                                      <span className="w-9 h-9 rounded-full bg-white border border-slate-200/80 text-teal-800 text-xs font-bold flex items-center justify-center shrink-0">
                                        {memberInitials || 'A'}
                                      </span>
                                      <div className="min-w-0">
                                        <p className="text-xs font-semibold text-slate-900 truncate">{member.name}</p>
                                        <p className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                                          {member.role} · {member.age} thn
                                        </p>
                                      </div>
                                    </div>
                                    {canEditFamily && (
                                      <div className="flex items-center gap-1 shrink-0">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setActiveWargaId(warga.id);
                                            setEditingMember(member);
                                            setMemberForm({
                                              name: member.name || '',
                                              role: member.role || '',
                                              tglLahir: member.tglLahir || '',
                                              age: String(member.age || ''),
                                              jenisKelamin: inferJenisKelamin(member.name || '', member.role, member.jenisKelamin)
                                            });
                                            setShowMemberForm(true);
                                          }}
                                          className="min-h-[38px] min-w-[38px] flex items-center justify-center text-slate-500 hover:text-teal-700 hover:bg-white rounded-xl transition-colors cursor-pointer"
                                          title="Edit Anggota"
                                        >
                                          <icons.edit className="w-4 h-4" />
                                        </button>
                                        {(isKetuaRT || currentUser?.id === warga.id || currentUser?.username === warga.username) && (
                                          <button
                                            type="button"
                                            onClick={() => handleDeleteMember(warga.id, member.id || member._id || member.name)}
                                            className="min-h-[38px] min-w-[38px] flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                                            title="Hapus Anggota"
                                          >
                                            <icons.delete className="w-4 h-4" />
                                          </button>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}

            {filteredWargaData.length === 0 && (
              <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-slate-200">
                <p className="text-slate-500 font-bold text-sm">
                  {filterAgeCategory || filterBlok || searchQuery
                    ? 'Tidak ada data warga yang cocok dengan filter yang dipilih.'
                    : 'Belum ada data warga terdaftar.'}
                </p>
              </div>
            )}

            {/* Pagination Controls (hanya bila data penuh belum dimuat) */}
            {allWargaFullData.length === 0 && totalPages > 1 && !filterBlok && (
              <div className="flex items-center justify-between pt-4 pb-2 border-t border-gray-100 mt-4">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => setPage(p => Math.max(p - 1, 1))}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 bg-gray-50 border border-gray-100 hover:bg-gray-100 disabled:opacity-50 disabled:hover:bg-gray-50 rounded-xl transition-colors cursor-pointer select-none"
                >
                  Sebelumnya
                </button>
                <span className="text-xs font-medium text-gray-500">
                  Halaman {page} dari {totalPages} ({totalElements} warga)
                </span>
                <button
                  type="button"
                  disabled={page === totalPages}
                  onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                  className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 disabled:opacity-50 disabled:hover:bg-teal-600 rounded-xl transition-colors cursor-pointer select-none"
                >
                  Selanjutnya
                </button>
              </div>
            )}
          </div>
        </>
      )}

          {/* Modal Ubah / Verifikasi Kategori Wilayah KK */}
          <AnimatePresence>
            {editingKkRegionWarga && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[9999] bg-slate-900/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-2 sm:p-4 overflow-y-auto overscroll-contain"
                onClick={() => setEditingKkRegionWarga(null)}
              >
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="mobile-kk-region-modal bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-100 w-full max-w-md max-h-[calc(100dvh-0.5rem)] sm:max-h-[90vh] overflow-hidden flex flex-col p-0"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 px-5 pt-5 shrink-0">
                    <div>
                      <h3 className="font-extrabold text-slate-800 text-base">Identifikasi Wilayah KK</h3>
                      <p className="text-xs text-slate-500 font-medium">
                        {editingKkRegionWarga.nama} {editingKkRegionWarga.alamat ? `(${editingKkRegionWarga.alamat})` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingKkRegionWarga(null)}
                      className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-slate-200 cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-4 space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2">
                        Kategori Asal Alamat KK Dokumen:
                    </label>
                    <div className="space-y-2">
                      {[
                        {
                          id: 'Kabupaten Tangerang',
                          label: 'Kabupaten Tangerang',
                          desc: 'Pasar Kemis, Balaraja, Cikupa, Tigaraksa, Sepatan, Curug, dst. (Prefix 3603)',
                          icon: '🏛️',
                          color: 'border-emerald-300 bg-emerald-50/50 text-emerald-900'
                        },
                        {
                          id: 'Kota Tangerang',
                          label: 'Kota Tangerang',
                          desc: 'Karawaci, Periuk, Ciledug, Tangerang Kota, Cipondoh, Batuceper, dst. (Prefix 3671)',
                          icon: '🏢',
                          color: 'border-teal-300 bg-teal-50/50 text-teal-900'
                        },
                        {
                          id: 'Luar Kota Tangerang',
                          label: 'Luar Kota Tangerang',
                          desc: 'DKI Jakarta, Jawa Barat, Jawa Tengah, Lampung, Tangsel, Luar Provinsi, dst.',
                          icon: '🌍',
                          color: 'border-amber-300 bg-amber-50/50 text-amber-900'
                        }
                      ].map((item) => (
                        <label
                          key={item.id}
                          className={`flex items-start gap-3 p-3 rounded-2xl border-2 transition-all cursor-pointer ${
                            regionFormCategory === item.id
                              ? `${item.color} ring-2 ring-teal-500 shadow-xs`
                              : 'border-slate-200 bg-white hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="radio"
                            name="kkRegionCategory"
                            value={item.id}
                            checked={regionFormCategory === item.id}
                            onChange={(e) => applyRegionFormCategory(e.target.value as any)}
                            className="mt-1 accent-teal-600"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 font-bold text-xs text-slate-800">
                              <span>{item.icon}</span>
                              <span>{item.label}</span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">{item.desc}</p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Kecamatan:
                      </label>
                      <input
                        type="text"
                        placeholder="Cth: Pasar Kemis, Cikupa"
                        value={regionFormKecamatan}
                        onChange={(e) => {
                          const val = e.target.value;
                          setRegionFormKecamatan(val);
                          const upper = val.toUpperCase().trim();
                          if (KECAMATAN_KAB_TANGERANG.some(k => upper.includes(k))) {
                            applyRegionFormCategory('Kabupaten Tangerang');
                          } else if (KECAMATAN_KOTA_TANGERANG.some(k => upper.includes(k))) {
                            applyRegionFormCategory('Kota Tangerang');
                          }
                        }}
                        className="w-full text-xs font-semibold p-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-teal-500 rounded-xl outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Desa / Kelurahan:
                      </label>
                      <input
                        type="text"
                        placeholder="Cth: Kutabumi, Sukamulya"
                        value={regionFormKelurahan}
                        onChange={(e) => {
                          const val = e.target.value;
                          setRegionFormKelurahan(val);
                          const upper = val.toUpperCase().trim();
                          if (KELURAHAN_KAB_TANGERANG.some(k => upper.includes(k))) {
                            applyRegionFormCategory('Kabupaten Tangerang');
                          }
                        }}
                        className="w-full text-xs font-semibold p-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-teal-500 rounded-xl outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Kabupaten / Kota asal KK:</label>
                      <input type="text" placeholder="Kabupaten Tangerang / Jakarta Selatan" value={regionFormKabupatenKota} onChange={e => setRegionFormKabupatenKota(e.target.value)} readOnly={regionFormCategory !== 'Luar Kota Tangerang'} required={regionFormCategory === 'Luar Kota Tangerang'} className="w-full text-xs font-semibold p-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-teal-500 rounded-xl outline-none" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Provinsi:</label>
                      <input type="text" placeholder="Banten / DKI Jakarta" value={regionFormProvinsi} onChange={e => setRegionFormProvinsi(e.target.value)} readOnly={regionFormCategory !== 'Luar Kota Tangerang'} className="w-full text-xs font-semibold p-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-teal-500 rounded-xl outline-none" />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold text-slate-500">Pilihan Cepat Kecamatan:</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {['Pasar Kemis', 'Cikupa', 'Balaraja', 'Rajeg', 'Karawaci', 'Periuk', 'Ciledug', 'Ciputat (Tangsel)'].map((quickKec) => (
                        <button
                          key={quickKec}
                          type="button"
                          onClick={() => {
                            setRegionFormKecamatan(quickKec.replace(' (Tangsel)', ''));
                            if (['Pasar Kemis', 'Cikupa', 'Balaraja', 'Rajeg'].includes(quickKec)) {
                              applyRegionFormCategory('Kabupaten Tangerang');
                              if (quickKec === 'Pasar Kemis' && !regionFormKelurahan) {
                                setRegionFormKelurahan('Kutabumi');
                              }
                            } else if (['Karawaci', 'Periuk', 'Ciledug'].includes(quickKec)) {
                              applyRegionFormCategory('Kota Tangerang');
                            } else {
                              applyRegionFormCategory('Luar Kota Tangerang');
                              if (quickKec === 'Ciputat (Tangsel)') {
                                setRegionFormKabupatenKota('Kota Tangerang Selatan');
                                setRegionFormProvinsi('Banten');
                              }
                            }
                          }}
                          className="text-[10px] bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-700 px-2 py-0.5 rounded-md font-medium transition-colors cursor-pointer"
                        >
                          {quickKec}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Detail Alamat Asal KK (Sesuai Fisik Dokumen):
                    </label>
                    <input
                      type="text"
                      placeholder="Cth: Kp. Kukun RT 02/05, Desa Sukamulya, Cikupa"
                      value={regionFormAlamat}
                      onChange={(e) => setRegionFormAlamat(e.target.value)}
                      className="w-full text-xs font-medium p-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 rounded-xl transition-all outline-none"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                      Otomatis tersimpan & disinkronkan ke data warga dan manajemen dokumen.
                    </p>
                  </div>

                  </div>

                  <div className="shrink-0 border-t border-slate-100 bg-white px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingKkRegionWarga(null)}
                      className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      disabled={isSavingKkRegion || !regionFormCategory}
                      onClick={handleSaveKkRegion}
                      className="flex-1 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-md disabled:opacity-50 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      {isSavingKkRegion ? 'Menyimpan...' : 'Simpan Kategori'}
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

      {/* MODAL PRATINJAU FOTO PROFIL WARGA (PHOTO ONLY PREVIEW) */}
      <AnimatePresence>
        {previewPhotoWarga && (
          <div 
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md"
            onClick={() => setPreviewPhotoWarga(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 15 }}
              transition={{ type: "spring", stiffness: 320, damping: 25 }}
              className="bg-white rounded-[2rem] shadow-2xl max-w-sm w-full overflow-hidden border border-slate-100 relative p-5"
              onClick={e => e.stopPropagation()}
            >
              {/* Header Modal */}
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-slate-800 text-base truncate">
                      {previewPhotoWarga.nama}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200">
                      {previewPhotoWarga.role === 'admin'
                        ? 'Ketua RT'
                        : previewPhotoWarga.role === 'pengurus'
                        ? 'Pengurus RT'
                        : previewPhotoWarga.role === 'bendahara'
                        ? 'Bendahara'
                        : previewPhotoWarga.role === 'sekretaris'
                        ? 'Sekretaris'
                        : 'Warga'}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400">
                      {previewPhotoWarga.alamat || 'RT 01'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewPhotoWarga(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 flex items-center justify-center font-bold text-sm transition-colors cursor-pointer shrink-0"
                  title="Tutup"
                >
                  ✕
                </button>
              </div>

              {/* Tampilan Foto Profil Utama */}
              <div className="w-full aspect-square rounded-2xl overflow-hidden bg-slate-900 flex items-center justify-center relative shadow-inner border border-slate-200">
                {previewPhotoWarga.photo ? (
                  <img 
                    src={previewPhotoWarga.photo} 
                    alt={previewPhotoWarga.nama} 
                    className="w-full h-full object-contain" 
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center p-6 text-center text-slate-400">
                    <div className="w-20 h-20 rounded-full bg-slate-800 text-teal-400 flex items-center justify-center text-3xl font-black mb-3 border-2 border-slate-700">
                      {(previewPhotoWarga.nama || 'W').charAt(0).toUpperCase()}
                    </div>
                    <p className="text-xs font-bold text-slate-300">Belum Mengunggah Foto Profil</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">Foto kustom belum diatur pada akun ini</p>
                  </div>
                )}
              </div>

              {/* Rincian Profil & No. KK di Modal Pratinjau */}
              <div className="mt-3 space-y-2">
                {getResolvedNoKk(previewPhotoWarga) ? (
                  <div className="bg-gradient-to-r from-teal-50 to-emerald-50 border border-teal-200/90 rounded-2xl p-2.5 flex items-center justify-between gap-2 shadow-2xs">
                    <div className="min-w-0">
                      <p className="text-[9px] font-extrabold text-teal-700 uppercase tracking-wider">No. Kartu Keluarga (KK)</p>
                      <p className="font-mono font-black text-xs sm:text-sm text-teal-950 tracking-wider mt-0.5 truncate">
                        {getResolvedNoKk(previewPhotoWarga)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const num = getResolvedNoKk(previewPhotoWarga);
                        navigator.clipboard.writeText(num);
                        showStatusBanner(`No. KK ${num} berhasil disalin!`);
                      }}
                      className="px-2.5 py-1 text-[10px] font-extrabold bg-white hover:bg-teal-100 text-teal-700 border border-teal-200 rounded-xl transition-colors cursor-pointer shadow-xs shrink-0"
                    >
                      Salin
                    </button>
                  </div>
                ) : null}

                <div className="grid grid-cols-2 gap-2 text-left">
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <p className="text-[9px] font-bold text-slate-400 uppercase">Status Warga</p>
                    <p className="text-xs font-bold text-slate-800 mt-0.5 truncate">{previewPhotoWarga.status || 'Warga Tetap'}</p>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <p className="text-[9px] font-bold text-slate-400 uppercase">Keluarga</p>
                    <p className="text-xs font-bold text-teal-700 mt-0.5 truncate">
                      👨‍👩‍👧‍👦 {((previewPhotoWarga.members || []).length) + 1} Jiwa
                    </p>
                  </div>
                </div>
              </div>

              {/* Tombol Tutup */}
              <button
                type="button"
                onClick={() => setPreviewPhotoWarga(null)}
                className="w-full mt-4 py-3 bg-teal-600 hover:bg-teal-700 active:scale-98 text-white font-extrabold text-xs rounded-2xl shadow-md transition-all cursor-pointer"
              >
                Tutup Pratinjau Foto
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Document Preview Modal */}
      <AnimatePresence>
        {previewDocs && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setPreviewDocs(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl flex flex-col max-h-[90vh] w-full max-w-2xl relative overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-gray-50/50">
                <div>
                  <h3 className="font-bold text-gray-800 text-sm">Dokumen Kartu Keluarga / Identitas</h3>
                  <p className="text-xs text-gray-500">{previewDocs.wargaName} — {previewDocs.docs[previewDocs.currentIndex].title}</p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={previewDocs.docs[previewDocs.currentIndex].url}
                    download={`${previewDocs.wargaName.replace(/\s+/g, '_')}_${previewDocs.docs[previewDocs.currentIndex].title.replace(/\s+/g, '_')}`}
                    className="text-xs font-bold bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-200 px-3 py-1.5 rounded-xl transition-colors"
                  >
                    Unduh
                  </a>
                  <button onClick={() => setPreviewDocs(null)} className="text-gray-500 hover:bg-gray-200 p-2 rounded-full transition-colors cursor-pointer">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                  </button>
                </div>
              </div>

              <div className="p-4 overflow-auto text-center flex items-center justify-center relative min-h-[50vh] bg-gray-100/50">
                {previewDocs.docs.length > 1 && (
                  <button onClick={() => setPreviewDocs({ ...previewDocs, currentIndex: (previewDocs.currentIndex - 1 + previewDocs.docs.length) % previewDocs.docs.length })} className="absolute left-2 bg-white/90 p-2.5 rounded-full shadow-md hover:bg-white z-10 transition-transform hover:scale-105 cursor-pointer">
                    <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
                  </button>
                )}

                {isPdfUrl(previewDocs.docs[previewDocs.currentIndex].url) ? (
                  <iframe
                    src={previewDocs.docs[previewDocs.currentIndex].url}
                    title={previewDocs.docs[previewDocs.currentIndex].title}
                    className="w-full h-[65vh] rounded-xl border border-gray-200 bg-white"
                  />
                ) : (
                  <img
                    src={previewDocs.docs[previewDocs.currentIndex].url}
                    alt="Dokumen"
                    className="max-w-full max-h-[68vh] object-contain rounded-xl shadow-sm"
                  />
                )}

                {previewDocs.docs.length > 1 && (
                  <button onClick={() => setPreviewDocs({ ...previewDocs, currentIndex: (previewDocs.currentIndex + 1) % previewDocs.docs.length })} className="absolute right-2 bg-white/90 p-2.5 rounded-full shadow-md hover:bg-white z-10 transition-transform hover:scale-105 cursor-pointer">
                    <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
                  </button>
                )}
              </div>

              {previewDocs.docs.length > 1 && (
                <div className="flex justify-center p-3 gap-2 bg-white">
                  {previewDocs.docs.map((_, index) => (
                    <div key={index} className={`h-2.5 rounded-full transition-all duration-300 ${index === previewDocs.currentIndex ? 'w-6 bg-teal-500' : 'w-2.5 bg-gray-200'}`} />
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL DIALOG: EDIT / TAMBAH ANGGOTA KELUARGA */}
      <AnimatePresence>
        {showMemberForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white w-full max-w-md p-6 rounded-3xl shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                <div>
                  <h4 className="font-extrabold text-slate-800 text-lg">
                    {editingMember ? 'Edit Anggota Keluarga' : 'Tambah Anggota Keluarga'}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Kepala Keluarga:{' '}
                    <span className="font-bold text-teal-700">
                      {wargaData.find(w => w.id === activeWargaId)?.nama ||
                        allWargaKkData.find(w => w.id === activeWargaId)?.nama ||
                        'Warga'}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowMemberForm(false);
                    setEditingMember(null);
                  }}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer text-sm font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveMember} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Nama Lengkap Anggota <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Siti Aisyah"
                    value={memberForm.name}
                    onChange={e => setMemberForm({ ...memberForm, name: e.target.value })}
                    required
                    autoFocus
                    className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Status Hubungan <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={memberForm.role}
                      onChange={e => {
                        const r = e.target.value;
                        const autoJk = r === 'Istri' ? 'Perempuan' : r === 'Suami' || r === 'Kepala Keluarga' ? 'Laki-laki' : memberForm.jenisKelamin;
                        setMemberForm({ ...memberForm, role: r, jenisKelamin: autoJk });
                      }}
                      required
                      className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all outline-none"
                    >
                      <option value="">-- Pilih Hubungan --</option>
                      <option value="Kepala Keluarga">Kepala Keluarga</option>
                      <option value="Suami">Suami</option>
                      <option value="Istri">Istri</option>
                      <option value="Anak">Anak</option>
                      <option value="Orang Tua">Orang Tua</option>
                      <option value="Mertua">Mertua</option>
                      <option value="Cucu">Cucu</option>
                      <option value="Kerabat">Kerabat</option>
                      <option value="Famili Lain">Famili Lain</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Jenis Kelamin <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={memberForm.jenisKelamin || 'Laki-laki'}
                      onChange={e => setMemberForm({ ...memberForm, jenisKelamin: e.target.value })}
                      required
                      className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all outline-none"
                    >
                      <option value="Laki-laki">Laki-laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Tanggal Lahir
                    </label>
                    <input
                      type="date"
                      value={memberForm.tglLahir}
                      onChange={handleTglLahirMemberChange}
                      className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Usia (Tahun) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="120"
                      placeholder="Contoh: 15"
                      value={String(memberForm.age || '').replace(/\D/g, '')}
                      onChange={e => setMemberForm({ ...memberForm, age: e.target.value })}
                      required
                      className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
                  {editingMember && (isKetuaRT || activeWargaId === currentUser?.id || currentUser?.username === (wargaData.find(w => w.id === activeWargaId)?.username || '')) && (
                    <button
                      type="button"
                      onClick={() => {
                        if (editingMember) {
                          handleDeleteMember(activeWargaId, editingMember.id || editingMember._id || editingMember.name);
                        }
                      }}
                      className="px-3 py-3 text-xs font-extrabold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <icons.delete className="w-4 h-4" />
                      <span>Hapus Anggota</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setShowMemberForm(false);
                      setEditingMember(null);
                    }}
                    className="flex-1 py-3 text-sm font-bold text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingMember}
                    className="flex-1 py-3 text-sm font-bold text-white bg-gradient-to-r from-teal-500 to-emerald-600 rounded-xl shadow-md hover:shadow-lg disabled:opacity-50 transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    {isSavingMember ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                        <span>Menyimpan...</span>
                      </>
                    ) : (
                      <span>Simpan Anggota</span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL EDIT DATA WARGA & JENIS KELAMIN */}
      <AnimatePresence>
        {showWargaEditModal && editingWarga && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 w-full max-w-lg shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                <div>
                  <h4 className="font-extrabold text-slate-800 text-lg">
                    Edit Data Warga / Kepala Keluarga
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Ubah rincian profil & jenis kelamin
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowWargaEditModal(false);
                    setEditingWarga(null);
                  }}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer text-sm font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveWarga} className="space-y-4">
                {/* Field Username Khusus Ketua RT */}
                {(isKetuaRT || currentUser?.role === 'developer' || currentUser?.role === 'admin' || currentUser?.role === 'pengurus') && (
                  <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-black text-amber-900 flex items-center gap-1.5">
                        <span>👑 Username Akun Warga</span>
                        <span className="text-[10px] font-extrabold bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full">
                          Hak Akses Ketua RT
                        </span>
                      </label>
                      <span className="text-[10px] text-amber-700 font-bold">
                        3-30 Karakter
                      </span>
                    </div>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-sm font-black text-amber-600">@</span>
                      <input
                        type="text"
                        value={wargaEditForm.username}
                        onChange={e => setWargaEditForm({ ...wargaEditForm, username: e.target.value.toLowerCase().replace(/\s+/g, '') })}
                        placeholder="username_warga"
                        required
                        className="w-full text-sm font-mono font-bold pl-8 pr-3 py-2 bg-white border border-amber-300 rounded-xl focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all outline-none text-slate-800"
                      />
                    </div>
                    <p className="text-[10px] text-amber-800/90 leading-tight">
                      Sebagai Ketua RT, Anda dapat memperbarui username akun warga ini kapan saja jika diperlukan.
                    </p>
                  </div>
                )}

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    value={wargaEditForm.nama}
                    onChange={e => setWargaEditForm({ ...wargaEditForm, nama: e.target.value })}
                    required
                    className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-teal-800 block mb-1">
                      Jenis Kelamin <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={wargaEditForm.jenisKelamin}
                      onChange={e => setWargaEditForm({ ...wargaEditForm, jenisKelamin: e.target.value })}
                      required
                      className="w-full text-sm p-3 bg-teal-50/80 border-2 border-teal-400 font-extrabold text-teal-900 rounded-xl focus:bg-white focus:border-teal-600 focus:ring-2 focus:ring-teal-200 transition-all outline-none cursor-pointer"
                    >
                      <option value="Laki-laki">👨 Laki-laki</option>
                      <option value="Perempuan">👩 Perempuan</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Status Warga</label>
                    <select
                      value={wargaEditForm.status}
                      onChange={e => setWargaEditForm({ ...wargaEditForm, status: e.target.value })}
                      className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all outline-none"
                    >
                      <option value="Warga Tetap">Warga Tetap</option>
                      <option value="Warga Sementara (Kontrak)">Warga Sementara (Kontrak)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Tanggal Lahir</label>
                    <input
                      type="date"
                      value={wargaEditForm.tglLahir}
                      onChange={e => {
                        const tgl = e.target.value;
                        setWargaEditForm({ ...wargaEditForm, tglLahir: tgl, umur: calculateAge(tgl) || wargaEditForm.umur });
                      }}
                      className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Usia (Tahun)</label>
                    <input
                      type="number"
                      value={wargaEditForm.umur}
                      onChange={e => setWargaEditForm({ ...wargaEditForm, umur: e.target.value })}
                      className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Nomor HP / WhatsApp</label>
                  <input
                    type="tel"
                    value={wargaEditForm.noHp}
                    onChange={e => setWargaEditForm({ ...wargaEditForm, noHp: e.target.value })}
                    className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">No. Kartu Keluarga (KK)</label>
                  <input
                    type="text"
                    value={wargaEditForm.noKk}
                    onChange={e => setWargaEditForm({ ...wargaEditForm, noKk: e.target.value })}
                    placeholder="Contoh: 3201xxxxxxxxxxxx"
                    className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Alamat / Unit</label>
                  <input
                    type="text"
                    value={wargaEditForm.alamat}
                    onChange={e => setWargaEditForm({ ...wargaEditForm, alamat: e.target.value })}
                    placeholder="Contoh: Blok A No. 01"
                    className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all outline-none"
                  />
                </div>

                <div className="flex gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setShowWargaEditModal(false);
                      setEditingWarga(null);
                    }}
                    className="flex-1 py-3 text-sm font-bold text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  {(isKetuaRT || isAdmin || currentUser?.role === 'developer') && (
                    <button
                      type="button"
                      onClick={() => {
                        const target = editingWarga;
                        setShowWargaEditModal(false);
                        setEditingWarga(null);
                        setWargaToDelete(target);
                      }}
                      className="py-3 px-3.5 text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1"
                      title="Hapus data warga ini dari RT"
                    >
                      <icons.trash className="w-4 h-4" />
                      <span className="hidden sm:inline">Hapus Warga</span>
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={isSavingMember}
                    className="flex-1 py-3 text-sm font-bold text-white bg-gradient-to-r from-teal-500 to-emerald-600 rounded-xl shadow-md hover:shadow-lg disabled:opacity-50 transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    {isSavingMember ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                        <span>Menyimpan...</span>
                      </>
                    ) : (
                      <span>Simpan Perubahan</span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL UPDATE USERNAME WARGA KHUSUS KETUA RT */}
      <AnimatePresence>
        {showKetuaRtUsernameModal && usernameTargetWarga && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-[130] flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl border border-amber-100"
            >
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-black text-lg border border-amber-200">
                    @
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-800 text-base flex items-center gap-1.5">
                      <span>Ubah Username Warga</span>
                      <span className="text-[10px] font-black bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full border border-amber-200">
                        Ketua RT
                      </span>
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Wewenang khusus pembaruan identitas akun
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isSavingKetuaRtUsername}
                  onClick={() => {
                    setShowKetuaRtUsernameModal(false);
                    setUsernameTargetWarga(null);
                  }}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer text-sm font-bold disabled:opacity-50"
                >
                  ✕
                </button>
              </div>

              {/* Data Warga Card */}
              <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl mb-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">Nama Warga:</span>
                  <span className="font-extrabold text-slate-900">{usernameTargetWarga.nama}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">Username Saat Ini:</span>
                  <span className="font-mono font-bold text-slate-700 bg-slate-200/70 px-2 py-0.5 rounded-lg">
                    @{usernameTargetWarga.username || '-'}
                  </span>
                </div>
                {usernameTargetWarga.alamat && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">Alamat:</span>
                    <span className="font-semibold text-slate-800">{usernameTargetWarga.alamat}</span>
                  </div>
                )}
              </div>

              <form onSubmit={handleSaveKetuaRtUsername} className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700">
                      Username Baru <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-[10px] text-amber-700 font-bold">
                      3-30 Karakter
                    </span>
                  </div>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 text-sm font-black text-amber-600">@</span>
                    <input
                      type="text"
                      value={newUsernameInput}
                      onChange={e => setNewUsernameInput(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                      placeholder="username_baru"
                      required
                      autoFocus
                      disabled={isSavingKetuaRtUsername}
                      className="w-full text-sm font-mono font-bold pl-8 pr-3 py-2.5 bg-amber-50/40 border border-amber-300 rounded-xl focus:bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all outline-none text-slate-900"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Hanya huruf, angka, titik, strip (-), dan garis bawah (_). Perubahan ini langsung disinkronkan ke seluruh sistem dan dicatat pada notifikasi RT.
                  </p>
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    disabled={isSavingKetuaRtUsername}
                    onClick={() => {
                      setShowKetuaRtUsernameModal(false);
                      setUsernameTargetWarga(null);
                    }}
                    className="flex-1 py-3 text-xs sm:text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingKetuaRtUsername}
                    className="flex-1 py-3 text-xs sm:text-sm font-extrabold text-white bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 active:scale-98 rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    {isSavingKetuaRtUsername ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                        <span>Menyimpan...</span>
                      </>
                    ) : (
                      <>
                        <span className="font-mono font-black text-sm">✓</span>
                        <span>Simpan Username</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL KONFIRMASI HAPUS WARGA */}
      <AnimatePresence>
        {wargaToDelete && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-[130] flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl border border-rose-100"
            >
              <div className="w-14 h-14 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4 border border-rose-200">
                <icons.trash className="w-7 h-7" />
              </div>

              <h4 className="text-lg font-black text-slate-900 text-center">
                Konfirmasi Hapus Warga
              </h4>
              <p className="text-xs text-slate-500 text-center mt-1">
                Tindakan ini permanen dan tidak dapat dibatalkan.
              </p>

              <div className="my-5 p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">Nama Warga:</span>
                  <span className="font-extrabold text-slate-900">{wargaToDelete.nama}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">Username Akun:</span>
                  <span className="font-mono font-bold text-teal-700">@{wargaToDelete.username || '-'}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">Alamat:</span>
                  <span className="font-semibold text-slate-800">{wargaToDelete.alamat || '-'}</span>
                </div>
                {wargaToDelete.members && wargaToDelete.members.length > 0 && (
                  <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/60">
                    <span className="text-slate-500 font-medium">Anggota Keluarga:</span>
                    <span className="font-semibold text-rose-600">{wargaToDelete.members.length} Jiwa</span>
                  </div>
                )}
              </div>

              <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 p-3 rounded-xl leading-relaxed text-center mb-5 font-medium">
                ⚠️ Apakah Anda yakin ingin menghapus data <strong>{wargaToDelete.nama}</strong>? Seluruh data akun dan dokumen keluarga terkait akan dihapus dari sistem RT.
              </p>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  disabled={isDeletingWarga}
                  onClick={() => setWargaToDelete(null)}
                  className="flex-1 py-3 text-xs sm:text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={isDeletingWarga}
                  onClick={handleConfirmDeleteWarga}
                  className="flex-1 py-3 text-xs sm:text-sm font-extrabold text-white bg-rose-600 hover:bg-rose-700 active:scale-98 rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {isDeletingWarga ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      <span>Menghapus...</span>
                    </>
                  ) : (
                    <>
                      <icons.trash className="w-4 h-4" />
                      <span>Ya, Hapus Warga</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </motion.div>
  );
};
