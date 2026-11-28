import { notFound } from 'next/navigation';
import Experience from '@/components/Experience';

export const dynamic = 'force-dynamic';

export default function Preview() {
  if (process.env.NODE_ENV !== 'development') notFound();
  return <Experience preview />;
}
