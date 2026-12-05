'use client';

import React, { useState } from 'react';
import {
  Scale,
  FlaskConical,
  Droplets,
  Info,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useScalecarb } from '@/components/ScalecarbProvider';
import {
  evaluateRawMaterialRules,
  RawMaterialGrade,
  RawMaterialSample,
} from '@/lib/scalecarb-data';

function getGradeBadgeClasses(grade: RawMaterialGrade) {
  switch (grade) {
    case 'Good':
      return 'bg-success-container text-on-success-container';
    case 'Moderate':
      return 'bg-warning-container text-on-warning-container';
    case 'Poor':
      return 'bg-light-error-container text-light-on-error-container';
  }
}

export default function RawMaterialIntelligencePage() {
  const { rawMaterials, addRawMaterialEvaluation } = useScalecarb();

  const [batchId, setBatchId] = useState('RM-2026-049');
  const [source, setSource] = useState('Kakap Merah (Indramayu)');
  const [massKg, setMassKg] = useState('25.0');
  const [moisturePct, setMoisturePct] = useState('8.4');
  const [mineralPct, setMineralPct] = useState('38.2');
  const [ashPct, setAshPct] = useState('29.5');
  const [organicPct, setOrganicPct] = useState('53.4');

  const [assessment, setAssessment] = useState<RawMaterialSample>(() =>
    evaluateRawMaterialRules({
      id: 'RM-2026-049',
      source: 'Kakap Merah (Indramayu)',
      massKg: 25.0,
      moisturePct: 8.4,
      mineralPct: 38.2,
      ashPct: 29.5,
      organicPct: 53.4,
    })
  );

  const runAnalysis = (
    override?: {
      id: string;
      source: string;
      massKg: number;
      moisturePct: number;
      mineralPct: number;
      ashPct: number;
      organicPct: number;
    },
    saveToHistory = true
  ) => {
    const payload = override ?? {
      id: batchId.trim() || 'RM-BARU',
      source,
      massKg: parseFloat(massKg) || 0,
      moisturePct: parseFloat(moisturePct) || 0,
      mineralPct: parseFloat(mineralPct) || 0,
      ashPct: parseFloat(ashPct) || 0,
      organicPct: parseFloat(organicPct) || 0,
    };
    const evaluated = evaluateRawMaterialRules(payload);
    setAssessment(evaluated);
    if (saveToHistory) {
      addRawMaterialEvaluation(evaluated);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runAnalysis(undefined, true);
  };

  const handleLoadHighAshSample = () => {
    const sample = {
      id: 'RM-2026-050',
      source: 'Nila (Cirata)',
      massKg: 20.5,
      moisturePct: 14.2,
      mineralPct: 44.5,
      ashPct: 39.4,
      organicPct: 42.0,
    };
    setBatchId(sample.id);
    setSource(sample.source);
    setMassKg(String(sample.massKg));
    setMoisturePct(String(sample.moisturePct));
    setMineralPct(String(sample.mineralPct));
    setAshPct(String(sample.ashPct));
    setOrganicPct(String(sample.organicPct));
    runAnalysis(sample, false);
  };

  const handleSelectRow = (row: RawMaterialSample) => {
    setBatchId(row.id);
    setSource(row.source);
    setMassKg(String(row.massKg));
    setMoisturePct(String(row.moisturePct));
    setMineralPct(String(row.mineralPct));
    setAshPct(String(row.ashPct));
    setOrganicPct(String(row.organicPct));
    setAssessment(row);
  };

  return (
    <AppShell
      title="Intelijen Bahan Baku"
      subtitle="Evaluasi kelayakan limbah sisik ikan berbasis aturan laboratorium awal"
      statusText="Evaluasi Berbasis Aturan"
    >
      {/* Rule-based Notice */}
      <div className="rounded-md bg-light-secondary-container border border-light-outline-variant px-4 py-3 flex items-center gap-3 text-light-on-secondary-container">
        <Scale className="w-5 h-5 shrink-0" />
        <p className="font-body text-sm">
          Penilaian kualitas bahan baku pada prototipe awal ini menggunakan{' '}
          <strong>evaluasi berbasis aturan (rule-based)</strong> dari parameter uji fisik-kimia laboratorium, bukan pengenalan gambar otomatis.
        </p>
      </div>

      {/* Two Column Layout: Input Form + Quality Assessment Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Raw Material Test Data Form (7 cols) */}
        <section className="lg:col-span-7 bg-light-surface rounded-md border border-light-outline-variant p-6 flex flex-col gap-4">
          <header className="flex flex-col gap-1 border-b border-light-outline-variant pb-4">
            <h2 className="font-headline text-lg font-semibold text-navy">
              Input Data Uji Bahan Baku Sisik Ikan
            </h2>
            <p className="font-body text-xs text-light-on-surface-variant">
              Masukkan hasil pengukuran awal bahan baku sebelum tahap demineralisasi dan karbonisasi.
            </p>
          </header>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold text-navy">Batch ID</span>
              <input
                type="text"
                value={batchId}
                onChange={(e) => setBatchId(e.target.value)}
                className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-mono text-[13px] focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold text-navy">
                Sumber Bahan Baku
              </span>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-sm focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                <option value="Kakap Merah (Indramayu)">Sisik Kakap Merah — Indramayu</option>
                <option value="Bandeng (Sidoarjo)">Sisik Bandeng — Sidoarjo</option>
                <option value="Nila (Cirata)">Sisik Nila — Cirata</option>
                <option value="Kakap Putih (Lampung)">Sisik Kakap Putih — Lampung</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold text-navy">
                Massa Bahan Baku (kg)
              </span>
              <input
                type="number"
                step="0.1"
                min="0"
                value={massKg}
                onChange={(e) => setMassKg(e.target.value)}
                className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-mono text-[13px] focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
              <span className="font-body text-xs text-light-on-surface-variant">
                Berat kering awal setelah pencucian
              </span>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold text-navy">
                Kadar Air / Moisture (%)
              </span>
              <input
                type="number"
                step="0.1"
                min="0"
                max="100"
                value={moisturePct}
                onChange={(e) => setMoisturePct(e.target.value)}
                className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-mono text-[13px] focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
              <span className="font-body text-xs text-light-on-surface-variant">
                Ideal &lt; 10% agar pirolisis stabil
              </span>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold text-navy">
                Kandungan Mineral / Ca-P (%)
              </span>
              <input
                type="number"
                step="0.1"
                min="0"
                max="100"
                value={mineralPct}
                onChange={(e) => setMineralPct(e.target.value)}
                className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-mono text-[13px] focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
              <span className="font-body text-xs text-light-on-surface-variant">
                Hidroksiapatit alami sebelum asam
              </span>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold text-navy">
                Kadar Abu / Ash Content (%)
              </span>
              <input
                type="number"
                step="0.1"
                min="0"
                max="100"
                value={ashPct}
                onChange={(e) => setAshPct(e.target.value)}
                className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-mono text-[13px] focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
              <span className="font-body text-xs text-light-on-surface-variant">
                Batas wajar pra-demineralisasi &lt; 35%
              </span>
            </label>

            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="font-label text-xs font-semibold text-navy">
                Komposisi Organik / Kolagen (%)
              </span>
              <input
                type="number"
                step="0.1"
                min="0"
                max="100"
                value={organicPct}
                onChange={(e) => setOrganicPct(e.target.value)}
                className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-mono text-[13px] focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
              <span className="font-body text-xs text-light-on-surface-variant">
                Sumber karbon utama untuk grafitisasi katalitik
              </span>
            </label>

            <div className="sm:col-span-2 flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={handleLoadHighAshSample}
                className="inline-flex items-center justify-center px-4 py-2.5 rounded bg-light-surface text-navy border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-150 font-label text-sm font-semibold whitespace-nowrap"
              >
                Contoh Kadar Abu Tinggi
              </button>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-tertiary transition-colors duration-150 font-label text-sm font-semibold whitespace-nowrap"
              >
                <FlaskConical className="w-[18px] h-[18px]" />
                <span>Analisis Bahan Baku</span>
              </button>
            </div>
          </form>
        </section>

        {/* Right: Quality Assessment Card (5 cols) */}
        <aside className="lg:col-span-5 flex flex-col gap-4">
          <article className="bg-light-surface rounded-md border border-light-outline-variant p-6 flex flex-col gap-4 shadow-sm">
            <header className="flex items-center justify-between gap-2 border-b border-light-outline-variant pb-4">
              <div>
                <span className="font-label text-[11px] font-semibold text-light-on-surface-variant tracking-wide">
                  Hasil Klasifikasi Aturan
                </span>
                <h2 className="font-headline text-lg font-semibold text-navy">
                  Batch {assessment.id}
                </h2>
              </div>
              <span
                className={`inline-flex items-center px-3 py-1 rounded font-label text-xs font-semibold whitespace-nowrap ${getGradeBadgeClasses(
                  assessment.grade
                )}`}
              >
                {assessment.grade}
              </span>
            </header>

            {/* Composition Summary Bars */}
            <div className="flex flex-col gap-3">
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-light-on-surface-variant">
                    Komposisi Organik (Sumber Karbon)
                  </span>
                  <span className="font-mono text-navy tabular-nums">
                    {assessment.organicPct.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-light-surface-container-high overflow-hidden">
                  <div
                    className="h-full bg-light-primary rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.max(0, assessment.organicPct))}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-light-on-surface-variant">
                    Kadar Abu &amp; Mineral
                  </span>
                  <span className="font-mono text-navy tabular-nums">
                    {assessment.ashPct.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-light-surface-container-high overflow-hidden">
                  <div
                    className="h-full bg-navy rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.max(0, assessment.ashPct))}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-light-on-surface-variant">
                    Kadar Air (Moisture)
                  </span>
                  <span className="font-mono text-navy tabular-nums">
                    {assessment.moisturePct.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-light-surface-container-high overflow-hidden">
                  <div
                    className="h-full bg-light-tertiary rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.max(0, assessment.moisturePct * 2))}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Recommended Pretreatment */}
            <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-light-primary">
                <Droplets className="w-4 h-4 shrink-0" />
                <h3 className="font-label text-xs font-semibold text-navy">
                  Rekomendasi Pra-Perlakuan
                </h3>
              </div>
              <p className="font-body text-sm text-light-on-surface leading-relaxed">
                {assessment.pretreatment}
              </p>
            </div>

            {/* Potential Processing Issues */}
            <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-warning">
                <Info className="w-4 h-4 shrink-0" />
                <h3 className="font-label text-xs font-semibold text-navy">
                  Potensi Kendala Proses
                </h3>
              </div>
              <p className="font-body text-sm text-light-on-surface-variant leading-relaxed">
                {assessment.issues}
              </p>
            </div>
          </article>
        </aside>
      </div>

      {/* Reference Table of Assessed Batches */}
      <section className="bg-light-surface rounded-md border border-light-outline-variant p-6 flex flex-col gap-4">
        <header>
          <h2 className="font-headline text-lg font-semibold text-navy">
            Riwayat Evaluasi Bahan Baku
          </h2>
          <p className="font-body text-xs text-light-on-surface-variant">
            Klasifikasi kualitas batch sisik ikan yang telah diuji di laboratorium (klik baris untuk melihat detail)
          </p>
        </header>
        <div className="overflow-x-auto rounded border border-light-outline-variant">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-navy">
                  Batch ID
                </th>
                <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-navy">
                  Sumber Bahan
                </th>
                <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-navy">
                  Massa
                </th>
                <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-navy">
                  Kadar Air
                </th>
                <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-navy">
                  Mineral
                </th>
                <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-navy">
                  Abu
                </th>
                <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-navy">
                  Organik
                </th>
                <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-navy">
                  Klasifikasi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant bg-light-surface">
              {rawMaterials.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => handleSelectRow(row)}
                  className="hover:bg-light-surface-container-low transition-colors cursor-pointer"
                >
                  <td className="px-4 py-3 font-mono text-[13px] text-navy tabular-nums whitespace-nowrap">
                    {row.id}
                  </td>
                  <td className="px-4 py-3 font-body text-sm text-light-on-surface">
                    {row.source}
                  </td>
                  <td className="px-4 py-3 font-mono text-[13px] tabular-nums whitespace-nowrap">
                    {row.massKg.toFixed(1)} kg
                  </td>
                  <td className="px-4 py-3 font-mono text-[13px] tabular-nums whitespace-nowrap">
                    {row.moisturePct.toFixed(1)}%
                  </td>
                  <td className="px-4 py-3 font-mono text-[13px] tabular-nums whitespace-nowrap">
                    {row.mineralPct.toFixed(1)}%
                  </td>
                  <td className="px-4 py-3 font-mono text-[13px] tabular-nums whitespace-nowrap">
                    {row.ashPct.toFixed(1)}%
                  </td>
                  <td className="px-4 py-3 font-mono text-[13px] tabular-nums whitespace-nowrap">
                    {row.organicPct.toFixed(1)}%
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded font-label text-[11px] font-semibold ${getGradeBadgeClasses(
                        row.grade
                      )}`}
                    >
                      {row.grade}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
