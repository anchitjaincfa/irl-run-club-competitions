"use client";

import { AppProviderClient } from "@/lib/data-store";

import type { ReactNode } from "react";

export default function AppProvider({ children }: { children: ReactNode }) {
  return <AppProviderClient>{children}</AppProviderClient>;
}
