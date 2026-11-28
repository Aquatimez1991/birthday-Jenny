import 'server-only';
import type { LetterData } from '../contracts';

// The provisional dedication comes from README section 10.1.
// Keep this module server-only: it must never enter the public client bundle.
export function getLetter(preview = false): LetterData {
  const sample = [
    'Hay personas que llegan a nuestra vida como esos libros que uno nunca quisiera terminar.',
    'Gracias por ser una de esas personas. Espero que este nuevo año te regale momentos tan hermosos como las historias que tanto disfrutas.',
    'Que nunca te falten sueños, motivos para sonreír y nuevas páginas por descubrir.',
  ];
  return {
    recipient: preview ? 'Jenny' : process.env.RECIPIENT_NAME || 'Jenny',
    title: preview ? 'Un nuevo capítulo' : process.env.LETTER_TITLE || 'Un nuevo capítulo',
    paragraphs: preview || !process.env.LETTER_CONTENT ? sample : process.env.LETTER_CONTENT.split(/\n\s*\n|\\n\\n/).filter(Boolean),
    signature: preview ? 'Con mucho cariño, para ti.' : process.env.LETTER_SIGNATURE || 'Con mucho cariño, para ti.',
  };
}
