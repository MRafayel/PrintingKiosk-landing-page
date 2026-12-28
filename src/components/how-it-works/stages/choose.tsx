"use client";

import { AnimatePresence } from "motion/react";
import { DoneMark, FileRow, ScreenButton, ScreenTitle, StatusPill } from "@/components/mock/parts";
import { UploadIcon } from "@/components/ui/icons";
import { useContent } from "@/content/content-provider";
import { plural } from "@/lib/format";
import type { Stage, StageScreenProps } from "./types";

/**
 * Script: the button is pressed and the first file starts (1), it lands
 * and the second starts (2), the kiosk checks them (3, 4), both are ready (5).
 */
const TIMES = [900, 1900, 2900, 3900, 4900] as const;

function Phone({ phase }: StageScreenProps) {
  const copy = useContent().how.stage.choose;
  const [first, second] = useContent().how.stage.files;
  return (
    <div className="flex h-full flex-col gap-[12px] px-[13px] pt-[40px]">
      <ScreenTitle className="text-[15px]">{copy.phoneTitle}</ScreenTitle>
      <ScreenButton pressed={phase === 1}>
        <UploadIcon className="mr-[6px] text-[14px]" />
        {copy.button}
      </ScreenButton>
      <ul className="flex flex-col gap-[7px]">
        <AnimatePresence>
          {phase >= 1 ? (
            <FileRow
              key={first.name}
              name={first.name}
              progress={phase >= 2 ? 1 : 0.85}
              trailing={phase >= 2 ? <DoneMark size={17} /> : undefined}
            />
          ) : null}
          {phase >= 2 ? (
            <FileRow
              key={second.name}
              name={second.name}
              progress={phase >= 3 ? 1 : 0.85}
              trailing={phase >= 3 ? <DoneMark size={17} /> : undefined}
            />
          ) : null}
        </AnimatePresence>
      </ul>
    </div>
  );
}

/** The pill a file wears on the kiosk as it goes from sent to checked. */
function Status({ step }: { step: number }) {
  const copy = useContent().how.stage.choose;
  if (step >= 2) return <StatusPill tone="solid">{copy.ready}</StatusPill>;
  return <StatusPill>{step === 1 ? copy.checking : copy.sending}</StatusPill>;
}

function Kiosk({ phase }: StageScreenProps) {
  const { choose: copy, files, pages } = useContent().how.stage;
  const [first, second] = files;
  return (
    <div className="flex h-full flex-col gap-[12px] px-[14px] pt-[26px] pb-[14px]">
      <ScreenTitle className="text-center text-[19px]">{copy.kioskTitle}</ScreenTitle>
      <ul className="flex flex-col gap-[8px]">
        <AnimatePresence>
          {phase >= 2 ? (
            <FileRow
              key={first.name}
              name={first.name}
              detail={plural(first.pages, pages)}
              trailing={<Status step={phase - 2} />}
            />
          ) : null}
          {phase >= 3 ? (
            <FileRow
              key={second.name}
              name={second.name}
              detail={plural(second.pages, pages)}
              trailing={<Status step={phase - 3} />}
            />
          ) : null}
        </AnimatePresence>
        {/* Empty slots until the files land. */}
        {Array.from({ length: Math.max(0, Math.min(2, 4 - phase)) }, (_, slot) => (
          <li key={slot} className="h-[42px] rounded-[12px] border border-dashed border-ink/20" />
        ))}
      </ul>
      <div className="mt-auto">
        <ScreenButton ready={phase >= 5}>{copy.next}</ScreenButton>
      </div>
    </div>
  );
}

export const chooseStage: Stage = { times: TIMES, focus: "phone", Phone, Kiosk };
