"use client";

import dynamic from "next/dynamic";

const ResearchChamberScene = dynamic(
  () =>
    import("./ResearchChamberScene").then((mod) => mod.ResearchChamberScene),
  {
    ssr: false,
    loading: () => <div className="h-screen w-screen bg-black" />,
  }
);

/**
 * Client-only viewport boundary for WebGL rendering inside Next.js App Router.
 */
export function ChamberViewport() {
  return <ResearchChamberScene />;
}
