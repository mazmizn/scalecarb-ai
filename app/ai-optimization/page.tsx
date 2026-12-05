'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  Award,
  Lightbulb,
  AlertTriangle,
  Loader2,
  BookmarkPlus,
  Check,
  AlertCircle,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useScalecarb } from '@/components/ScalecarbProvider';

interface OptimizationResult {
  candidateTitle: string;
  confidencePct: number;
  marginPct: number;
  summaryQuote: string;
  recommendedTempC: number;
  recommendedTimeMin: number;
  recommendedCatalystPct: number;
  recommendedAtmosphere: string;
  predictedQuality: number;
  predictedYieldPct: number;
  predictedEnergyKwh: number;
  predictedCostIdr: number;
  rationale: string;
}

const OBJECTIVE_OPTIONS = [
  'Tingkatkan keteraturan grafitik',
  'Kurangi residu abu & katalis',
  'Kendalikan luas permukaan spesifik',
  'Tingkatkan rendemen produksi',
  'Kurangi konsumsi energi',
  'Minimalkan biaya produksi / kg',
];

const INITIAL_RESULT: OptimizationResult = {
  candidateTitle: 'Kandidat Eksperimen B (Terbaik)',
  confidencePct: 87,
  marginPct: 4.2,
  summaryQuote:
    'AI Recommendation: Experiment B is the most promising candidate based on the selected material quality and process efficiency objectives.',
  recommendedTempC: 950,
  recommendedTimeMin: 120,
  recommendedCatalystPct: 5.0,
  recommendedAtmosphere: 'Gas N2',
  predictedQuality: 86.4,
  predictedYieldPct: 34.1,
  predictedEnergyKwh: 14.7,
  predictedCostIdr: 126500,
  rationale:
    'AI memilih kondisi eksperimen B berdasarkan data historis simulasi, hasil prediksi keteraturan grafitik, dan keseimbangan objektif efisiensi. Suhu 950°C dengan katalis Fe 5% menghindari pemborosan energi di atas 1050°C sambil menjaga residu katalis tetap rendah.',
};

const BASELINE = {
  quality: 78.4,
  yieldPct: 30.2,
  energyKwh: 17.2,
  costIdr: 148000,
};

function formatIdr(value: number) {
  return 'Rp ' + Math.round(value).toLocaleString('id-ID');
}

