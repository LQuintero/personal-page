// Every card has the same shape: an optional metric, a short claim, the project,
// one sentence, and an optional note on how the metric was measured.
const HIGHLIGHTS: ReadonlyArray<{
  metric?: string;
  claim: string;
  project: string;
  detail: string;
  note?: string;
  question: string;
}> = [
  {
    metric: '92%',
    claim: 'shorter photo-loading freeze',
    project: 'Inspection Notes, Reconstruct',
    detail: 'I built it from API to UI, then fixed how it loads photos.',
    note: '2.4 to 0.2 seconds, controlled test',
    question: 'How did Laura build Inspection Notes and fix the freeze?',
  },
  {
    claim: 'Coding agents that open draft PRs',
    project: 'claude-kit, Claude Code plugins',
    detail: 'A second agent checks each plan against the code before I approve it.',
    question: "How do Laura's coding agents plan, build and review changes?",
  },
  {
    metric: '81%',
    claim: 'shorter navigation wait',
    project: '3D navigation, Reconstruct',
    detail: 'I took a data request off the critical path.',
    note: 'Median 230 to 43 ms, controlled tests',
    question: 'How did Laura cut navigation wait in the 3D viewer by 81%?',
  },
  {
    metric: '0→1',
    claim: 'marketplace',
    project: 'Eco Pass, co-founder and CTO',
    detail: 'Credit holds prevent double spending while suppliers confirm bookings.',
    question: 'Why did Eco Pass reserve credits before spending them?',
  },
];

const styles = {
  hint: 'mb-2 text-xs text-black/65 dark:text-white/60',
  // The cards' padding adds to these gaps; -my-2 keeps the text where it was.
  list: '-my-2 grid list-none grid-cols-2 gap-x-5 gap-y-0 p-0 sm:gap-x-8 sm:gap-y-1',
  // The button's ::after covers the whole card, so the card is one click target
  // while the result stays a heading.
  card:
    'group relative -mx-2 rounded-lg px-2 py-2 transition-colors ' +
    'hover:bg-black/5 dark:hover:bg-white/5 ' +
    'has-[:focus-visible]:ring-1 has-[:focus-visible]:ring-[#41b390] ' +
    'has-[:disabled]:opacity-50',
  result: 'text-base sm:text-lg font-semibold leading-tight sm:leading-tight',
  button:
    'text-left after:absolute after:inset-0 after:rounded-lg after:content-[""] ' +
    'focus-visible:outline-none disabled:cursor-not-allowed',
  arrow:
    'ml-1 inline-block text-black/40 dark:text-white/40 transition-[color,transform] ' +
    'group-hover:translate-x-0.5 group-hover:text-[#24705a] dark:group-hover:text-[#5ecda3]',
  // The metric carries the accent; the project is a quiet label under the claim.
  metric: 'text-[#24705a] dark:text-[#5ecda3]',
  project: 'mt-1 text-[0.7rem] sm:text-xs font-medium tracking-wide leading-snug text-black/65 dark:text-white/60',
  detail: 'mt-1 text-balance text-xs sm:text-sm leading-snug text-black/70 dark:text-white/70',
  note: 'mt-1 text-[0.7rem] sm:text-xs leading-snug text-black/65 dark:text-white/60',
};

interface WorkHighlightsProps {
  disabled?: boolean;
  onAsk: (question: string) => void;
}

export default function WorkHighlights({ disabled, onAsk }: WorkHighlightsProps) {
  return (
    <section aria-label="Selected work">
      <p className={styles.hint}>Selected work. Pick one to ask my AI about it.</p>
      <ul className={styles.list}>
        {HIGHLIGHTS.map(({ metric, claim, project, detail, note, question }) => (
          <li key={project} className={styles.card}>
            <h2 className={styles.result}>
              <button
                type="button"
                className={styles.button}
                disabled={disabled}
                onClick={() => onAsk(question)}
                aria-label={`Ask about: ${metric ? `${metric} ${claim}` : claim}`}
              >
                {metric && (
                  <>
                    <span className={styles.metric}>{metric}</span>{' '}
                  </>
                )}
                {claim}
                <span aria-hidden="true" className={styles.arrow}>→</span>
              </button>
            </h2>
            <p className={styles.project}>{project}</p>
            <p className={styles.detail}>{detail}</p>
            {note && <p className={styles.note}>{note}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
