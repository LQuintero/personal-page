'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaste } from '@fortawesome/free-solid-svg-icons';

const SUGGESTED_QUESTIONS = [
  'What has Laura built from 0→1?',
  'How does Laura build with AI?',
  "What's Laura's strongest technical work?",
  'What has Laura led?',
] as const;

const styles = {
  list:
    'pointer-events-auto mt-2.5 mx-auto flex w-full min-w-0 max-w-full list-none flex-wrap items-center justify-center gap-1.5 p-0',
  item: 'min-w-0 max-w-full',
  pill:
    'max-w-full rounded-full border border-black/15 dark:border-white/15 bg-transparent px-2.5 py-1 ' +
    'font-mono text-xs leading-tight text-center whitespace-normal break-words text-black/70 dark:text-white/70 ' +
    'transition-[color,border-color] duration-150 ' +
    'hover:border-black/30 hover:text-gray-900 dark:hover:border-white/35 dark:hover:text-white ' +
    'focus-visible:border-black/30 focus-visible:text-gray-900 dark:focus-visible:border-white/35 dark:focus-visible:text-white ' +
    'focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40',
  // Pasting a job description starts a different flow, so it carries the accent.
  jobPill:
    'max-w-full inline-flex items-center gap-1.5 rounded-full border border-[#24705a]/60 dark:border-[#5ecda3]/60 ' +
    'bg-[#41b390]/10 px-2.5 py-1 font-mono text-xs leading-tight text-[#24705a] dark:text-[#5ecda3] ' +
    'transition-[background-color,border-color] duration-150 ' +
    'hover:border-[#24705a] hover:bg-[#41b390]/20 dark:hover:border-[#5ecda3] ' +
    'focus-visible:border-[#24705a] focus-visible:bg-[#41b390]/20 dark:focus-visible:border-[#5ecda3] ' +
    'focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40',
};

interface SuggestedQuestionsProps {
  disabled?: boolean;
  onSelect: (question: string) => void;
  onPasteJob: () => void;
}

export default function SuggestedQuestions({ disabled, onSelect, onPasteJob }: SuggestedQuestionsProps) {
  return (
    <ul className={styles.list}>
      {SUGGESTED_QUESTIONS.map((question) => (
        <li key={question} className={styles.item}>
          <button
            type="button"
            className={styles.pill}
            disabled={disabled}
            onClick={() => onSelect(question)}
          >
            {question}
          </button>
        </li>
      ))}
      <li className={styles.item}>
        <button type="button" className={styles.jobPill} disabled={disabled} onClick={onPasteJob}>
          <FontAwesomeIcon icon={faPaste} aria-hidden="true" className="text-[0.7rem]" />
          Paste a job description
        </button>
      </li>
    </ul>
  );
}
