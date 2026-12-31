import Link from 'next/link';

const STACK = 'React, Vue, TypeScript, NestJS, PostgreSQL, AWS, Claude API';

export default function Experience() {
  return (
    <section
      aria-label="Experience"
      className="mt-1 border-t border-black/10 pt-2 text-xs leading-relaxed text-black/70 sm:text-sm dark:border-white/15 dark:text-white/70"
    >
      <p>
        <span className="font-semibold text-gray-900 dark:text-gray-100">Lead Software Engineer, Reconstruct</span>
        {' · '}10+ years · Miami
      </p>
      <div className="flex flex-wrap justify-between gap-x-4">
        <p>{STACK}</p>
        <Link href="/contact" className="underline hover:text-gray-900 dark:hover:text-white">
          Get in touch
        </Link>
      </div>
    </section>
  );
}
