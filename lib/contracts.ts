export type BirthdayStatus = {
  serverTime: string;
  unlockAt: string;
  unlocked: boolean;
  remainingSeconds: number;
};

export type LetterData = {
  recipient: string;
  title: string;
  paragraphs: string[];
  signature: string;
};

export type Chapter = 'prologue' | 'book' | 'envelope' | 'letter';
