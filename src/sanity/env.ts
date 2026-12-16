export const sanityApiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01";
export const sanityDataset = process.env.NEXT_PUBLIC_SANITY_DATASET?.trim() || "production";
export const sanityProjectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim() || "";

export function isSanityConfigured(): boolean {
  return Boolean(sanityProjectId && /^[a-z0-9-]+$/.test(sanityProjectId));
}
