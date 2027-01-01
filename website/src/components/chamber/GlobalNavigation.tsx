"use client";

import { BreadcrumbItem, Breadcrumbs } from "@astryxdesign/core/Breadcrumbs";
import { PORTAL_SCENARIOS, type ChamberPhase, type PortalScenarioId } from "./chamberTypes";

interface GlobalNavigationProps {
  phase: ChamberPhase;
  enteredScenarioId: PortalScenarioId | null;
  isTransitionBusy: boolean;
  onReturnToChamber: () => void;
  onReturnToArchive: () => void;
  onReturnToPortals: () => void;
}

function ReturnGlyph() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      className="shrink-0"
    >
      <path
        d="M9.75 3.5L5.25 8L9.75 12.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Consistent responsive top breadcrumb navigation across Archive and Reality views.
 * Guarantees >= 44px touch targets, single-line alignment at 390px+, and non-overlapping
 * document flow inside Reality environments.
 */
export function GlobalNavigation({
  phase,
  enteredScenarioId,
  isTransitionBusy,
  onReturnToChamber,
  onReturnToArchive,
  onReturnToPortals,
}: GlobalNavigationProps) {
  const isRealityView = phase === "reality_view";
  const showArchiveCrumb =
    phase === "three_realities" ||
    phase === "closing_folder" ||
    phase === "reality_view";

  const enteredScenario =
    PORTAL_SCENARIOS.find((s) => s.id === enteredScenarioId) ?? null;

  return (
    <header
      className={
        isRealityView
          ? "relative z-30 flex min-h-14 w-full shrink-0 items-center border-b border-rule bg-void/90 px-3 py-1 backdrop-blur-sm sm:min-h-16 sm:px-8"
          : "pointer-events-none fixed inset-x-0 top-0 z-30 flex min-h-14 items-center px-3 py-1 sm:min-h-16 sm:px-8"
      }
    >
      <div className="pointer-events-auto max-w-full overflow-x-auto overflow-y-hidden">
        <Breadcrumbs label="Chamber navigation" separator="/">
          <BreadcrumbItem
            startIcon={<ReturnGlyph />}
            onClick={isTransitionBusy ? undefined : onReturnToChamber}
          >
            Chamber
          </BreadcrumbItem>

          {phase === "archive_folder" || phase === "opening_folder" ? (
            <BreadcrumbItem isCurrent>Archive</BreadcrumbItem>
          ) : null}

          {showArchiveCrumb ? (
            <BreadcrumbItem
              onClick={isTransitionBusy ? undefined : onReturnToArchive}
            >
              Archive
            </BreadcrumbItem>
          ) : null}

          {phase === "three_realities" || phase === "closing_folder" ? (
            <BreadcrumbItem isCurrent>Choose 2035</BreadcrumbItem>
          ) : null}

          {isRealityView ? (
            <BreadcrumbItem onClick={onReturnToPortals}>
              Three futures
            </BreadcrumbItem>
          ) : null}

          {isRealityView && enteredScenario ? (
            <BreadcrumbItem isCurrent className="hidden sm:inline-flex">
              {enteredScenario.title}
            </BreadcrumbItem>
          ) : null}
        </Breadcrumbs>
      </div>
    </header>
  );
}
