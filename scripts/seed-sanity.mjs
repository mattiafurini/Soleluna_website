import { createClient } from "@sanity/client";
import { SERVICES, SERVICE_IMAGES } from "../src/data/salon.ts";
import { PRODUCTS } from "../src/data/products.ts";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim();
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET?.trim() || "production";
const token = process.env.SANITY_API_TOKEN?.trim();

if (!projectId) {
  console.error("Errore: manca NEXT_PUBLIC_SANITY_PROJECT_ID (verifica .env.local).");
  process.exit(1);
}

if (!token) {
  console.error(
    "Errore: manca SANITY_API_TOKEN.\n" +
      "Crea un token Editor su sanity.io/manage -> API -> Tokens ed esegui:\n" +
      'SANITY_API_TOKEN="il_tuo_token" node --env-file=.env.local scripts/seed-sanity.mjs'
  );
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: "2025-01-01",
  token,
  useCdn: false,
});

const uploadedImageCache = new Map();

async function uploadImageFromUrl(url, filename) {
  if (!url) return undefined;
  if (uploadedImageCache.has(url)) {
    return uploadedImageCache.get(url);
  }

  try {
    const response = await fetch(url);
    if (!response.ok) return undefined;
    const contentType = response.headers.get("content-type") || "image/jpeg";
    const buffer = Buffer.from(await response.arrayBuffer());
    const asset = await client.assets.upload("image", buffer, {
      filename,
      contentType,
    });
    const imageRef = {
      _type: "image",
      asset: {
        _type: "reference",
        _ref: asset._id,
      },
    };
    uploadedImageCache.set(url, imageRef);
    return imageRef;
  } catch (err) {
    console.warn(`Immagine non caricata per ${filename}:`, err.message);
    return undefined;
  }
}

async function seed() {
  console.log(`Importazione in Sanity (projectId=${projectId}, dataset=${dataset})...`);

  for (const [index, service] of SERVICES.entries()) {
    const docId = `treatment-${service.id}`;
    const existing = await client.getDocument(docId);
    if (existing) {
      console.log(`• Trattamento già presente: ${service.name}`);
      continue;
    }

    const image = await uploadImageFromUrl(SERVICE_IMAGES[service.id], `${service.id}.jpg`);

    await client.createIfNotExists({
      _id: docId,
      _type: "treatment",
      name: service.name,
      slug: { _type: "slug", current: service.id },
      category: service.category,
      duration: service.duration,
      description: service.description,
      ...(service.benefit ? { benefit: service.benefit } : {}),
      ...(image ? { image } : {}),
      popular: Boolean(service.popular),
      order: index + 1,
      active: true,
    });
    console.log(`✓ Trattamento importato: ${service.name}`);
  }

  for (const [index, product] of PRODUCTS.entries()) {
    const docId = `product-${product.id}`;
    const existing = await client.getDocument(docId);
    if (existing) {
      console.log(`• Prodotto già presente: ${product.name}`);
      continue;
    }

    const image = await uploadImageFromUrl(product.image, `${product.id}.jpg`);

    await client.createIfNotExists({
      _id: docId,
      _type: "product",
      name: product.name,
      slug: { _type: "slug", current: product.id },
      category: product.category,
      ...(product.line ? { line: product.line } : {}),
      format: product.format,
      description: product.description,
      benefit: product.benefit,
      ...(product.skinType ? { skinType: product.skinType } : {}),
      ...(image ? { image } : {}),
      featured: Boolean(product.featured),
      order: index + 1,
      active: true,
    });
    console.log(`✓ Prodotto importato: ${product.name}`);
  }

  console.log("Importazione completata! Ricarica /studio per vederli tutti.");
}

seed().catch((err) => {
  console.error("Errore durante l'importazione:", err);
  process.exit(1);
});
