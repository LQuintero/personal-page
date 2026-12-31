const HIGHLIGHTS = [
  {
    result: '35% less time between inspection notes',
    project: 'Inspection Notes, Reconstruct',
    detail: "I built inspectors' note capture in a 3D site viewer, from API to UI. Median, October to December 2026.",
    question: 'How did Laura cut the time between inspection notes by 35%?',
  },
  {
    result: 'Coding agents that open draft PRs',
    project: 'claude-kit, Claude Code plugins',
    detail: 'A second agent checks each plan against the code before I approve it.',
    question: "How do Laura's coding agents plan, build and review changes?",
  },
  {
    result: '81% shorter navigation wait',
    project: '3D navigation, Reconstruct',
    detail: 'I took a data request off the critical path. Median wait fell from 230 to 43 ms in controlled tests.',
    question: 'How did Laura cut navigation wait in the 3D viewer by 81%?',
  },
  {
    result: '0→1 marketplace',
    project: 'Eco Pass, co-founder and CTO',
    detail: 'I built a marketplace with credit holds that prevent double spending while suppliers confirm bookings.',
    question: 'Why did Eco Pass reserve credits before spending them?',
  },
] as const;

const styles = {
  // The cards' padding adds to these gaps; -my-2 keeps the text where it was.
  list: '-my-2 grid list-none grid-cols-2 gap-x-5 gap-y-0 p-0 sm:gap-x-8 sm:gap-y-1',
  // The button's ::after covers the whole card, so the card is one click target
  // while the result stays a heading.
  card:
    'group relative -mx-2 rounded-lg px-2 py-2 transition-colors ' +
    'hover:bg-black/5 dark:hover:bg-white/5 ' +
    'has-[:focus-visible]:ring-1 has-[:focus-visible]:ring-[#41b390] ' +
    'has-[:disabled]:opacity-50',
  result: 'text-base sm:text-lg font-semibold leading-tight',
  button:
    'text-left after:absolute after:inset-0 after:rounded-lg after:content-[""] ' +
    'focus-visible:outline-none disabled:cursor-not-allowed',
  arrow:
    'ml-1 inline-block text-black/40 dark:text-white/40 transition-[color,transform] ' +
    'group-hover:translate-x-0.5 group-hover:text-[#24705a] dark:group-hover:text-[#5ecda3]',
  project: 'mt-0.5 text-xs sm:text-sm leading-snug text-[#24705a] dark:text-[#5ecda3]',
  detail: 'mt-1 text-xs sm:text-sm leading-snug text-black/70 dark:text-white/70',
};

interface WorkHighlightsProps {
  disabled?: boolean;
  onAsk: (question: string) => void;
}

export default function WorkHighlights({ disabled, onAsk }: WorkHighlightsProps) {
  return (
    <section aria-label="Selected work">
      <ul className={styles.list}>
        {HIGHLIGHTS.map(({ result, project, detail, question }) => (
          <li key={project} className={styles.card}>
            <h2 className={styles.result}>
              <button
                type="button"
                className={styles.button}
                disabled={disabled}
                onClick={() => onAsk(question)}
                aria-label={`Ask about: ${result}`}
              >
                {result}
                <span aria-hidden="true" className={styles.arrow}>→</span>
              </button>
            </h2>
            <p className={styles.project}>{project}</p>
            <p className={styles.detail}>{detail}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
