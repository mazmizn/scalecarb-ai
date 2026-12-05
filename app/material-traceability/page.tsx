'use client';

import React, { useState } from 'react';
import { CheckCircle2, QrCode } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { TRACEABILITY_BATCHES } from '@/lib/scalecarb-data';

// Deterministic 11x11 visual QR matrix for Passport Card (zero custom SVG icons)
const QR_MATRIX_048 = [
  [1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1],
  [1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1],
  [1, 1, 1, 0, 1, 1, 0, 0, 1, 1, 1],
  [0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0],
  [1, 0, 1, 1, 2, 1, 0, 1, 1, 0, 1],
  [0, 1, 0, 0, 1, 2, 1, 0, 0, 1, 0],
  [1, 1, 0, 1, 0, 1, 2, 1, 0, 1, 1],
  [0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0],
  [1, 1, 1, 0, 2, 1, 0, 1, 2, 1, 0],
  [1, 0, 1, 0, 1, 0, 1, 0, 1, 2, 1],
  [1, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1],
];

const QR_MATRIX_045 = [
  [1, 1, 1, 0, 0, 1, 1, 0, 1, 1, 1],
  [1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1],
  [1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1],
  [0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0],
  [0, 1, 1, 0, 2, 0, 1, 1, 0, 1, 0],
  [1, 0, 0, 1, 1, 2, 0, 0, 1, 0, 1],
  [1, 1, 0, 1, 0, 1, 2, 1, 1, 0, 0],
  [0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 0],
  [1, 1, 1, 0, 0, 2, 1, 0, 2, 0, 1],
  [1, 0, 1, 0, 1, 0, 1, 1, 0, 2, 0],
  [1, 1, 1, 0, 1, 1, 0, 0, 1, 0, 1],
];

