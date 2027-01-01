"use client";

import dynamic from "next/dynamic";

const ResearchChamberScene = dynamic(
  () =>
    import("./ResearchChamberScene").then((mod) => mod.ResearchChamberScene),
  {
    ssr: false,
    loading: () => (
      <div className="h-[100svh] w-full max-w-none overflow-x-clip overflow-y-clip bg-void" />
    ),
  }
);

/**
 * Client-only viewport boundary for WebGL rendering inside Next.js App Router.
 */
export function ChamberViewport() {
  return <ResearchChamberScene />;
}
