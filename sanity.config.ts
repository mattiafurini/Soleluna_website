import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { sanityDataset, sanityProjectId } from "./src/sanity/env";
import { schema } from "./src/sanity/schemaTypes";

export default defineConfig({
  name: "soleluna-studio",
  title: "Soleluna Studio — Gestione Catalogo",
  projectId: sanityProjectId || "unconfigured",
  dataset: sanityDataset,
  basePath: "/studio",
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Catalogo Centro Estetico Soleluna")
          .items([
            S.documentTypeListItem("treatment").title("Trattamenti in Salone"),
            S.documentTypeListItem("product").title("Vetrina Prodotti"),
          ]),
    }),
  ],
  schema,
});
