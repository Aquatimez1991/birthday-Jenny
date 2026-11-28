import type { Metadata } from 'next';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/eb-garamond/400.css';
import '@fontsource/eb-garamond/400-italic.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'Una carta entre páginas · Para Jenny',
  description: 'Las mejores historias aún están por escribirse. Una pequeña historia para un día especial.',
  robots: { index: false, follow: false },
  openGraph: { title: 'Una carta entre páginas', description: 'Hay palabras que merecen ser guardadas.', locale: 'es_PE', type: 'website' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body>{children}</body></html>;
}
