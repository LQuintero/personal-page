const HIGHLIGHTS = [
  {
    result: '35% less time between notes',
    project: 'Inspection Notes, Reconstruct',
    detail: 'I built the workflow end to end. The median interval fell from October to December 2026.',
  },
  {
    result: 'AI-assisted engineering',
    project: 'claude-kit',
    detail: 'I built agents that plan, implement and review changes. I approve plans and review draft PRs.',
  },
  {
    result: '81% shorter navigation wait',
    project: '3D navigation, Reconstruct',
    detail: 'I took a data request off the critical path. Median wait fell from 230 to 43 ms in controlled tests.',
  },
  {
    result: '0→1 marketplace',
    project: 'Eco Pass, co-founder and CTO',
    detail: 'I built a marketplace with credit holds that prevent double spending while suppliers confirm bookings.',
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
