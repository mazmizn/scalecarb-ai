'use client';

import React, { useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { useScalecarb } from '@/components/ScalecarbProvider';
import {
  BATCH_QUALITY_PROFILES,
  MaterialPropertyMetric,
} from '@/lib/scalecarb-data';

function getToneBadgeClasses(tone: MaterialPropertyMetric['statusTone']) {
  switch (tone) {
    case 'success':
      return 'bg-success-container text-on-success-container';
    case 'warning':
      return 'bg-warning-container text-on-warning-container';
    case 'error':
      return 'bg-light-error-container text-light-on-error-container';
    case 'neutral':
      return 'bg-light-surface-container text-navy';
  }
}

function buildFallbackMetrics(
  aiScore: number,
  labScore: number | null,
  yieldPct: number
): MaterialPropertyMetric[] {
  const ratio = aiScore / 86.4;
  const labRatio = labScore !== null ? labScore / 85.8 : null;
  return [
    {
      key: 'ig_id',
      category: 'Struktur Karbon',
      title: 'Keteraturan Grafitik (IG/ID)',
      description: 'Rasio struktur grafit teratur terhadap cacat karbon',
      aiPredicted: Number((1.18 * ratio).toFixed(2)),
      labActual: labRatio !== null ? Number((1.15 * labRatio).toFixed(2)) : null,
      unit: '',
      targetLabel: '≥ 1.10',
      targetValue: 1.1,
      confidencePct: 84,
      statusLabel: aiScore >= 82 ? 'Memenuhi Target' : 'Mendekati Batas',
      statusTone: aiScore >= 82 ? 'success' : 'warning',
      aiTargetIndexPct: Math.round((1.18 * ratio / 1.1) * 100),
      labTargetIndexPct: labRatio !== null ? Math.round((1.15 * labRatio / 1.1) * 100) : null,
    },
    {
      key: 'purity',
      category: 'Komposisi Unsur',
      title: 'Kemurnian Karbon (%)',
      description: 'Fraksi karbon tetap setelah purifikasi asam',
      aiPredicted: Number(Math.min(99, 96.4 * Math.pow(ratio, 0.25)).toFixed(1)),
      labActual:
        labRatio !== null
          ? Number(Math.min(99, 95.9 * Math.pow(labRatio, 0.25)).toFixed(1))
          : null,
      unit: '%',
      targetLabel: '≥ 95.0%',
      targetValue: 95.0,
      confidencePct: 87,
      statusLabel: aiScore >= 82 ? 'Memenuhi Target' : 'Mendekati Batas',
      statusTone: aiScore >= 82 ? 'success' : 'warning',
      aiTargetIndexPct: 100,
      labTargetIndexPct: labRatio !== null ? 99 : null,
    },
    {
      key: 'ash',
      category: 'Impuritas Mineral',
      title: 'Kadar Abu Akhir (%)',
      description: 'Sisa mineral non-karbon pasca-purifikasi',
      aiPredicted: Number((1.8 / Math.max(0.7, ratio)).toFixed(1)),
      labActual: labRatio !== null ? Number((2.1 / Math.max(0.7, labRatio)).toFixed(1)) : null,
      unit: '%',
      targetLabel: '≤ 2.5%',
      targetValue: 2.5,
      isLowerBetter: true,
      confidencePct: 82,
      statusLabel: aiScore >= 80 ? 'Memenuhi Target' : 'Mendekati Batas',
      statusTone: aiScore >= 80 ? 'success' : 'warning',
      aiTargetIndexPct: Math.round(108 * ratio),
      labTargetIndexPct: labRatio !== null ? Math.round(103 * labRatio) : null,
    },
    {
      key: 'bet',
      category: 'Morfologi Pori',
      title: 'Luas Permukaan BET (m²/g)',
      description: 'Area pori BET untuk efisiensi antarmuka elektrolit',
      aiPredicted: Math.round(142 * ratio),
      labActual: labRatio !== null ? Math.round(150 * labRatio) : null,
      unit: '',
      targetLabel: '80–150',
      targetValue: 150,
      confidencePct: 78,
      statusLabel: 'Memenuhi Target',
      statusTone: 'success',
      aiTargetIndexPct: 96,
      labTargetIndexPct: labRatio !== null ? 94 : null,
    },
    {
      key: 'fe_residue',
      category: 'Sisa Logam Katalis',
      title: 'Residu Katalis Besi (%)',
      description: 'Sisa Fe setelah pencucian asam lanjutan',
      aiPredicted: Number((0.62 / Math.max(0.65, ratio)).toFixed(2)),
      labActual:
        labRatio !== null ? Number((0.7 / Math.max(0.65, labRatio)).toFixed(2)) : null,
      unit: '%',
      targetLabel: '≤ 1.00%',
      targetValue: 1.0,
      isLowerBetter: true,
      confidencePct: 84,
      statusLabel: 'Memenuhi Target',
      statusTone: 'success',
      aiTargetIndexPct: Math.round(108 * ratio),
      labTargetIndexPct: labRatio !== null ? Math.round(104 * labRatio) : null,
    },
    {
      key: 'yield',
      category: 'Efisiensi Massa',
      title: 'Rendemen Produksi (%)',
      description: 'Persentase massa bio-karbon terhadap sisik kering',
      aiPredicted: yieldPct,
      labActual: labScore !== null ? Number((yieldPct - 0.5).toFixed(1)) : null,
      unit: '%',
      targetLabel: '≥ 32.0%',
      targetValue: 32.0,
      confidencePct: 88,
      statusLabel: yieldPct >= 32 ? 'Memenuhi Target' : 'Mendekati Batas',
      statusTone: yieldPct >= 32 ? 'success' : 'warning',
      aiTargetIndexPct: Math.round((yieldPct / 32) * 100),
      labTargetIndexPct:
        labScore !== null ? Math.round(((yieldPct - 0.5) / 32) * 100) : null,
    },
  ];
}

export default function MaterialQualityPredictionPage() {
  const { batches, activeBatchId, setActiveBatchId } = useScalecarb();
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);

  const selectedBatch =
    batches.find((b) => b.id === activeBatchId) ?? batches[0];

  const metrics: MaterialPropertyMetric[] =
    BATCH_QUALITY_PROFILES[selectedBatch.id] ??
    buildFallbackMetrics(
      selectedBatch.aiScore,
      selectedBatch.labScore,
      selectedBatch.yieldPct
    );

  const chartRows = metrics.slice(0, 5);
  const scaleFactor = 3.8; // 100% -> 380px width starting at x=180 (180 + 380 = 560)

  return (
    <AppShell
      title="Prediksi Kualitas Material"
      subtitle="Perbandingan properti bio-karbon hasil simulasi AI terhadap target spesifikasi & uji lab"
      statusText="Simulasi vs Uji Lab"
    >
      {/* Legend Banner: Simulated vs Actual Lab + Active Batch Selector */}
      <div className="bg-light-surface rounded-md border border-light-outline-variant p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded bg-light-primary-container text-light-on-primary-container font-label text-[11px] font-semibold">
              Prediksi Simulasi AI
            </span>
            <span className="font-body text-xs text-light-on-surface-variant">
              Dihitung dari model parameter proses
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded bg-light-secondary-container text-navy font-label text-[11px] font-semibold">
              Hasil Uji Lab Aktual
            </span>
            <span className="font-body text-xs text-light-on-surface-variant">
              Diukur via XRD/Raman, BET, dan TGA
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="batch-select"
            className="font-label text-xs font-semibold text-navy whitespace-nowrap"
          >
            Batch Aktif:
          </label>
          <select
            id="batch-select"
            value={selectedBatch.id}
            onChange={(e) => setActiveBatchId(e.target.value)}
            className="font-mono text-[13px] px-2.5 py-1 rounded bg-light-surface-container-low border border-light-outline-variant text-navy focus:outline-none focus:border-light-primary"
          >
            {batches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.id === 'SC-2026-048' ? `${b.id} (Kandidat B)` : `${b.id} — ${b.source}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 6 Predicted Properties Cards */}
      <section
        aria-label="Properti Material Terprediksi"
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch"
      >
        {metrics.map((metric) => (
          <article
            key={metric.key}
            className="bg-light-surface rounded-md border border-light-outline-variant p-6 flex flex-col justify-between gap-3 h-full"
          >
            <header className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                  {metric.category}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded font-label text-[11px] font-semibold shrink-0 ${getToneBadgeClasses(
                    metric.statusTone
                  )}`}
                >
                  {metric.statusLabel}
                </span>
              </div>
              <h2 className="font-title text-base font-semibold text-navy">
                {metric.key === 'ig_id' ? (
                  <>
                    Keteraturan Grafitik (I<sub>G</sub>/I<sub>D</sub>)
                  </>
                ) : (
                  metric.title
                )}
              </h2>
              <p className="font-body text-xs text-light-on-surface-variant">
                {metric.description}
              </p>
            </header>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-light-outline-variant">
              <div>
                <span className="font-label text-[11px] font-semibold text-light-primary block">
                  Prediksi AI
                </span>
                <span className="font-mono text-lg font-semibold text-navy tabular-nums">
                  {metric.aiPredicted}
                  {metric.unit}
                </span>
              </div>
              <div>
                <span className="font-label text-[11px] font-semibold text-light-on-surface-variant block">
                  Uji Lab
                </span>
                <span className="font-mono text-lg font-semibold text-navy tabular-nums">
                  {metric.labActual !== null ? `${metric.labActual}${metric.unit}` : '—'}
                </span>
              </div>
              <div>
                <span className="font-label text-[11px] font-semibold text-light-on-surface-variant block">
                  Target
                </span>
                <span className="font-mono text-lg text-light-on-surface-variant tabular-nums">
                  {metric.targetLabel}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-light-on-surface-variant">
              <span>Tingkat Keyakinan Model</span>
              <span className="font-mono text-navy tabular-nums">
                {metric.confidencePct}%
              </span>
            </div>
          </article>
        ))}
      </section>

      {/* Comparison Chart: Predicted vs Target vs Lab */}
      <section className="bg-light-surface rounded-md border border-light-outline-variant p-6 flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-lg font-semibold text-navy">
              Perbandingan Visual: Prediksi AI vs Uji Lab vs Target
            </h2>
            <p className="font-body text-xs text-light-on-surface-variant">
              Indeks pencapaian relatif terhadap spesifikasi target riset awal (100% = batas target terpenuhi)
            </p>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-label font-semibold">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-light-primary inline-block" />
              Prediksi AI
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-navy inline-block" />
              Uji Lab Aktual
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-warning inline-block" />
              Garis Target (100%)
            </span>
          </div>
        </header>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox="0 0 760 220"
            className="w-full min-w-[560px] h-52"
            role="img"
            aria-label="Grafik perbandingan prediksi AI dan uji lab terhadap target"
          >
            {/* Target 100% vertical reference line */}
            <line
              x1="560"
              y1="15"
              x2="560"
              y2="195"
              stroke="#B45309"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            <text
              x="565"
              y="25"
              fill="#B45309"
              fontSize="11"
              fontWeight="600"
              fontFamily="sans-serif"
            >
              Target (100%)
            </text>

            {chartRows.map((row, idx) => {
              const yBase = 22 + idx * 32;
              const aiWidth = Math.min(440, Math.max(40, row.aiTargetIndexPct * scaleFactor));
              const labWidth =
                row.labTargetIndexPct !== null
                  ? Math.min(440, Math.max(40, row.labTargetIndexPct * scaleFactor))
                  : 0;
              const maxBarEnd = Math.max(180 + aiWidth, 180 + labWidth);
              const labelText =
                row.labTargetIndexPct !== null
                  ? `${row.aiTargetIndexPct}% / ${row.labTargetIndexPct}%`
                  : `${row.aiTargetIndexPct}% / —`;
              const isWarn = row.statusTone === 'warning' || row.statusTone === 'error';
              const shortLabel =
                row.key === 'ig_id'
                  ? 'Keteraturan Grafitik'
                  : row.key === 'purity'
                  ? 'Kemurnian Karbon'
                  : row.key === 'ash'
                  ? 'Kontrol Kadar Abu'
                  : row.key === 'bet'
                  ? 'Luas Permukaan BET'
                  : 'Kontrol Residu Fe';

              return (
                <g
                  key={row.key}
                  onMouseEnter={() => setHoveredRow(row.key)}
                  onMouseLeave={() => setHoveredRow(null)}
                  className="cursor-pointer"
                >
                  {hoveredRow === row.key && (
                    <rect
                      x="4"
                      y={yBase - 4}
                      width="750"
                      height="30"
                      rx="4"
                      fill="#F8FAF8"
                    />
                  )}
                  <text
                    x="10"
                    y={yBase + 16}
                    fill="#0F2942"
                    fontSize="12"
                    fontWeight="600"
                    fontFamily="sans-serif"
                  >
                    {shortLabel}
                  </text>
                  <rect
                    x="180"
                    y={yBase}
                    width={aiWidth}
                    height="10"
                    rx="3"
                    fill="#14532D"
                  />
                  {labWidth > 0 ? (
                    <rect
                      x="180"
                      y={yBase + 13}
                      width={labWidth}
                      height="10"
                      rx="3"
                      fill="#0F2942"
                    />
                  ) : (
                    <text
                      x="184"
                      y={yBase + 21}
                      fill="#64748B"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      Menunggu uji lab aktual
                    </text>
                  )}
                  <text
                    x={maxBarEnd + 10}
                    y={yBase + 13}
                    fill={isWarn ? '#B45309' : '#14532D'}
                    fontSize="11"
                    fontFamily="monospace"
                  >
                    {labelText}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>
    </AppShell>
  );
}
