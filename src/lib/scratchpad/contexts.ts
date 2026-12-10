export type ScratchpadContext = {
  id: string;
  name: string;
  nameAr: string;
};

/** Synthetic workspace contexts used by the local Scratchpad adapter. */
export const SCRATCHPAD_CONTEXTS: ScratchpadContext[] = [
  { id: "ctx-operations", name: "Operations", nameAr: "العمليات" },
  {
    id: "ctx-delivery",
    name: "Product Delivery",
    nameAr: "تسليم المنتج",
  },
  { id: "ctx-team", name: "Team Spaces", nameAr: "مساحات الفريق" },
];

export function getScratchpadContext(
  id: string | null | undefined,
): ScratchpadContext | null {
  if (!id) return null;
  return SCRATCHPAD_CONTEXTS.find((row) => row.id === id) ?? null;
}

export function scratchpadContextLabel(
  id: string | null | undefined,
  locale: "en" | "ar",
): string | null {
  const context = getScratchpadContext(id);
  if (!context) return null;
  return locale === "ar" ? context.nameAr : context.name;
}
