const STACK = 'React, Vue, TypeScript, NestJS, PostgreSQL, AWS, Claude API';

export default function Experience() {
  return (
    <section
      aria-label="Experience"
      className="mt-6 border-t border-black/10 pt-4 text-xs leading-relaxed text-black/70 sm:text-sm dark:border-white/15 dark:text-white/70"
    >
      <p>
        <span className="font-semibold text-gray-900 dark:text-gray-100">Lead Software Engineer, Reconstruct</span>
        {' · '}10+ years · Miami
      </p>
      <p>{STACK}</p>
    </section>
  );
}
