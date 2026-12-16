import type { SchemaTypeDefinition } from "sanity";
import { treatmentType } from "./treatmentType";
import { productType } from "./productType";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [treatmentType, productType],
};
