"use client";

// Dice Chess · lib/registry.tsx
// Written by Siyu (front end). styled-components setup for server rendering (from the Next.js docs).

import React, { useState } from "react";
import { useServerInsertedHTML } from "next/navigation";
import { ServerStyleSheet, StyleSheetManager } from "styled-components";

// Collects styled-components CSS during server rendering so the page arrives already styled
// (pattern from the Next.js styled-components guide).
export default function StyledComponentsRegistry({ children }: { children: React.ReactNode }) {
    // One style sheet per request
    const [sheet] = useState(() => new ServerStyleSheet());

    // Put the collected <style> tags into the HTML

    useServerInsertedHTML(() => {
        const styles = sheet.getStyleElement();
        sheet.instance.clearTag();
        return <>{styles}</>;
    });

    // In the browser styled-components handles styles itself
    if (typeof window !== "undefined") {
        return <>{children}</>;
    }

    // On the server, collect styles into the sheet
    return <StyleSheetManager sheet={sheet.instance}>{children}</StyleSheetManager>;
}
