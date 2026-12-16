import { createClient } from "next-sanity";
import { createImageUrlBuilder, type SanityImageSource } from "@sanity/image-url";
import { isSanityConfigured, sanityApiVersion, sanityDataset, sanityProjectId } from "../env";

export const sanityClient = isSanityConfigured()
  ? createClient({
      projectId: sanityProjectId,
      dataset: sanityDataset,
      apiVersion: sanityApiVersion,
      useCdn: false,
    })
  : null;

const imageBuilder = isSanityConfigured()
  ? createImageUrlBuilder({ projectId: sanityProjectId, dataset: sanityDataset })
  : null;

export function urlForSanityImage(source: SanityImageSource | null | undefined, width = 800): string | undefined {
  if (!source || !imageBuilder) return undefined;
  return imageBuilder.image(source).width(width).auto("format").quality(82).url();
}
