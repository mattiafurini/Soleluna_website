import { defineField, defineType } from "sanity";

export const treatmentType = defineType({
  name: "treatment",
  title: "Trattamenti in Salone",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Nome del Trattamento",
      type: "string",
      validation: (rule) => rule.required().error("Inserisci il nome del trattamento."),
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
      title: "Categoria",
      type: "string",
      options: {
        list: [
          { title: "Trattamenti Viso", value: "viso" },
          { title: "Cura del Corpo", value: "corpo" },
          { title: "Massaggi & Relax", value: "massaggi" },
          { title: "Epilazione", value: "epilazione" },
          { title: "Mani & Piedi", value: "mani-piedi" },
        ],
        layout: "radio",
      },
      validation: (rule) => rule.required().error("Seleziona una categoria."),
    }),
    defineField({
      name: "duration",
      title: "Durata (es. 60 min)",
      type: "string",
      validation: (rule) => rule.required().error("Indica la durata del trattamento."),
    }),
    defineField({
      name: "description",
      title: "Descrizione",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required().error("Inserisci una breve descrizione."),
    }),
    defineField({
      name: "benefit",
      title: "Beneficio in evidenza (opzionale)",
      description: "Esempio: Purificante & Luminosità Istantanea",
      type: "string",
    }),
    defineField({
      name: "image",
      title: "Foto del Trattamento (opzionale)",
      description: "Se non carichi una foto, verrà usata un'immagine predefinita della categoria.",
      type: "image",
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: "popular",
      title: "In evidenza (Mostra tra i Top / Home)",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "order",
      title: "Ordine nel listino",
      description: "Numeri più bassi compaiono prima (es. 1, 2, 3...).",
      type: "number",
      initialValue: 10,
    }),
    defineField({
      name: "active",
      title: "Visibile sul sito",
      description: "Disattiva per nascondere temporaneamente il trattamento senza eliminarlo.",
      type: "boolean",
      initialValue: true,
    }),
  ],
  preview: {
    select: {
      title: "name",
      subtitle: "duration",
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
