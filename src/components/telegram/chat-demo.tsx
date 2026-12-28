"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import Image from "next/image";
import { useRef } from "react";
import { CheckIcon, CopyIcon, FileIcon, TrashIcon } from "@/components/ui/icons";
import { useContent } from "@/content/content-provider";
import { site } from "@/content/site";
import { ARRIVE } from "@/lib/motion";
import { usePageVisible } from "@/lib/use-page-visible";
import { usePhase } from "@/lib/use-phase";

/**
 * Script: the file is sent (1), the bot answers while it receives it (2),
 * the page count and the code arrive (3), the code is copied (4), and the
 * kiosk takes the file (5).
 */
const TIMES = [800, 1800, 3100, 4600, 6300] as const;
const LOOP_REST_MS = 3200;

/** The bot's one message, which it edits in place as the file moves along. */
function StatusMessage({ phase }: { phase: number }) {
  const { chat } = useContent().telegram;
  const counted = phase >= 3;
  const copied = phase >= 4;
  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-[0.9375rem] font-bold">{chat.statusTitle}</p>
      <div className="flex items-center gap-2 rounded-lg bg-ink/5 px-2.5 py-2 text-[0.8125rem]">
        <span className="font-semibold text-ink/50">1</span>
        <span className="min-w-0 flex-1 truncate font-semibold">{chat.file.name}</span>
        <span className="text-ink/55">{counted ? chat.pages : chat.receiving}</span>
        <TrashIcon className="text-ink/40" />
      </div>
      {counted ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={ARRIVE}
          className="flex flex-col gap-2.5"
        >
          <p className="flex items-center gap-2 text-[0.875rem]">
            {chat.codeLabel}
            <span className="text-lg font-bold tracking-[0.02em] text-navy tabular-nums">{chat.code}</span>
            <motion.span
              animate={{ scale: copied && phase === 4 ? [1, 0.9, 1] : 1 }}
              transition={{ duration: 0.3 }}
              className="ml-auto flex items-center gap-1 rounded-full bg-blue px-2.5 py-1 text-[0.75rem] font-semibold text-white"
            >
              {copied ? <CheckIcon /> : <CopyIcon />}
              {copied ? chat.copied : chat.copy}
            </motion.span>
          </p>
          <p className="text-[0.8125rem] text-ink/55">{chat.keptUntil}</p>
          <span className="flex h-8 items-center justify-center rounded-lg border border-ink/12 text-[0.8125rem] font-semibold text-ink/65">
            {chat.remove}
          </span>
        </motion.div>
      ) : null}
    </div>
  );
}

/**
 * A chat with the bot, played out: a PDF goes in, a code comes back, the
 * kiosk takes the file. Loops while on screen; under reduced motion it
 * rests on the finished exchange.
 */
export function ChatDemo() {
  const { chat } = useContent().telegram;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const pageVisible = usePageVisible();
  const phase = usePhase(TIMES, inView && pageVisible, LOOP_REST_MS);

  return (
    <div
      ref={ref}
      role="img"
      aria-label={`${site.name} ${chat.botStatus}`}
      className="mx-auto w-full max-w-[24rem] overflow-hidden rounded-3xl bg-[#0b3558] text-ink shadow-glow"
    >
      <div aria-hidden="true">
        <header className="flex items-center gap-3 border-b border-white/10 bg-white/6 px-4 py-3 text-white">
          <span className="grid size-10 place-items-center rounded-full bg-blue">
            <Image src="/images/logo-white.png" width={256} height={256} alt="" className="size-5.5" />
          </span>
          <p className="flex flex-col leading-tight">
            <span className="text-[0.9375rem] font-semibold">{site.name}</span>
            <span className="text-[0.75rem] text-white/60">{chat.botStatus}</span>
          </p>
        </header>

        <div className="flex h-[23.5rem] flex-col justify-end gap-2.5 p-3.5">
          <AnimatePresence initial={false}>
            {phase >= 1 ? (
              <motion.div
                key="file"
                layout="position"
                initial={{ opacity: 0, y: 16, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={ARRIVE}
                className="flex max-w-[78%] items-center gap-3 self-end rounded-2xl rounded-br-md bg-blue-bright p-2.5 pr-4 text-white"
              >
                <span className="grid size-10 place-items-center rounded-full bg-white/20 text-xl">
                  <FileIcon />
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="text-[0.875rem] font-semibold">{chat.file.name}</span>
                  <span className="text-[0.75rem] text-white/75">{chat.file.size}</span>
                </span>
              </motion.div>
            ) : null}
            {phase >= 2 && phase < 5 ? (
              <motion.div
                key="status"
                layout="position"
                initial={{ opacity: 0, y: 16, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={ARRIVE}
                className="w-[88%] self-start rounded-2xl rounded-bl-md bg-white p-3.5"
              >
                <StatusMessage phase={phase} />
              </motion.div>
            ) : null}
            {phase >= 5 ? (
              <motion.div
                key="sent"
                layout="position"
                initial={{ opacity: 0, y: 16, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={ARRIVE}
                className="flex max-w-[88%] items-center gap-2.5 self-start rounded-2xl rounded-bl-md bg-white p-3.5 text-[0.9375rem] font-semibold"
              >
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-blue text-[0.8125rem] text-white">
                  <CheckIcon />
                </span>
                {chat.sent}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <footer className="border-t border-white/10 bg-white/6 px-4 py-3">
          <span className="flex h-9 items-center rounded-full bg-white/10 px-4 text-[0.875rem] text-white/45">
            {chat.placeholder}
          </span>
        </footer>
      </div>
    </div>
  );
}
