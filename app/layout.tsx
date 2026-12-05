import type { Metadata } from 'next';
import { Space_Grotesk, Plus_Jakarta_Sans, Space_Mono } from 'next/font/google';
import './globals.css';
import { ScalecarbProvider } from '@/components/ScalecarbProvider';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-space-grotesk',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
});

const spaceMono = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-space-mono',
});

export const metadata: Metadata = {
  title: 'SCALECARB AI — Bio-Carbon Intelligence',
  description:
    'Platform riset dan optimasi proses anoda bio-karbon berbasis limbah sisik ikan dengan kecerdasan buatan, prediksi kualitas material, pemantauan batch, dan ketertelusuran digital.',
  openGraph: {
    title: 'SCALECARB AI — Bio-Carbon Intelligence',
    description:
      'Platform riset dan optimasi proses anoda bio-karbon berbasis limbah sisik ikan dengan kecerdasan buatan, prediksi kualitas material, pemantauan batch, dan ketertelusuran digital.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SCALECARB AI — Bio-Carbon Intelligence',
    description:
      'Platform riset dan optimasi proses anoda bio-karbon berbasis limbah sisik ikan dengan kecerdasan buatan.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${spaceGrotesk.variable} ${plusJakarta.variable} ${spaceMono.variable}`}
    >
      <body className="bg-light-background text-light-on-background font-body antialiased" suppressHydrationWarning>
        <ScalecarbProvider>{children}</ScalecarbProvider>
      </body>
    </html>
  );
}
