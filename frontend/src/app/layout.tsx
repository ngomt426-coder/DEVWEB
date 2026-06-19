import type { Metadata } from 'next';
import './globals.css';
import Navbar from '../components/Navbar';

export const metadata: Metadata = {
  title: 'Tripla - Travel Planning Redefined',
  description: 'Inspiration is the start, planning is simple. Discover travel reels, save gems, and build beautiful drag-and-drop itineraries with interactive maps.',
  keywords: ['travel', 'itinerary', 'trip planner', 'reels', 'danang', 'mapping'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* Load Google Fonts for premium typography */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Outfit:wght@500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-background text-[#0F172A] antialiased custom-scrollbar">
        <Navbar />
        <main className="min-h-screen pt-16">

          {children}
        </main>
      </body>
    </html>
  );
}
