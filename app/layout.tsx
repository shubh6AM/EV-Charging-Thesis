import type {Metadata} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'EV Operations Lab | Public EV Charging Capacity Allocation Simulator',
  description: 'Academic Operations Management simulation for allocating public EV charging station capacity between commercial fleet and walk-in retail demand. Case study: Sai Filling Station, Kheri, UP (IIM Indore).',
  openGraph: {
    title: 'EV Operations Lab | Charging Capacity Allocation Simulator',
    description: 'Academic operations simulation platform balancing commercial fleet and walk-in EV charging demand.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'EV Operations Lab | Charging Capacity Allocation Simulator',
    description: 'Academic operations research simulation for EV charging capacity allocation.',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
