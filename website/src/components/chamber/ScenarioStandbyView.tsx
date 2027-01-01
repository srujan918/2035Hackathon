"use client";

import type { CSSProperties, RefObject } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Plug, Settle } from "@lucasmarkes/hairline/react";
import type { PortalScenarioConfig } from "./chamberTypes";

interface ScenarioStandbyViewProps {
  scenario: PortalScenarioConfig;
  containerRef?: RefObject<HTMLElement | null>;
  onReturnToPortals: () => void;
}

/**
 * Facility standby view for Adaptive Human and Dependent Human futures.
 * Shares the 3D cognitive rotunda tinted to the scenario's mineral accent,
 * previews its Memory/Reasoning/Perception dimensions, and includes a quiet
 * pointer-responsive Hairline schematic without fake HUD chrome.
 */
export function ScenarioStandbyView({
  scenario,
  containerRef,
  onReturnToPortals,
}: ScenarioStandbyViewProps) {
  const isAdaptive = scenario.id === "adaptive";
  const SchematicFigure = isAdaptive ? Settle : Plug;
  const schematicStyle = {
    "--hairline-hi": scenario.accentHex,
  } as CSSProperties;

  return (
    <section
      ref={containerRef}
      aria-label={scenario.title}
      className="pointer-events-auto flex h-full w-full items-center overflow-y-auto overflow-x-clip px-5 py-6 sm:px-8 sm:py-10"
    >
      <div className="mx-auto my-auto grid w-full max-w-4xl grid-cols-1 items-center gap-5 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">
        <div className="space-y-5 text-left">
          <div className="flex items-center gap-2.5">
            <StatusDot
              variant={isAdaptive ? "accent" : "warning"}
              label="Interactive simulation in preparation"
            />
            <span className="font-body text-[13px] font-medium text-ink-secondary">
              Interactive simulation in preparation
            </span>
          </div>

          <div
            className="h-0.5 w-10"
            style={{ backgroundColor: scenario.accentHex }}
          />

          <h1 className="text-balance font-condensed text-[34px] font-semibold leading-[1.08] tracking-[0.01em] text-ink sm:text-[42px]">
            {scenario.title}
          </h1>

          <p className="max-w-xl font-body text-base leading-relaxed text-ink sm:text-lg">
            {scenario.description}
          </p>

          <Divider variant="strong" />

          <dl className="divide-y divide-rule border-b border-rule">
            {scenario.dimensions.map((dim) => (
              <div
                key={dim.label}
                className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[110px_1fr] sm:gap-4"
              >
                <dt
                  className="font-body text-[13px] font-semibold"
                  style={{ color: scenario.accentHex }}
                >
                  {dim.label}
                </dt>
                <dd className="font-body text-[14px] leading-relaxed text-ink-secondary">
                  {dim.text}
                </dd>
              </div>
            ))}
          </dl>

          <div className="pt-2">
            <Button
              label="Return to three realities"
              variant="primary"
              size="lg"
              onClick={onReturnToPortals}
            />
          </div>
        </div>

        <figure className="mx-auto flex w-full max-w-[205px] flex-col items-center gap-2 sm:max-w-[250px] lg:max-w-[300px]">
          <div
            className="w-full"
            style={schematicStyle}
          >
            <SchematicFigure
              theme="dark"
              intensity={0.45}
              className="w-full opacity-90"
              label={
                isAdaptive
                  ? "Isometric schematic of distributed cognitive nodes settling into an adaptive network"
                  : "Isometric schematic of an external tether drawing load away from the host structure"
              }
            />
          </div>
          <figcaption className="text-center font-body text-xs leading-relaxed text-ink-muted">
            {isAdaptive
              ? "Cognitive reorganization around externalized tools"
              : "Skill attenuation under frictionless delegation"}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
