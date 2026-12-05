'use client';

import React, { useState } from 'react';
import { AlertOctagon, Search, ClipboardEdit, Check, X } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useScalecarb } from '@/components/ScalecarbProvider';
import { BatchStatus } from '@/lib/scalecarb-data';

type FilterStatus = 'all' | BatchStatus;

function getStatusBadgeClasses(status: BatchStatus) {
  switch (status) {
    case 'On Target':
      return 'bg-success-container text-on-success-container';
    case 'Needs Validation':
      return 'bg-warning-container text-on-warning-container';
    case 'Potential Deviation':
      return 'bg-light-error-container text-light-on-error-container';
  }
}

export default function BatchQualityMonitoringPage() {
  const { batches, updateBatchLabScore } = useScalecarb();
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingBatchId, setEditingBatchId] = useState<string | null>(null);
  const [labScoreInput, setLabScoreInput] = useState('');

  const deviationBatch = batches.find((b) => b.status === 'Potential Deviation');

  const filteredBatches = batches.filter((batch) => {
    const matchesStatus = filter === 'all' || batch.status === filter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      batch.id.toLowerCase().includes(q) ||
      batch.source.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const handleOpenLabEntry = (batchId: string, currentLabScore: number | null) => {
    setEditingBatchId(batchId);
    setLabScoreInput(currentLabScore !== null ? String(currentLabScore) : '82.0');
  };

  const handleSaveLabScore = (batchId: string) => {
    const parsed = parseFloat(labScoreInput);
    if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 100) {
      updateBatchLabScore(batchId, Number(parsed.toFixed(1)));
      setEditingBatchId(null);
    }
  };

  return (
    <AppShell
      title="Pemantauan Kualitas Batch"
      subtitle="Pelacakan deviasi & validasi hasil uji laboratorium (data input manual & simulasi)"
      statusText="Data Simulasi & Lab Manual"
    >
      {/* AI Deviation Alert Card */}
      {deviationBatch && (
        <article className="bg-light-surface rounded-md border border-light-error p-6 shadow-sm flex flex-col md:flex-row items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <span className="inline-flex items-center justify-center w-11 h-11 rounded bg-light-error-container text-light-on-error-container shrink-0">
              <AlertOctagon className="w-6 h-6" />
            </span>
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-title text-base font-semibold text-navy">
                  Peringatan Deviasi AI: Batch {deviationBatch.id}
                </h2>
                <span className="px-2.5 py-0.5 rounded bg-light-error-container text-light-on-error-container font-label text-[11px] font-semibold">
                  Potential Deviation
                </span>
              </div>
              <p className="font-body text-sm text-light-on-surface max-w-3xl leading-relaxed">
                Kombinasi suhu tinggi (<span className="font-mono">{deviationBatch.tempC}°C</span>) dengan rasio katalis besi tinggi (<span className="font-mono">{deviationBatch.catalystFePct.toFixed(1)}%</span>) pada {deviationBatch.source} menghasilkan selisih kualitas lab (
                <span className="font-mono">
                  {deviationBatch.labScore !== null ? deviationBatch.labScore.toFixed(1) : '—'}
                </span>
                ) dibanding prediksi (<span className="font-mono">{deviationBatch.aiScore.toFixed(1)}</span>). AI mendeteksi potensi aglomerasi partikel dan residu katalis berlebih.
              </p>
              <p className="font-body text-xs text-light-on-surface-variant">
                Catatan: Pemantauan ini menggunakan data input laboratorium manual dan simulasi awal (bukan sensor industri real-time).
              </p>
            </div>
          </div>
        </article>
      )}

      {/* Filter & Batch Table */}
      <section className="bg-light-surface rounded-md border border-light-outline-variant p-6 flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-lg font-semibold text-navy">
              Daftar Pemantauan Batch Eksperimen
            </h2>
            <p className="font-body text-xs text-light-on-surface-variant">
              Bandingkan skor kualitas prediksi AI dengan hasil pengukuran laboratorium aktual
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-light-outline absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari Batch ID / sisik..."
                aria-label="Cari Batch"
                className="pl-8 pr-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-xs font-body text-navy focus:outline-none focus:border-light-primary"
              />
            </div>

            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded font-label text-[11px] font-semibold transition-colors whitespace-nowrap ${
                filter === 'all'
                  ? 'bg-navy text-on-navy'
                  : 'bg-light-surface-container text-navy hover:bg-light-surface-container-high'
              }`}
            >
              Semua ({batches.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('On Target')}
              className={`px-3 py-1.5 rounded font-label text-[11px] font-semibold transition-colors whitespace-nowrap ${
                filter === 'On Target'
                  ? 'bg-success text-on-success'
                  : 'bg-success-container text-on-success-container hover:opacity-90'
              }`}
            >
              On Target
            </button>
            <button
              type="button"
              onClick={() => setFilter('Needs Validation')}
              className={`px-3 py-1.5 rounded font-label text-[11px] font-semibold transition-colors whitespace-nowrap ${
                filter === 'Needs Validation'
                  ? 'bg-warning text-on-warning'
                  : 'bg-warning-container text-on-warning-container hover:opacity-90'
              }`}
            >
              Needs Validation
            </button>
            <button
              type="button"
              onClick={() => setFilter('Potential Deviation')}
              className={`px-3 py-1.5 rounded font-label text-[11px] font-semibold transition-colors whitespace-nowrap ${
                filter === 'Potential Deviation'
                  ? 'bg-light-error text-light-on-error'
                  : 'bg-light-error-container text-light-on-error-container hover:opacity-90'
              }`}
            >
              Potential Deviation
            </button>
          </div>
        </header>

        <div className="overflow-x-auto rounded border border-light-outline-variant">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-navy">
                  Batch ID
                </th>
                <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-navy">
                  Sumber Bahan Baku
                </th>
                <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-navy">
                  Parameter Grafitisasi
                </th>
                <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-navy">
                  Kualitas Prediksi AI
                </th>
                <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-navy">
                  Kualitas Lab Aktual
                </th>
                <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-navy">
                  Status Batch
                </th>
                <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-navy">
                  Validasi Lab
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant bg-light-surface">
              {filteredBatches.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center font-body text-sm text-light-on-surface-variant"
                  >
                    Tidak ada batch yang cocok dengan filter atau kata kunci pencarian.
                  </td>
                </tr>
              ) : (
                filteredBatches.map((batch) => {
                  const isEditing = editingBatchId === batch.id;
                  return (
                    <tr
                      key={batch.id}
                      className="hover:bg-light-surface-container-low transition-colors"
                    >
                      <td className="px-4 py-3 font-mono text-[13px] text-navy tabular-nums whitespace-nowrap">
                        {batch.id}
                      </td>
                      <td className="px-4 py-3 font-body text-sm text-light-on-surface">
                        {batch.source}
                      </td>
                      <td className="px-4 py-3 font-mono text-[13px] text-light-on-surface-variant tabular-nums whitespace-nowrap">
                        {batch.tempC}°C · {batch.timeMin} mnt · Fe {batch.catalystFePct}%
                      </td>
                      <td className="px-4 py-3 font-mono text-[13px] text-light-primary tabular-nums whitespace-nowrap">
                        {batch.aiScore.toFixed(1)} / 100
                      </td>
                      <td className="px-4 py-3 font-mono text-[13px] tabular-nums whitespace-nowrap">
                        {isEditing ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              step="0.1"
                              min={0}
                              max={100}
                              value={labScoreInput}
                              onChange={(e) => setLabScoreInput(e.target.value)}
                              className="w-20 px-2 py-1 rounded border border-light-primary font-mono text-xs bg-light-surface"
                              aria-label={`Input skor lab untuk ${batch.id}`}
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveLabScore(batch.id)}
                              aria-label="Simpan hasil lab"
                              className="p-1 rounded bg-light-primary text-light-on-primary hover:bg-light-tertiary"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingBatchId(null)}
                              aria-label="Batal"
                              className="p-1 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : batch.labScore !== null ? (
                          <span
                            className={
                              batch.status === 'Potential Deviation'
                                ? 'text-light-error'
                                : 'text-navy'
                            }
                          >
                            {batch.labScore.toFixed(1)} / 100
                          </span>
                        ) : (
                          <span className="text-light-outline">Menunggu Uji Lab</span>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2.5 py-1 rounded font-label text-[11px] font-semibold ${getStatusBadgeClasses(
                            batch.status
                          )}`}
                        >
                          {batch.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleOpenLabEntry(batch.id, batch.labScore)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant text-navy hover:bg-light-surface-container text-xs font-label font-semibold transition-colors"
                        >
                          <ClipboardEdit className="w-3.5 h-3.5" />
                          <span>{batch.labScore === null ? 'Input Lab' : 'Ubah'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
