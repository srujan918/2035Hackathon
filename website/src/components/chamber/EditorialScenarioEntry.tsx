"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import gsap from "gsap";
import type { EditorialEntryConfig } from "./editorialEntryData";

interface EditorialScenarioEntryProps {
  entry: EditorialEntryConfig;
  onEnter: () => void;
  onReturnToPortals: () => void;
}

/**
 * Reusable split-screen documentary editorial entry shared across all three 2035 futures.
 * Desktop (~50/50 split): left column pairs publication typography and narrative with a clear
 * primary CTA; right column anchors full-height local documentary photography.
 * Mobile (390px): stacks into a top photographic cover above prominent headline, copy, and CTA.
 */
export function EditorialScenarioEntry({
  entry,
  onEnter,
  onReturnToPortals,
}: EditorialScenarioEntryProps) {
  const copyColRef = useRef<HTMLDivElement>(null);
  const mediaColRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const copyEl = copyColRef.current;
    const mediaEl = mediaColRef.current;
    if (!copyEl || !mediaEl) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      gsap.set([copyEl, mediaEl], { opacity: 1, y: 0, scale: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        copyEl,
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.48, ease: "power2.out" }
      );
      gsap.fromTo(
        mediaEl,
        { scale: 1.025, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.65, ease: "power2.out" }
      );
    });

    return () => ctx.revert();
  }, [entry.id]);

  return (
    <section
      aria-label={entry.title}
      className="pointer-events-auto h-full w-full overflow-y-auto overflow-x-clip bg-void"
    >
      <div className="grid min-h-full grid-cols-1 lg:h-full lg:grid-cols-2">
        {/* Left column: Editorial typography, narrative, and primary entry action */}
        <div
          ref={copyColRef}
          className="order-2 flex flex-col justify-between gap-8 px-6 py-7 sm:px-12 sm:py-11 lg:order-1 lg:px-14 lg:py-12 xl:px-20 xl:py-14"
        >
          <div className="font-sans text-[13px] font-medium text-ink-secondary">
            {entry.eyebrow}
          </div>

          <div className="my-auto max-w-[34rem] space-y-5 py-2">
            <div className="space-y-2.5">
              <div
                aria-hidden="true"
                className="h-0.5 w-9"
                style={{ backgroundColor: entry.accentHex }}
              />
              <p className="font-body text-sm font-medium text-ink-secondary">
                {entry.trajectoryNote}
              </p>
            </div>

            <h1 className="text-balance font-condensed text-[44px] font-semibold leading-[0.98] tracking-[0.005em] text-ink sm:text-[56px] xl:text-[64px]">
              {entry.title}
            </h1>

            <p className="max-w-[46ch] font-body text-base leading-[1.65] text-ink-secondary sm:text-[17px]">
              {entry.narrative}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                label={entry.ctaLabel}
                variant="primary"
                size="lg"
                onClick={onEnter}
              />
              <Button
                label="Return to three futures"
                variant="ghost"
                size="lg"
                onClick={onReturnToPortals}
              />
            </div>
          </div>

          <div className="space-y-3">
            <Divider />
            <p className="font-body text-xs text-ink-muted">
              {entry.photoCredit}
            </p>
          </div>
        </div>

        {/* Right column: Full-height documentary photograph on desktop, high-impact cover on mobile */}
        <div
          ref={mediaColRef}
          className="relative order-1 h-[240px] w-full overflow-hidden border-b border-rule bg-obsidian sm:h-[320px] lg:order-2 lg:h-full lg:border-b-0 lg:border-l lg:border-rule"
        >
          <Image
            src={entry.imageSrc}
            alt={entry.imageAlt}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
            style={{
              objectPosition: entry.imageObjectPosition,
              filter: "contrast(1.04) saturate(0.84) brightness(0.92)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(90deg, rgba(11, 13, 17, 0.42) 0%, rgba(11, 13, 17, 0.05) 30%, rgba(11, 13, 17, 0.14) 100%), linear-gradient(180deg, rgba(11, 13, 17, 0.12) 0%, rgba(11, 13, 17, 0.04) 55%, rgba(11, 13, 17, 0.36) 100%)",
            }}
          />
        </div>
      </div>
    </section>
  );
}
