export type ProductCategory = "viso" | "corpo" | "solari" | "mani-piedi";

export interface ProductItem {
  id: string;
  category: ProductCategory;
  name: string;
  line?: string;
  format: string;
  description: string;
  benefit: string;
  skinType?: string;
  image: string;
  featured?: boolean;
}

export const PRODUCT_CATEGORIES: { key: "all" | ProductCategory; label: string }[] = [
  { key: "all", label: "Tutti i Prodotti" },
  { key: "viso", label: "Skincare Viso" },
  { key: "corpo", label: "Cura Corpo" },
  { key: "solari", label: "Solari & Protezione" },
  { key: "mani-piedi", label: "Mani & Piedi" },
];

export const PRODUCT_CATEGORY_LABELS: Record<ProductCategory, string> = {
  viso: "Skincare Viso",
  corpo: "Cura Corpo",
  solari: "Solari & Protezione",
  "mani-piedi": "Mani & Piedi",
};

/**
 * Catalogo vetrina prodotti domiciliari (senza prezzi esposti).
 * Per aggiungere, modificare o rimuovere un prodotto è sufficiente aggiornare questo elenco.
 */
export const PRODUCTS: ProductItem[] = [
  // VISO
  {
    id: "detergente-mousse-delicata",
    category: "viso",
    line: "Routine Quotidiana",
    name: "Mousse Detergente Delicata Riequilibrante",
    format: "150 ml",
    description:
      "Detergente soffice senza tensioattivi aggressivi per rimuovere impurità e residui di trucco rispettando il film idrolipidico.",
    benefit: "Detersione Dolce Anti-Secchezza",
    skinType: "Tutti i tipi di pelle, anche sensibili",
    image:
      "https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },
  {
    id: "siero-acido-ialuronico-glow",
    category: "viso",
    line: "Trattamento Intensivo",
    name: "Siero Concentrato Acido Ialuronico & Vitamina C",
    format: "30 ml",
    description:
      "Formula ad assorbimento rapido con acido ialuronico a multiplo peso molecolare per idratare in profondità e donare compattezza.",
    benefit: "Idratazione Profonda & Effetto Glow",
    skinType: "Pelli spente, disidratate o mature",
    image:
      "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },
  {
    id: "crema-lenitiva-barriera",
    category: "viso",
    line: "Pelli Delicate",
    name: "Crema Viso Lenitiva Riparatrice Barriera",
    format: "50 ml",
    description:
      "Emulsione vellutata con attivi calmanti vegetali pensata per attenuare rossori diffusi, sensazione di pelle che tira e sbalzi termici.",
    benefit: "Calma Rossori & Protegge",
    skinType: "Pelli reattive, delicate o con couperose",
    image:
      "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80",
  },

  // CORPO
  {
    id: "scrub-olio-sali",
    category: "corpo",
    line: "Rituale Esfoliante",
    name: "Scrub Corpo ai Sali Marini & Oli Botanici",
    format: "250 g",
    description:
      "Esfoliante bifasico per levigare la grana della pelle sotto la doccia lasciando un velo nutriente e setoso senza ungere.",
    benefit: "Pelle Levigata & Nutrita",
    skinType: "Ideale prima dell'epilazione o dei trattamenti corpo",
    image:
      "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "crema-drenante-gambe",
    category: "corpo",
    line: "Benessere & Tonicità",
    name: "Emulsione Drenante & Defaticante Gambe",
    format: "200 ml",
    description:
      "Gel-crema fresco con estratti vegetali riattivanti per contrastare pesantezza, ritenzione idrica e perdita di tono.",
    benefit: "Azione Drenante & Gambe Leggere",
    skinType: "Prolunga l'effetto dei trattamenti drenanti in cabina",
    image:
      "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },

  // SOLARI
  {
    id: "fluido-viso-spf50",
    category: "solari",
    line: "Difesa Quotidiana",
    name: "Fluido Viso Protettivo Invisibile SPF 50+",
    format: "50 ml",
    description:
      "Protezione ad ampio spettro UVA/UVB dalla texture leggera e impalpabile, ideale tutto l'anno anche come base trucco senza effetto bianco.",
    benefit: "Prevenzione Macchie & Fotoinvecchiamento",
    skinType: "Indispensabile dopo pulizia viso e peeling",
    image:
      "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },

  // MANI & PIEDI
  {
    id: "olio-cuticole-nutriente",
    category: "mani-piedi",
    line: "Cura Mani & Unghie",
    name: "Elisir Nutriente Unghie & Cuticole alle Mandorle",
    format: "15 ml",
    description:
      "Olio secco rigenerante con vitamina E per mantenere cuticole morbide, elastiche e prolungare la bellezza dello smalto semipermanente.",
    benefit: "Cuticole Morbide & Unghie Forti",
    skinType: "Uso quotidiano dopo manicure e semipermanente",
    image:
      "https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "balsamo-piedi-riparatore",
    category: "mani-piedi",
    line: "Cura Piedi Spa",
    name: "Balsamo Riparatore Talloni Screpolati",
    format: "100 ml",
    description:
      "Crema ricca a base di burri vegetali e attivi emollienti per prevenire ispessimenti e mantenere i piedi vellutati tra una pedicure e l'altra.",
    benefit: "Nutrizione Intensa & Effetto Seta",
    skinType: "Piedi secchi o con talloni screpolati",
    image:
      "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80",
  },
];