export default function AiOptimizationPage() {
  const { batches, addOptimizedBatch } = useScalecarb();

  const [tempC, setTempC] = useState(950);
  const [timeMin, setTimeMin] = useState(120);
  const [catalystPct, setCatalystPct] = useState(5.0);
  const [precursor, setPrecursor] = useState('Bio-Char Sisik Kakap');
  const [pretreatment, setPretreatment] = useState('Demineralisasi HCl 1.0 M');
  const [atmosphere, setAtmosphere] = useState('Gas Nitrogen (N2)');
  const [selectedObjectives, setSelectedObjectives] = useState<string[]>(OBJECTIVE_OPTIONS);

  const [result, setResult] = useState<OptimizationResult>(INITIAL_RESULT);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [highlightPanel, setHighlightPanel] = useState(false);
  const [savedBatchId, setSavedBatchId] = useState<string | null>(null);

  const toggleObjective = (obj: string) => {
    setSelectedObjectives((prev) =>
      prev.includes(obj) ? prev.filter((item) => item !== obj) : [...prev, obj]
    );
  };

  const handleRunOptimization = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSavedBatchId(null);

    try {
      const response = await fetch('/api/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tempC,
          timeMin,
          catalystPct,
          precursor,
          pretreatment,
          atmosphere,
          objectives: selectedObjectives,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMsg(data.error || 'Gagal menjalankan optimasi AI.');
        return;
      }

      setResult(data);
      setHighlightPanel(true);
      setTimeout(() => setHighlightPanel(false), 700);
    } catch {
      setErrorMsg('Koneksi ke server optimasi gagal. Periksa jaringan dan coba kembali.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAsSimulationBatch = () => {
    const nextNum = 43 + batches.length;
    const newId = `SC-2026-0${nextNum}`;
    const shortCode = `B-${nextNum}`;
    const sourceLabel = precursor.includes('Bandeng')
      ? 'Bandeng (Sidoarjo)'
      : precursor.includes('Campuran')
      ? 'Campuran Sisik Terpurifikasi'
      : 'Kakap Merah (Indramayu)';

    addOptimizedBatch({
      id: newId,
      shortCode,
      source: sourceLabel,
      originDetail: 'Simulasi Optimasi AI',
      date: 'Hari ini',
      tempC: result.recommendedTempC,
      timeMin: result.recommendedTimeMin,
      catalystFePct: result.recommendedCatalystPct,
      atmosphere: result.recommendedAtmosphere,
      aiScore: Number(result.predictedQuality.toFixed(1)),
      labScore: null,
      yieldPct: Number(result.predictedYieldPct.toFixed(1)),
      energyKwhPerKg: Number(result.predictedEnergyKwh.toFixed(1)),
      costPerKgIdr: Math.round(result.predictedCostIdr),
      status: 'Needs Validation',
      notes: result.rationale,
    });
    setSavedBatchId(newId);
  };

  const qualityDelta = result.predictedQuality - BASELINE.quality;
  const yieldDelta = result.predictedYieldPct - BASELINE.yieldPct;
  const energyDeltaPct = ((result.predictedEnergyKwh - BASELINE.energyKwh) / BASELINE.energyKwh) * 100;
  const costDelta = result.predictedCostIdr - BASELINE.costIdr;

  return (
    <AppShell
      title="Optimasi Grafitisasi AI"
      subtitle="Sistem pendukung keputusan untuk rekomendasi parameter eksperimen grafitisasi katalitik"
      statusText="Fitur Inti AI"
      statusVariant="ai"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Input Parameters & Target Objectives (5 cols) */}
        <section className="lg:col-span-5 bg-light-surface rounded-md border border-light-outline-variant p-6 flex flex-col gap-4">
          <header className="border-b border-light-outline-variant pb-4">
            <h2 className="font-headline text-lg font-semibold text-navy">
              Parameter &amp; Target Optimasi
            </h2>
            <p className="font-body text-xs text-light-on-surface-variant mt-0.5">
              Atur rentang parameter sintesis dan pilih objektif optimasi multi-tujuan.
            </p>
          </header>

          <form onSubmit={handleRunOptimization} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-navy">
                  Suhu Grafitisasi (°C)
                </span>
                <input
                  type="number"
                  min={700}
                  max={1200}
                  value={tempC}
                  onChange={(e) => setTempC(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface font-mono text-[13px] focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-navy">
                  Waktu Tahan (menit)
                </span>
                <input
                  type="number"
                  min={30}
                  max={240}
                  value={timeMin}
                  onChange={(e) => setTimeMin(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface font-mono text-[13px] focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-navy">
                  Rasio Katalis Besi (%)
                </span>
                <input
                  type="number"
                  step="0.5"
                  min={1}
                  max={15}
                  value={catalystPct}
                  onChange={(e) => setCatalystPct(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface font-mono text-[13px] focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-navy">
                  Jenis Prekursor
                </span>
                <select
                  value={precursor}
                  onChange={(e) => setPrecursor(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface font-body text-sm focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                >
                  <option value="Bio-Char Sisik Kakap">Bio-Char Sisik Kakap</option>
                  <option value="Bio-Char Sisik Bandeng">Bio-Char Sisik Bandeng</option>
                  <option value="Campuran Sisik Terpurifikasi">Campuran Sisik Terpurifikasi</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-navy">
                  Kondisi Pra-Perlakuan
                </span>
                <select
                  value={pretreatment}
                  onChange={(e) => setPretreatment(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface font-body text-sm focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                >
                  <option value="Demineralisasi HCl 1.0 M">Demineralisasi HCl 1.0 M</option>
                  <option value="Demineralisasi HCl 1.5 M">Demineralisasi HCl 1.5 M</option>
                  <option value="Pencucian Asam Sitrat">Pencucian Asam Sitrat</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-navy">
                  Jenis Atmosfer
                </span>
                <select
                  value={atmosphere}
                  onChange={(e) => setAtmosphere(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface font-body text-sm focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                >
                  <option value="Gas Nitrogen (N2)">Gas Nitrogen (N2)</option>
                  <option value="Gas Argon (Ar)">Gas Argon (Ar)</option>
                  <option value="Campuran N2 / H2 (95:5)">Campuran N2 / H2 (95:5)</option>
                </select>
              </label>
            </div>

            {/* Target Objectives */}
            <div className="flex flex-col gap-2 pt-3 border-t border-light-outline-variant">
              <span className="font-label text-xs font-semibold text-navy">
                Objektif Target Optimasi
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {OBJECTIVE_OPTIONS.map((obj) => {
                  const checked = selectedObjectives.includes(obj);
                  return (
                    <label
                      key={obj}
                      className="flex items-center gap-2 p-2 rounded bg-light-surface-container-low border border-light-outline-variant cursor-pointer hover:border-light-primary/50 transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleObjective(obj)}
                        className="rounded text-light-primary focus:ring-light-primary"
                      />
                      <span className="font-body text-xs text-light-on-surface">{obj}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded bg-light-error-container border border-light-error p-3 flex items-start gap-2 text-light-on-error-container text-xs"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded bg-light-primary text-light-on-primary hover:bg-light-tertiary disabled:opacity-60 transition-colors duration-150 font-label text-sm font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="w-[18px] h-[18px] animate-spin" />
                  <span>Menganalisis Parameter AI...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-[18px] h-[18px]" />
                  <span>Run AI Optimization</span>
                </>
              )}
            </button>
          </form>
        </section>

        {/* Right: Simulated AI Recommendation Output (7 cols) */}
        <section
          className={`lg:col-span-7 flex flex-col gap-4 transition-all duration-300 ${
            highlightPanel ? 'ring-2 ring-light-primary rounded-md' : ''
          }`}
        >
          <article className="bg-light-surface rounded-md border border-light-primary p-6 shadow-sm flex flex-col gap-4">
            <header className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-light-primary-container text-light-on-primary-container shrink-0">
                  <Award className="w-5 h-5" />
                </span>
                <div>
                  <span className="font-label text-[11px] font-semibold text-light-primary tracking-wide block">
                    Simulasi Rekomendasi AI
                  </span>
                  <h2 className="font-headline text-lg font-semibold text-navy">
                    {result.candidateTitle}
                  </h2>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-light-secondary-container text-navy font-mono text-[11px] tabular-nums">
                Keyakinan Prediksi: {result.confidencePct}% (±{result.marginPct.toFixed(1)}%)
              </span>
            </header>

            <p className="font-body text-sm text-light-on-surface bg-light-surface-container-low p-3 rounded border border-light-outline-variant">
              &ldquo;{result.summaryQuote}&rdquo;
            </p>

            {/* Recommended Parameters Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
                <span className="font-label text-[11px] font-semibold text-light-on-surface-variant block">
                  Suhu Rekomendasi
                </span>
                <span className="font-mono text-base font-semibold text-navy tabular-nums">
                  {result.recommendedTempC} °C
                </span>
              </div>
              <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
                <span className="font-label text-[11px] font-semibold text-light-on-surface-variant block">
                  Waktu Tahan
                </span>
                <span className="font-mono text-base font-semibold text-navy tabular-nums">
                  {result.recommendedTimeMin} mnt
                </span>
              </div>
              <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
                <span className="font-label text-[11px] font-semibold text-light-on-surface-variant block">
                  Katalis Besi (Fe)
                </span>
                <span className="font-mono text-base font-semibold text-navy tabular-nums">
                  {result.recommendedCatalystPct.toFixed(1)} %
                </span>
              </div>
              <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
                <span className="font-label text-[11px] font-semibold text-light-on-surface-variant block">
                  Atmosfer
                </span>
                <span className="font-mono text-base font-semibold text-navy truncate block">
                  {result.recommendedAtmosphere}
                </span>
              </div>
            </div>

            {/* Predicted Outcomes & Comparison with Baseline */}
            <div className="overflow-x-auto rounded border border-light-outline-variant">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th scope="col" className="px-4 py-2.5 font-label text-xs font-semibold text-navy">
                      Indikator Kinerja
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-2.5 font-label text-xs font-semibold text-light-on-surface-variant"
                    >
                      Eksperimen Baseline
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-2.5 font-label text-xs font-semibold text-light-primary"
                    >
                      Rekomendasi AI
                    </th>
                    <th scope="col" className="px-4 py-2.5 font-label text-xs font-semibold text-navy">
                      Selisih
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  <tr>
                    <td className="px-4 py-2.5 font-body text-sm">Prediksi Kualitas Material</td>
                    <td className="px-4 py-2.5 font-mono text-[13px] tabular-nums">
                      {BASELINE.quality.toFixed(1)} / 100
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[13px] text-light-primary font-bold tabular-nums">
                      {result.predictedQuality.toFixed(1)} / 100
                    </td>
                    <td
                      className={`px-4 py-2.5 font-mono text-[11px] tabular-nums ${
                        qualityDelta >= 0 ? 'text-success' : 'text-light-error'
                      }`}
                    >
                      {qualityDelta >= 0 ? '+' : ''}
                      {qualityDelta.toFixed(1)} pts
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-body text-sm">Estimasi Rendemen</td>
                    <td className="px-4 py-2.5 font-mono text-[13px] tabular-nums">
                      {BASELINE.yieldPct.toFixed(1)}%
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[13px] text-light-primary font-bold tabular-nums">
                      {result.predictedYieldPct.toFixed(1)}%
                    </td>
                    <td
                      className={`px-4 py-2.5 font-mono text-[11px] tabular-nums ${
                        yieldDelta >= 0 ? 'text-success' : 'text-light-error'
                      }`}
                    >
                      {yieldDelta >= 0 ? '+' : ''}
                      {yieldDelta.toFixed(1)}%
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-body text-sm">Estimasi Konsumsi Energi</td>
                    <td className="px-4 py-2.5 font-mono text-[13px] tabular-nums">
                      {BASELINE.energyKwh.toFixed(1)} kWh/kg
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[13px] text-light-primary font-bold tabular-nums">
                      {result.predictedEnergyKwh.toFixed(1)} kWh/kg
                    </td>
                    <td
                      className={`px-4 py-2.5 font-mono text-[11px] tabular-nums ${
                        energyDeltaPct <= 0 ? 'text-success' : 'text-warning'
                      }`}
                    >
                      {energyDeltaPct > 0 ? '+' : ''}
                      {energyDeltaPct.toFixed(1)}%
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-body text-sm">Estimasi Biaya Produksi / kg</td>
                    <td className="px-4 py-2.5 font-mono text-[13px] tabular-nums">
                      {formatIdr(BASELINE.costIdr)}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[13px] text-light-primary font-bold tabular-nums">
                      {formatIdr(result.predictedCostIdr)}
                    </td>
                    <td
                      className={`px-4 py-2.5 font-mono text-[11px] tabular-nums ${
                        costDelta <= 0 ? 'text-success' : 'text-warning'
                      }`}
                    >
                      {costDelta <= 0 ? '-' : '+'}
                      {formatIdr(Math.abs(costDelta))}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Why this recommendation? */}
            <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-1.5">
              <h3 className="font-label text-xs font-semibold text-navy flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-light-primary shrink-0" />
                <span>Why this recommendation? (Mengapa kandidat ini dipilih?)</span>
              </h3>
              <p className="font-body text-sm text-light-on-surface-variant text-pretty leading-relaxed">
                {result.rationale}
              </p>
            </div>

            {/* Save as Simulation Batch action */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="font-body text-xs text-light-on-surface-variant">
                Catat kandidat ini ke daftar pemantauan batch untuk validasi uji lab.
              </span>
              {savedBatchId ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-success-container text-on-success-container font-label text-xs font-semibold">
                  <Check className="w-4 h-4" />
                  Tersimpan sebagai {savedBatchId}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleSaveAsSimulationBatch}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface text-navy hover:bg-light-surface-container-low transition-colors font-label text-xs font-semibold whitespace-nowrap"
                >
                  <BookmarkPlus className="w-4 h-4" />
                  <span>Simpan ke Daftar Batch</span>
                </button>
              )}
            </div>

            {/* Mandatory Validation Warning */}
            <div className="rounded bg-warning-container border border-warning p-4 flex items-start gap-3 text-on-warning-container">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <p className="font-body text-sm font-medium leading-relaxed">
                AI recommendations are preliminary predictions and must be validated through laboratory experiments. (Rekomendasi AI adalah prediksi awal dan wajib divalidasi melalui eksperimen laboratorium.)
              </p>
            </div>
          </article>
        </section>
      </div>
    </AppShell>
  );
}
