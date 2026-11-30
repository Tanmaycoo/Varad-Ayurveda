import type { Category, Concern } from "@/types/store";

export const CATEGORIES: Category[] = [
  {
    slug: "churna",
    name: "Churna",
    subtitle: "Fine herbal powders",
    image: "/images/products/churna-triphala.jpg",
    sortOrder: 1,
    isActive: true,
  },
  {
    slug: "tablets",
    name: "Vati & Tablets",
    subtitle: "Classical compressed pills",
    image: "/images/products/vati-tablets.jpg",
    sortOrder: 2,
    isActive: true,
  },
  {
    slug: "oils",
    name: "Taila & Oils",
    subtitle: "Abhyanga & hair oils",
    image: "/images/products/taila-oil.jpg",
    sortOrder: 3,
    isActive: true,
  },
  {
    slug: "asava-arishta",
    name: "Asava & Arishta",
    subtitle: "Fermented herbal tonics",
    image: "/images/products/asava-syrup.jpg",
    sortOrder: 4,
    isActive: true,
  },
  {
    slug: "immunity",
    name: "Immunity & Rasayana",
    subtitle: "Daily vitality & avaleha",
    image: "/images/products/chyawanprash-jar.jpg",
    sortOrder: 5,
    isActive: true,
  },
  {
    slug: "herbs",
    name: "Herbs & Roots",
    subtitle: "Pure single-herb powders",
    image: "/images/products/churna-ashwagandha.jpg",
    sortOrder: 6,
    isActive: true,
  },
  {
    slug: "ghrita-kwath",
    name: "Ghrita & Kwath",
    subtitle: "Medicated ghee & decoctions",
    image: "/images/products/chyawanprash-jar.jpg",
    sortOrder: 7,
    isActive: true,
  },
  {
    slug: "capsules-teas",
    name: "Capsules & Teas",
    subtitle: "Modern herbal infusions",
    image: "/images/products/vati-tablets.jpg",
    sortOrder: 8,
    isActive: true,
  },
  {
    slug: "digestive",
    name: "Digestive Care",
    subtitle: "Agni & gut balance",
    image: "/images/products/churna-triphala.jpg",
    sortOrder: 9,
    isActive: true,
  },
  {
    slug: "skin-hair",
    name: "Skin & Hair",
    subtitle: "Botanical oils & lepas",
    image: "/images/products/taila-oil.jpg",
    sortOrder: 10,
    isActive: true,
  },
];

export const CONCERNS: Concern[] = [
  {
    slug: "stress-sleep",
    name: "Stress & Sleep",
    description: "Adaptogenic roots & calming botanicals",
  },
  {
    slug: "digestion",
    name: "Digestion",
    description: "Deepana, Pachana & gut comfort",
  },
  {
    slug: "immunity",
    name: "Immunity",
    description: "Rasayana tonics & seasonal defence",
  },
  {
    slug: "joint-care",
    name: "Joint Care",
    description: "Vata-balancing oils & guggulu",
  },
  {
    slug: "skin-hair",
    name: "Skin & Hair",
    description: "Nourishing tailas & botanical lepas",
  },
];
