import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { isSanityConfigured } from "@/sanity/env";
import { StudioClient } from "./StudioClient";

export const metadata: Metadata = {
  title: "Soleluna Studio",
  referrer: "same-origin",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

async function StudioDynamicShell() {
  await connection();
  return <StudioClient configured={isSanityConfigured()} />;
}

export default function StudioPage() {
  return (
    <Suspense fallback={null}>
      <StudioDynamicShell />
    </Suspense>
  );
}
