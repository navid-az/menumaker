'use client'

import React, { useState } from "react";

//types
import { type MenuGlobalStyling } from "@/app/types/api/menu";

//utils
import { generateStyleVars } from "../utilities/styleVars";

//components
import { MenuProvider } from "./MenuContext";

export default function MenuWrapper({
  children,
  config,
}: {
  children: React.ReactNode;
  config: MenuGlobalStyling;
}) {
  const colors = [
    config.primary_color,
    config.secondary_color,
    config.tertiary_color,
    config.bg_color,
  ];
  const styleVars = generateStyleVars(colors, config.border_radius);

  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  return (
    <div
      ref={setContainer}
      className="relative transform-gpu w-full md:max-w-107.5 h-full md:max-h-225 min-h-0 overflow-hidden md:border md:border-(--tertiary) md:rounded-(--radius-preview) bg-(--bg)"
      style={styleVars as React.CSSProperties}
    >
      <MenuProvider container={container}>
        <div className="relative w-full h-full overflow-y-auto overscroll-contain hide-scrollbar">
          {children}
        </div>
      </MenuProvider>
    </div>
  );
}