export default function DigitalMaterialTraceabilityPage() {
  const [selectedBatchId, setSelectedBatchId] = useState(TRACEABILITY_BATCHES[0].batchId);
  const [selectedStageStep, setSelectedStageStep] = useState('09');

  const activeTrace =
    TRACEABILITY_BATCHES.find((t) => t.batchId === selectedBatchId) ??
    TRACEABILITY_BATCHES[0];

  const activeStage =
    activeTrace.stages.find((s) => s.step === selectedStageStep) ??
    activeTrace.stages[activeTrace.stages.length - 1];

  const qrMatrix =
    activeTrace.batchId === 'SC-2026-045' ? QR_MATRIX_045 : QR_MATRIX_048;

  return (
    <AppShell
      title="Ketertelusuran Material Digital"
      subtitle="Siklus hidup 9 tahap & Paspor Material Digital untuk batch bio-karbon SCALECARB"
      statusText="Paspor Material QR"
    >
      {/* 9-Stage Lifecycle Stepper */}
      <section className="bg-light-surface rounded-md border border-light-outline-variant p-6 flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-lg font-semibold text-navy">
              Siklus Hidup Material SCALECARB (Batch {activeTrace.batchId})
            </h2>
            <p className="font-body text-xs text-light-on-surface-variant">
              Pelacakan ujung-ke-ujung dari pengumpulan limbah sisik ikan hingga pengujian material anoda
            </p>
          </div>
          <span className="px-2.5 py-1 rounded bg-success-container text-on-success-container font-label text-[11px] font-semibold">
            9 / 9 Tahap Selesai
          </span>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-9 gap-2">
          {activeTrace.stages.map((stage) => {
            const isSelected = stage.step === activeStage.step;
            return (
              <button
                key={stage.step}
                type="button"
                onClick={() => setSelectedStageStep(stage.step)}
                className={`text-left p-2.5 rounded flex flex-col gap-1 transition-colors border ${
                  isSelected
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-low border-light-primary/60 hover:bg-light-surface-container'
                }`}
              >
                <span
                  className={`font-mono text-[11px] ${
                    isSelected ? 'text-light-inverse-primary' : 'text-light-primary'
                  }`}
                >
                  {stage.step}
                </span>
                <span
                  className={`font-label text-[11px] font-semibold leading-snug ${
                    isSelected ? 'text-light-on-primary' : 'text-navy'
                  }`}
                >
                  {stage.title}
                </span>
                <span
                  className={`font-body text-xs ${
                    isSelected ? 'opacity-90' : 'text-light-on-surface-variant'
                  }`}
                >
                  {stage.summary}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Stage Inspection Strip */}
        <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-light-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-label text-xs font-semibold text-navy">
                Tahap {activeStage.step}: {activeStage.title}
              </p>
              <p className="font-body text-xs text-light-on-surface-variant mt-0.5">
                {activeStage.detail}
              </p>
            </div>
          </div>
          <span className="font-mono text-[11px] text-navy bg-light-surface px-2.5 py-1 rounded border border-light-outline-variant whitespace-nowrap">
            Penanggung Jawab: {activeStage.operator}
          </span>
        </div>
      </section>

      {/* Two Column: Digital Material Passport Card + Batch Metadata & Environmental Impact */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Digital Material Passport Card with QR Code (5 cols) */}
        <article className="lg:col-span-5 bg-navy text-on-navy rounded-md p-6 flex flex-col justify-between gap-4">
          <header className="flex items-start justify-between gap-2 border-b border-navy-muted pb-4">
            <div>
              <span className="font-label text-[11px] font-semibold text-light-inverse-primary tracking-wide block">
                Paspor Material Digital
              </span>
              <h2 className="font-headline text-xl font-semibold text-on-navy">
                {activeTrace.batchId}
              </h2>
              <p className="font-body text-xs text-light-inverse-on-surface opacity-85 mt-0.5">
                {activeTrace.materialTitle}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded bg-light-primary text-light-on-primary font-label text-[11px] font-semibold whitespace-nowrap">
              {activeTrace.verificationLabel}
            </span>
          </header>

          <div className="flex items-center gap-4 bg-light-surface text-navy p-4 rounded">
            {/* Deterministic Matrix QR Pattern */}
            <div
              className="w-24 h-24 p-1.5 bg-white border border-light-outline-variant rounded shrink-0 grid grid-cols-11 grid-rows-11 gap-[1px]"
              role="img"
              aria-label={`Kode QR Paspor Material Digital ${activeTrace.batchId}`}
            >
              {qrMatrix.flatMap((row, rIdx) =>
                row.map((cell, cIdx) => (
                  <div
                    key={`${rIdx}-${cIdx}`}
                    className={
                      cell === 1
                        ? 'bg-navy'
                        : cell === 2
                        ? 'bg-light-primary'
                        : 'bg-white'
                    }
                  />
                ))
              )}
            </div>

            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <QrCode className="w-3.5 h-3.5 text-light-primary shrink-0" />
                <span className="font-label text-xs font-semibold text-navy">
                  Pindai QR untuk Audit
                </span>
              </div>
              <p className="font-body text-xs text-light-on-surface-variant leading-snug">
                Secara konseptual memberikan akses cepat ke asal limbah, parameter grafitisasi, dan jejak karbon bagi mitra baterai.
              </p>
              <span className="font-mono text-[11px] text-light-primary">
                ID: {activeTrace.passportCode}
              </span>
            </div>
          </div>

          <footer className="grid grid-cols-2 gap-3 pt-3 border-t border-navy-muted text-xs">
            <div>
              <span className="text-light-inverse-primary block font-label text-[11px] font-semibold">
                Tanggal Proses
              </span>
              <span className="font-mono text-[13px]">{activeTrace.processDate}</span>
            </div>
            <div>
              <span className="text-light-inverse-primary block font-label text-[11px] font-semibold">
                Asal Bahan Baku
              </span>
              <span className="font-body text-sm">{activeTrace.origin}</span>
            </div>
          </footer>
        </article>

        {/* Right: Batch History, Process, Energy, Yield & Environmental Impact (7 cols) */}
        <section className="lg:col-span-7 bg-light-surface rounded-md border border-light-outline-variant p-6 flex flex-col justify-between gap-4">
          <header className="border-b border-light-outline-variant pb-4">
            <h2 className="font-headline text-lg font-semibold text-navy">
              Detail Ketertelusuran &amp; Dampak Lingkungan
            </h2>
            <p className="font-body text-xs text-light-on-surface-variant mt-0.5">
              Ringkasan parameter proses, energi, hasil uji kualitas, serta manfaat keberlanjutan (simulasi)
            </p>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
              <span className="font-label text-[11px] font-semibold text-light-on-surface-variant block">
                Parameter Proses Utama
              </span>
              <span className="font-mono text-[13px] text-navy tabular-nums">
                {activeTrace.mainParameters}
              </span>
            </div>
            <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
              <span className="font-label text-[11px] font-semibold text-light-on-surface-variant block">
                Penggunaan Energi &amp; Rendemen
              </span>
              <span className="font-mono text-[13px] text-navy tabular-nums">
                {activeTrace.energyAndYield}
              </span>
            </div>
            <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
              <span className="font-label text-[11px] font-semibold text-light-on-surface-variant block">
                Hasil Uji Kualitas Lab
              </span>
              <span className="font-mono text-[13px] text-light-primary tabular-nums">
                {activeTrace.labResultsSummary}
              </span>
            </div>
            <div className="p-3 rounded bg-success-container border border-light-primary">
              <span className="font-label text-[11px] font-semibold text-on-success-container block">
                Dampak Lingkungan (Simulasi)
              </span>
              <span className="font-mono text-[13px] text-on-success-container tabular-nums">
                {activeTrace.environmentalImpact}
              </span>
            </div>
          </div>

          {/* Batch Traceability History */}
          <div className="overflow-x-auto rounded border border-light-outline-variant">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-semibold text-navy">
                    Batch ID
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-semibold text-navy">
                    Tanggal
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-semibold text-navy">
                    Asal Limbah
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-semibold text-navy">
                    Energi
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-semibold text-navy">
                    Rendemen
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {TRACEABILITY_BATCHES.map((row) => {
                  const isCurrent = row.batchId === activeTrace.batchId;
                  return (
                    <tr
                      key={row.batchId}
                      onClick={() => setSelectedBatchId(row.batchId)}
                      className={`cursor-pointer transition-colors ${
                        isCurrent
                          ? 'bg-light-primary-container/40'
                          : 'hover:bg-light-surface-container-low'
                      }`}
                    >
                      <td className="px-4 py-2.5 font-mono text-[13px] text-navy font-semibold whitespace-nowrap">
                        {row.batchId}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[11px] text-light-on-surface-variant whitespace-nowrap">
                        {row.processDate}
                      </td>
                      <td className="px-4 py-2.5 font-body text-sm">
                        {row.sourceShort}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[13px] tabular-nums whitespace-nowrap">
                        {row.energyKwh}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[13px] text-light-primary tabular-nums whitespace-nowrap">
                        {row.yieldPct}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
