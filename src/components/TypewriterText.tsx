import { useEffect, useState } from 'react';

interface TypewriterTextProps {
  phrases: string[];
  typingSpeedMs?: number;
  deletingSpeedMs?: number;
  pauseMs?: number;
  className?: string;
}

export function TypewriterText({
  phrases,
  typingSpeedMs = 68,
  deletingSpeedMs = 36,
  pauseMs = 1750,
  className = '',
}: TypewriterTextProps) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (reducedMotion || phrases.length === 0) return;
    const currentPhrase = phrases[phraseIndex % phrases.length];

    let delay = typingSpeedMs;
    if (!isDeleting && charCount === currentPhrase.length) {
      delay = pauseMs;
    } else if (isDeleting && charCount === 0) {
      delay = 280;
    } else if (isDeleting) {
      delay = deletingSpeedMs;
    }

    const timer = window.setTimeout(() => {
      if (!isDeleting && charCount < currentPhrase.length) {
        setCharCount((c) => c + 1);
      } else if (!isDeleting && charCount === currentPhrase.length) {
        setIsDeleting(true);
      } else if (isDeleting && charCount > 0) {
        setCharCount((c) => c - 1);
      } else {
        setIsDeleting(false);
        setPhraseIndex((idx) => (idx + 1) % phrases.length);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [charCount, deletingSpeedMs, isDeleting, pauseMs, phraseIndex, phrases, reducedMotion, typingSpeedMs]);

  if (phrases.length === 0) return null;

  const currentPhrase = phrases[phraseIndex % phrases.length];
  const visibleText = reducedMotion ? phrases[0] : currentPhrase.slice(0, charCount);

  return (
    <span className={`inline-flex min-h-[1.5em] items-center ${className}`}>
      <span>{visibleText}</span>
      {!reducedMotion && (
        <span
          aria-hidden="true"
          className="typewriter-caret ml-1 inline-block h-[1.05em] w-[2px] shrink-0 align-middle"
          style={{ backgroundColor: 'var(--accent-brass)' }}
        />
      )}
    </span>
  );
}
