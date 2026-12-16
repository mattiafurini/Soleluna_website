import { cacheLife, cacheTag } from "next/cache";
import { defineQuery } from "next-sanity";
import type { SanityImageSource } from "@sanity/image-url";
import {
  CATEGORY_FALLBACK_IMAGES,
  SERVICES,
  SERVICE_IMAGES,
  type ServiceItem,
} from "@/data/salon";
import { PRODUCTS, type ProductCategory, type ProductItem } from "@/data/products";
import { isSanityConfigured } from "../env";
import { sanityClient, urlForSanityImage } from "./client";

interface SanityTreatmentDoc {
  _id: string;
  slug?: string;
  category?: ServiceItem["category"];
  name?: string;
  description?: string;
  duration?: string;
  benefit?: string;
  popular?: boolean;
  image?: SanityImageSource;
}

interface SanityProductDoc {
  _id: string;
  slug?: string;
  category?: ProductCategory;
  line?: string;
  name?: string;
  format?: string;
  description?: string;
  benefit?: string;
  skinType?: string;
  featured?: boolean;
  image?: SanityImageSource;
}

const TREATMENTS_QUERY = defineQuery(`
  *[_type == "treatment" && active != false] | order(coalesce(order, 999) asc, _createdAt asc) {
    _id,
    "slug": slug.current,
    category,
    name,
    description,
    duration,
    benefit,
    popular,
    image
  }
`);

const PRODUCTS_QUERY = defineQuery(`
  *[_type == "product" && active != false] | order(coalesce(order, 999) asc, _createdAt asc) {
    _id,
    "slug": slug.current,
    category,
    line,
    name,
    format,
    description,
    benefit,
    skinType,
    featured,
    image
  }
`);

const VALID_TREATMENT_CATEGORIES = new Set<ServiceItem["category"]>([
  "viso",
  "corpo",
  "massaggi",
  "epilazione",
  "mani-piedi",
]);

const VALID_PRODUCT_CATEGORIES = new Set<ProductCategory>([
  "viso",
  "corpo",
  "solari",
  "mani-piedi",
]);

const STATIC_PRODUCT_IMAGES = Object.fromEntries(PRODUCTS.map((p) => [p.id, p.image]));

/**
 * Fetches treatments from Sanity CMS with automatic fallback to static catalog.
 */
export async function getTreatments(): Promise<ServiceItem[]> {
  "use cache";
  cacheTag("treatments");
  cacheLife("hours");

  if (!isSanityConfigured() || !sanityClient) {
    return SERVICES;
  }

  try {
    const docs = await sanityClient.fetch<SanityTreatmentDoc[]>(TREATMENTS_QUERY);
    if (!Array.isArray(docs) || docs.length === 0) {
      return SERVICES;
    }

    const mapped: ServiceItem[] = [];
    for (const doc of docs) {
      if (!doc.name || !doc.description || !doc.duration || !doc.category) continue;
      if (!VALID_TREATMENT_CATEGORIES.has(doc.category)) continue;

      const id = doc.slug || doc._id;
      const sanityImageUrl = urlForSanityImage(doc.image, 800);

      mapped.push({
        id,
        category: doc.category,
        name: doc.name,
        description: doc.description,
        duration: doc.duration,
        benefit: doc.benefit || undefined,
        popular: Boolean(doc.popular),
        image: sanityImageUrl || SERVICE_IMAGES[id] || CATEGORY_FALLBACK_IMAGES[doc.category],
      });
    }

    return mapped.length > 0 ? mapped : SERVICES;
  } catch (error) {
    console.warn("Sanity treatments fetch failed, falling back to static catalog:", error);
    return SERVICES;
  }
}

/**
 * Fetches showcase products from Sanity CMS with automatic fallback to static catalog.
 */
export async function getProducts(): Promise<ProductItem[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");

  if (!isSanityConfigured() || !sanityClient) {
    return PRODUCTS;
  }

  try {
    const docs = await sanityClient.fetch<SanityProductDoc[]>(PRODUCTS_QUERY);
    if (!Array.isArray(docs) || docs.length === 0) {
      return PRODUCTS;
    }

    const mapped: ProductItem[] = [];
    for (const doc of docs) {
      if (!doc.name || !doc.description || !doc.format || !doc.benefit || !doc.category) continue;
      if (!VALID_PRODUCT_CATEGORIES.has(doc.category)) continue;

      const id = doc.slug || doc._id;
      const sanityImageUrl = urlForSanityImage(doc.image, 800);

      mapped.push({
        id,
        category: doc.category,
        line: doc.line || undefined,
        name: doc.name,
        format: doc.format,
        description: doc.description,
        benefit: doc.benefit,
        skinType: doc.skinType || undefined,
        featured: Boolean(doc.featured),
        image:
          sanityImageUrl ||
          STATIC_PRODUCT_IMAGES[id] ||
          CATEGORY_FALLBACK_IMAGES[doc.category === "solari" ? "viso" : doc.category] ||
          CATEGORY_FALLBACK_IMAGES.viso,
      });
    }

    return mapped.length > 0 ? mapped : PRODUCTS;
  } catch (error) {
    console.warn("Sanity products fetch failed, falling back to static catalog:", error);
    return PRODUCTS;
  }
}
