import '@fontsource-variable/playfair-display';
import '@fontsource-variable/playfair-display/wght-italic.css';
import '@fontsource-variable/plus-jakarta-sans';
import './globals.css';
import './pilihan.css';
import type { ReactNode } from 'react';

export const metadata = { title: 'Senyum Perempuan', description: 'Komunitas dan event Senyum Perempuan' };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="id"><body>{children}</body></html>;
}
