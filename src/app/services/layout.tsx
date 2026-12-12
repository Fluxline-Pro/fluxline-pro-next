import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Consulting & Coaching Services',
  description:
    'Six offerings for founders and small teams: Resonance Core Framework™ coaching, strategy, brand design, web development, Microsoft 365 IT support, and personal training.',
  openGraph: {
    title: 'Consulting & Coaching Services | Fluxline Resonance Group',
    description:
      'Six offerings for founders and small teams: Resonance Core Framework™ coaching, strategy, brand design, web development, Microsoft 365 IT support, and personal training.',
    url: 'https://www.fluxline.pro/services',
    siteName: 'Fluxline',
    type: 'website',
  },
  alternates: {
    canonical: '/services',
  },
};

export default function ServicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
