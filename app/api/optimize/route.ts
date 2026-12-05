import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export async function POST(req: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        {
          error:
            'GEMINI_API_KEY belum dikonfigurasi pada environment server. Silakan atur API key pada panel Settings > Secrets untuk menjalankan optimasi AI.',
        },
        { status: 500 }
      );
    }

    const body = await req.json();
    const {
      tempC,
      timeMin,
      catalystPct,
      precursor,
      pretreatment,
      atmosphere,
      objectives,
    } = body as {
      tempC: number;
      timeMin: number;
      catalystPct: number;
      precursor: string;
      pretreatment: string;
      atmosphere: string;
      objectives: string[];
    };

    const prompt = `Anda adalah mesin optimasi material ilmiah SCALECARB AI untuk sintesis anoda bio-karbon grafitik berbahan limbah sisik ikan.

Parameter masukan peneliti:
- Suhu target awal: ${tempC}°C (rentang studi: 700–1200°C)
- Waktu tahan awal: ${timeMin} menit (rentang studi: 30–240 menit)
- Rasio katalis besi (Fe): ${catalystPct}% (rentang studi: 1–15%)
- Jenis prekursor: ${precursor}
- Kondisi pra-perlakuan: ${pretreatment}
- Jenis atmosfer: ${atmosphere}
- Objektif target optimasi yang dipilih: ${objectives.length > 0 ? objectives.join(', ') : 'Keseimbangan kualitas dan efisiensi energi'}

Baseline eksperimen acuan:
- Kualitas Material: 78.4 / 100
- Rendemen: 30.2%
- Konsumsi Energi: 17.2 kWh/kg
- Biaya Produksi / kg: Rp 148.000

Berikan rekomendasi parameter grafitisasi katalitik terbaik yang realistis secara ilmiah (menjaga keseimbangan antara keteraturan grafitik I_G/I_D, residu katalis Fe rendah, luas permukaan BET terkendali, rendemen, energi kWh/kg, dan biaya).
Kembalikan JSON terstruktur sesuai schema.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            candidateTitle: {
              type: Type.STRING,
              description: 'Nama kandidat eksperimen, misal: Kandidat Eksperimen C (Terbaik)',
            },
            confidencePct: {
              type: Type.NUMBER,
              description: 'Persentase keyakinan prediksi antara 72 dan 94',
            },
            marginPct: {
              type: Type.NUMBER,
              description: 'Margin ketidakpastian dalam persen, misal 3.8',
            },
            summaryQuote: {
              type: Type.STRING,
              description:
                'Ringkasan 1 kalimat dalam bahasa Inggris atau Indonesia bergaya rekomendasi DSS ilmiah.',
            },
            recommendedTempC: {
              type: Type.NUMBER,
              description: 'Suhu grafitisasi rekomendasi dalam Celsius (750-1150)',
            },
            recommendedTimeMin: {
              type: Type.NUMBER,
              description: 'Waktu tahan rekomendasi dalam menit (45-210)',
            },
            recommendedCatalystPct: {
              type: Type.NUMBER,
              description: 'Rasio katalis besi Fe rekomendasi dalam persen (2.0-10.0)',
            },
            recommendedAtmosphere: {
              type: Type.STRING,
              description: 'Atmosfer ringkas misal Gas N2, Gas Ar, atau N2 / H2',
            },
            predictedQuality: {
              type: Type.NUMBER,
              description: 'Skor kualitas material prediksi skala 100 (72-95)',
            },
            predictedYieldPct: {
              type: Type.NUMBER,
              description: 'Estimasi rendemen produksi dalam persen (26-39)',
            },
            predictedEnergyKwh: {
              type: Type.NUMBER,
              description: 'Estimasi konsumsi energi dalam kWh/kg (12.5-19.5)',
            },
            predictedCostIdr: {
              type: Type.NUMBER,
              description: 'Estimasi biaya produksi per kg dalam Rupiah (115000-165000)',
            },
            rationale: {
              type: Type.STRING,
              description:
                'Penjelasan ilmiah ringkas 2-3 kalimat dalam Bahasa Indonesia mengapa parameter ini dipilih berdasarkan keteraturan grafitik, residu katalis, dan efisiensi energi.',
            },
          },
          required: [
            'candidateTitle',
            'confidencePct',
            'marginPct',
            'summaryQuote',
            'recommendedTempC',
            'recommendedTimeMin',
            'recommendedCatalystPct',
            'recommendedAtmosphere',
            'predictedQuality',
            'predictedYieldPct',
            'predictedEnergyKwh',
            'predictedCostIdr',
            'rationale',
          ],
        },
      },
    });

    const rawText = response.text;
    if (!rawText) {
      return NextResponse.json(
        { error: 'Respons model AI kosong. Silakan coba lagi.' },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawText);
    return NextResponse.json(parsed);
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Terjadi kesalahan saat memanggil layanan optimasi AI.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
