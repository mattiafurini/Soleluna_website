import { defineField, defineType } from "sanity";

export const productType = defineType({
  name: "product",
  title: "Vetrina Prodotti",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Nome del Prodotto",
      type: "string",
      validation: (rule) => rule.required().error("Inserisci il nome del prodotto."),
    }),
    defineField({
      name: "slug",
      title: "Identificativo (generato automaticamente)",
      type: "slug",
      options: {
        source: "name",
        maxLength: 96,
      },
      validation: (rule) => rule.required().error("Clicca 'Generate' per creare l'identificativo."),
    }),
    defineField({
      name: "category",
      title: "Linea / Categoria",
      type: "string",
      options: {
        list: [
          { title: "Skincare Viso", value: "viso" },
          { title: "Cura Corpo", value: "corpo" },
          { title: "Solari & Protezione", value: "solari" },
          { title: "Mani & Piedi", value: "mani-piedi" },
        ],
        layout: "radio",
      },
      validation: (rule) => rule.required().error("Seleziona una categoria."),
    }),
    defineField({
      name: "line",
      title: "Sottotitolo / Linea (opzionale)",
      description: "Esempio: Routine Quotidiana, Trattamento Intensivo",
      type: "string",
    }),
    defineField({
      name: "format",
      title: "Formato (es. 50 ml, 200 ml, 250 g)",
      type: "string",
      validation: (rule) => rule.required().error("Indica il formato del prodotto."),
    }),
    defineField({
      name: "description",
      title: "Descrizione",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required().error("Inserisci la descrizione del prodotto."),
    }),
    defineField({
      name: "benefit",
      title: "Beneficio Principale",
      description: "Esempio: Idratazione Profonda & Effetto Glow",
      type: "string",
      validation: (rule) => rule.required().error("Indica il beneficio principale."),
    }),
    defineField({
      name: "skinType",
      title: "Indicato per (opzionale)",
      description: "Esempio: Pelli sensibili, reattive o con couperose",
      type: "string",
    }),
    defineField({
      name: "image",
      title: "Foto del Prodotto (opzionale)",
      description: "Carica una foto verticale o quadrata del flacone/prodotto.",
      type: "image",
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: "featured",
      title: "Mostra badge 'Consigliato'",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "order",
      title: "Ordine nella vetrina",
      description: "Numeri più bassi compaiono prima (es. 1, 2, 3...).",
      type: "number",
      initialValue: 10,
    }),
    defineField({
      name: "active",
      title: "Visibile sul sito",
      description: "Disattiva per nascondere temporaneamente il prodotto senza eliminarlo.",
      type: "boolean",
      initialValue: true,
    }),
  ],
  preview: {
    select: {
      title: "name",
      subtitle: "format",
      category: "category",
      active: "active",
      media: "image",
    },
    prepare({ title, subtitle, category, active, media }) {
      const status = active === false ? " [Nascosto]" : "";
      return {
        title: `${title}${status}`,
        subtitle: [category, subtitle].filter(Boolean).join(" • "),
        media,
      };
    },
  },
});
