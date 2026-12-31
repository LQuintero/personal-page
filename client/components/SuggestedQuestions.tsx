'use client';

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
        <button type="button" className={styles.pill} disabled={disabled} onClick={onPasteJob}>
          Paste a job description
        </button>
      </li>
    </ul>
  );
}
