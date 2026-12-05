// Dice Chess · app/layout.tsx
// Written by Siyu (front end). Root layout: wraps every page in the styled-components registry + global styles.

import React from "react";
import type { Metadata } from "next";
import StyledComponentsRegistry from "@/lib/registry";
import GlobalStyle from "@/components/GlobalStyle";

// Browser tab title and description
export const metadata: Metadata = {
    title: "dice chess",
    description: "Chess where every capture is a dice duel. CS303 final project.",
};

// Every page: styled-components registry + global styles around the page
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="en">
            <body>
                <StyledComponentsRegistry>
                    <GlobalStyle />
                    {children}
                </StyledComponentsRegistry>
            </body>
        </html>
    );
}
