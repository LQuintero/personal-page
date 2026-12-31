const HIGHLIGHTS = [
  {
    result: '35% less time per note',
    project: 'Inspection Notes, Reconstruct',
    detail: 'Median, Oct to Dec 2026, as I streamlined the feature I built.',
  },
  {
    result: '81% shorter wait',
    project: '3D navigation, Reconstruct',
    detail: 'Removed a blocking request. Measured in controlled tests.',
  },
  {
    result: '0→1 marketplace',
    project: 'Eco Pass, co-founder and CTO',
    detail: 'Built from scratch, with credit holds that prevent double spending.',
  },
  {
    result: 'Ticket to draft PR',
    project: 'claude-kit',
    detail: 'Agents plan, build, and review. I make the decisions.',
  },
] as const;

const styles = {
  list: 'm-0 grid list-none grid-cols-2 gap-x-5 gap-y-4 p-0 sm:gap-x-8 sm:gap-y-5',
  result: 'text-base sm:text-lg font-semibold leading-tight',
  project: 'mt-0.5 text-xs sm:text-sm leading-snug text-[#24705a] dark:text-[#5ecda3]',
  detail: 'mt-1 text-xs sm:text-sm leading-snug text-black/70 dark:text-white/70',
};

export default function WorkHighlights() {
  return (
    <section aria-label="Selected work">
      <ul className={styles.list}>
        {HIGHLIGHTS.map(({ result, project, detail }) => (
          <li key={project}>
            <h2 className={styles.result}>{result}</h2>
            <p className={styles.project}>{project}</p>
            <p className={styles.detail}>{detail}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
