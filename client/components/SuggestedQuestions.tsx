'use client';

// The work highlights already ask about 0→1 and AI work, so these cover the rest.
const SUGGESTED_QUESTIONS = [
  "What's Laura's strongest technical work?",
  'What has Laura led?',
] as const;

const styles = {
  list:
    'pointer-events-auto mt-2.5 mx-auto flex w-full min-w-0 max-w-full list-none flex-wrap items-center justify-center gap-1.5 p-0',
  item: 'min-w-0 max-w-full',
  pill:
    'max-w-full rounded-full border border-black/15 dark:border-white/15 bg-transparent px-3 py-1 ' +
    'text-sm leading-tight text-center whitespace-normal break-words text-black/70 dark:text-white/70 ' +
    'transition-[color,border-color] duration-150 ' +
    'hover:border-black/30 hover:text-gray-900 dark:hover:border-white/35 dark:hover:text-white ' +
    'focus-visible:border-[#41b390] focus-visible:text-gray-900 dark:focus-visible:border-[#41b390] dark:focus-visible:text-white ' +
    'focus-visible:ring-1 focus-visible:ring-[#41b390] ' +
    'focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40',
};

interface SuggestedQuestionsProps {
  disabled?: boolean;
  onSelect: (question: string) => void;
}

export default function SuggestedQuestions({ disabled, onSelect }: SuggestedQuestionsProps) {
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
    </ul>
  );
}
