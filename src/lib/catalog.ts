import type { Dosha, Product } from "@/types/store";

export const FORM_LABELS: Record<string, string> = {
  liquid: "Liquid",
  tablet: "Tablet",
  capsule: "Capsule",
  powder: "Powder",
  "powder / solid": "Powder / Solid",
  "powder (processed mineral)": "Powder (Processed Mineral)",
  "semi-solid (paste)": "Semi-solid (Paste)",
  "medicated ghee": "Medicated Ghee",
  oil: "Oil",
  syrup: "Syrup",
  gel: "Gel",
  granules: "Granules",
  churna: "Churna (Powder)",
  vati: "Vati / Tablets",
  asava: "Asava",
  arishta: "Arishta (Tonic)",
  taila: "Taila (Oil)",
  ghrita: "Ghrita (Medicated Ghee)",
  kwath: "Kwath (Decoction)",
  bhasma: "Bhasma / Pishti",
  avaleha: "Avaleha (Herbal Jam)",
  herb: "Single Herb",
  lepa: "Lepa / Herbal Pack",
  tea: "Herbal Tea",
  other: "Classical Formulation",
};

export function formatFormLabel(form: string): string {
  const key = form.trim().toLowerCase();
  return FORM_LABELS[key] || form;
}

export const ALL_PRODUCT_FORMS = [
  "Liquid",
  "Tablet",
  "Powder",
  "Powder / Solid",
  "Powder (Processed Mineral)",
  "Semi-solid (Paste)",
  "Medicated Ghee",
  "Oil",
  "Syrup",
  "Capsule",
  "Gel",
  "Granules",
];

export const DOSHA_LABELS: Record<Dosha, string> = {
  vata: "Vata",
  pitta: "Pitta",
  kapha: "Kapha",
};

export function getMinMrp(product: Product): number | null {
  const mrps = product.variants
    .map((v) => v.mrp)
    .filter((m): m is number => typeof m === "number" && m > 0);
  if (mrps.length === 0) return null;
  return Math.min(...mrps);
}

export interface ProductFilterParams {
  q?: string;
  category?: string;
  concern?: string;
  brands?: string[];
  doshas?: Dosha[];
  forms?: string[];
  sort?: "featured" | "newest" | "name_asc" | "mrp_asc" | "mrp_desc";
}

export function filterAndSortProducts(
  products: Product[],
  params: ProductFilterParams
): Product[] {
  const query = (params.q || "").trim().toLowerCase();

  let list = products.filter((product) => {
    if (params.category && product.categorySlug !== params.category) {
      return false;
    }
    if (
      params.concern &&
      !product.concerns.includes(params.concern as Product["concerns"][number])
    ) {
      return false;
    }
    if (
      params.brands &&
      params.brands.length > 0 &&
      !params.brands.includes(product.brand)
    ) {
      return false;
    }
    if (
      params.doshas &&
      params.doshas.length > 0 &&
      !params.doshas.some((d) => product.doshas.includes(d))
    ) {
      return false;
    }
    if (
      params.forms &&
      params.forms.length > 0 &&
      !params.forms.some(
        (f) =>
          f.toLowerCase() === product.form.toLowerCase() ||
          f.toLowerCase() === product.dosageForm.toLowerCase()
      )
    ) {
      return false;
    }
    if (query) {
      const skus = product.variants.map((v) => v.sku).join(" ");
      const haystack = [
        product.name,
        product.hindiName,
        product.brand,
        product.categoryName,
        product.dosageForm,
        product.shortDescription,
        product.ingredients,
        skus,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  const sort = params.sort || "featured";
  if (sort === "name_asc") {
    list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  } else if (sort === "newest") {
    list = [...list].sort(
      (a, b) => Number(b.isNewArrival) - Number(a.isNewArrival)
    );
  } else if (sort === "mrp_asc") {
    list = [...list].sort(
      (a, b) => (getMinMrp(a) ?? Infinity) - (getMinMrp(b) ?? Infinity)
    );
  } else if (sort === "mrp_desc") {
    list = [...list].sort(
      (a, b) => (getMinMrp(b) ?? -1) - (getMinMrp(a) ?? -1)
    );
  } else if (!query) {
    list = [...list].sort(
      (a, b) =>
        Number(b.isBestSeller) - Number(a.isBestSeller) ||
        a.name.localeCompare(b.name)
    );
  }

  return list;
}
