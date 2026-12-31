'use client';

import { useEffect, useRef } from 'react';
import { HomePageProps } from '@/client/types/HomePageProps';
import { useChatBar } from '@/client/hooks/useChatBar';
import List from './List';
import ChatBar from './ChatBar';
import WorkHighlights from './WorkHighlights';
import Experience from './Experience';
import styles from '@/client/styles/HomePage.module.css';

export default function Home({ title, subtitle, focus, list }: HomePageProps) {
  const mainRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const chat = useChatBar();

  useEffect(() => {
    const main = mainRef.current;
    const content = contentRef.current;
    if (!main || !content) return;

    const observer = new ResizeObserver(() => {
      main.toggleAttribute('data-fits', main.scrollHeight <= main.clientHeight);
    });
    observer.observe(main);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  return (
    <main ref={mainRef} className={`${styles.main} pl-[max(1.5rem,env(safe-area-inset-left,0px))] pr-[max(1.5rem,env(safe-area-inset-right,0px))]`}>
      <div ref={contentRef} className={styles.content}>
        <div className={styles.identity}>
          <h1 className="text-[clamp(1.75rem,7.5vw,3.75rem)] sm:text-6xl font-bold text-center tracking-normal sm:tracking-wide max-w-full text-balance">
            {title}
          </h1>
          <p className="font-display text-xl sm:text-2xl text-center tracking-wide mt-1.5 sm:mt-2">
            {subtitle}
          </p>
          <p className="mt-1 max-w-2xl text-balance text-sm sm:text-base text-center text-black/70 dark:text-white/70">{focus}</p>

          <div id="links" className="inline-block mt-2 sm:mt-2.5">
            <List items={list} isHorizontal={true} />
          </div>
        </div>

        <div className={styles.chatSlot}>
          <ChatBar chat={chat} />
        </div>

        <div className={styles.highlights}>
          <WorkHighlights
            disabled={!chat.canSend}
            onAsk={(question) => void chat.sendMessage(question)}
          />
          <Experience />
        </div>
      </div>
    </main>
  );
}
