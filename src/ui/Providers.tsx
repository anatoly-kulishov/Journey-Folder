"use client";

import type { ReactNode } from "react";
import { AppShell } from "@/ui/AppShell";
import { TripProvider } from "@/ui/TripContext";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <TripProvider>
      <AppShell>{children}</AppShell>
    </TripProvider>
  );
}
