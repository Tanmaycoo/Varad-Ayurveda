export type Dosha = "vata" | "pitta" | "kapha";

export type ProductForm =
  | "churna"
  | "vati"
  | "asava"
  | "arishta"
  | "taila"
  | "ghrita"
  | "kwath"
  | "bhasma"
  | "avaleha"
  | "capsule"
  | "syrup"
  | "herb"
  | "lepa"
  | "tea"
  | "liquid"
  | "tablet"
  | "powder"
  | "oil"
  | "gel"
  | "granules"
  | "other";

export type ConcernSlug =
  | "stress-sleep"
  | "digestion"
  | "immunity"
  | "joint-care"
  | "skin-hair";

export interface Category {
  id?: string;
  slug: string;
  name: string;
  subtitle: string;
  image: string;
  sortOrder?: number;
  isActive?: boolean;
  productCount?: number;
}

export interface Concern {
  slug: ConcernSlug;
  name: string;
  description: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  packSize: string;
  unit?: string;
  mrp: number | null;
  ptr?: number | null;
}

export interface ProductImage {
  id?: string;
  url: string;
  alt: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  hindiName: string;
  brand: string;
  categoryId?: string;
  categorySlug: string;
  categoryName: string;
  form: string;
  dosageForm: string;
  doshas: Dosha[];
  concerns: ConcernSlug[];
  prescriptionRequired: boolean;
  shortDescription: string;
  description: string;
  ingredients: string;
  benefits: string[];
  dosageUsage: string;
  precautions: string;
  images: ProductImage[];
  variants: ProductVariant[];
  isBestSeller: boolean;
  isNewArrival: boolean;
  isActive: boolean;
}

export interface StoreInfo {
  name: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  whatsappNumber: string;
  phone: string;
  email: string;
  address: string;
  hours: string;
  ayushLicense: string;
  gstin: string;
  medicalDisclaimer: string;
  showMrp: boolean;
}
