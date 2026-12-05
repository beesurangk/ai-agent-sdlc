export type Category = {
  name: string;
  emoji: string;
};

export const categories: Category[] = [
  { name: "Fruits & Vegetables", emoji: "🍋" },
  { name: "Breads & Sweets", emoji: "🥖" },
  { name: "Frozen Seafoods", emoji: "🦀" },
  { name: "Raw Meats", emoji: "🥩" },
  { name: "Wines & Alcohol Drinks", emoji: "🍷" },
  { name: "Coffees and Teas", emoji: "☕" },
  { name: "Milks and Dairies", emoji: "🥛" },
  { name: "Pet Foods", emoji: "🐾" },
];

export const shopByCategory: string[] = [
  "Fruits & Vegetables",
  "Breads & Sweets",
  "Frozen Seafoods",
  "Raw Meats",
  "Wines & Alcohol Drinks",
  "Coffees and Teas",
  "Milks and Dairies",
  "Pet Foods",
  "Biscuits & Snacks",
  "Grocery & Staples",
];

export const mainNav = [
  { label: "Deals Today", hasMenu: false },
  { label: "Special Prices", hasMenu: false },
  { label: "Fresh", hasMenu: true },
  { label: "Frozen", hasMenu: true },
  { label: "Drinks", hasMenu: true },
  { label: "Shop", hasMenu: true },
  { label: "Blog", hasMenu: true },
  { label: "Pages", hasMenu: true },
  { label: "More", hasMenu: true },
];

export type Brand = {
  title: string;
  label: string;
  emoji: string;
  /** Card background as a hex value. Applied as an inline style, because a
   * colour that comes out of the database cannot be a Tailwind class — the
   * scanner only sees literals in source. */
  tone: string;
};

export const featuredBrands: Brand[] = [
  {
    label: "SNACKSHUB",
    title: "New Snacks Release",
    emoji: "🍿",
    tone: "#6a4b9a",
  },
  {
    label: "TEA JOY",
    title: "Happy Tea 100% Organic. From $29.0",
    emoji: "🍵",
    tone: "#5f9e8f",
  },
  {
    label: "SODA BRAND",
    title: "Sodic Can Box 24 Pieces – 30% OFF",
    emoji: "🥤",
    tone: "#8fa3b0",
  },
  {
    label: "FARMART",
    title: "Fresh Meat Sausage. BUY 2 GET 1!",
    emoji: "🌭",
    tone: "#8bab72",
  },
];

export type Product = {
  id: string;
  brand: string;
  name: string;
  emoji: string;
  rating: number;
  reviews: number;
  price: number;
  oldPrice?: number;
  discount?: number;
  sold: number;
  stock: number;
  unit?: string;
};

export const topSavers: Product[] = [
  {
    id: "ts-1",
    brand: "Brand Name",
    name: "Soy Milk Original Unsweetened 300ml x 2x Pieces",
    emoji: "🥛",
    rating: 5,
    reviews: 124,
    price: 16.0,
    oldPrice: 24.0,
    discount: 33,
    sold: 36,
    stock: 50,
    unit: "1 Box",
  },
  {
    id: "ts-2",
    brand: "Meat Brand",
    name: "British Beef Steak 100% Halal Cut Fresh",
    emoji: "🥩",
    rating: 4,
    reviews: 88,
    price: 25.0,
    oldPrice: 32.0,
    discount: 25,
    sold: 20,
    stock: 40,
    unit: "500 g",
  },
  {
    id: "ts-3",
    brand: "Farmart",
    name: "Farmart Farmhouse Soft Wheat Toast Bread",
    emoji: "🍞",
    rating: 5,
    reviews: 56,
    price: 14.7,
    oldPrice: 18.0,
    discount: 18,
    sold: 15,
    stock: 30,
    unit: "600 g",
  },
  {
    id: "ts-4",
    brand: "Brand Name",
    name: "Sunkist Fresh Orange Juice 300ml x 24 Pieces",
    emoji: "🍊",
    rating: 4,
    reviews: 203,
    price: 12.0,
    oldPrice: 15.0,
    discount: 20,
    sold: 32,
    stock: 60,
    unit: "1 Box",
  },
];

export const bestSellerTabs = [
  "All",
  "Fruits & Vegetables",
  "Frozen Seafoods",
  "Raw Meats",
  "Coffee & Teas",
  "Pet Foods",
  "Milks & Dairies",
];

export const bestSellers: Product[] = [
  {
    id: "bs-1",
    brand: "Brand Name",
    name: "Tasty Wheat Biscuits Pack 200g Original",
    emoji: "🫒",
    rating: 5,
    reviews: 64,
    price: 18.25,
    sold: 12,
    stock: 40,
    unit: "1 Pack",
  },
  {
    id: "bs-2",
    brand: "Farmart",
    name: "British Beef Slices Upgrade 100% Halal",
    emoji: "🥓",
    rating: 4,
    reviews: 41,
    price: 45.99,
    oldPrice: 52.0,
    discount: 15,
    sold: 22,
    stock: 50,
  },
  {
    id: "bs-3",
    brand: "MartPury",
    name: "US Delicer Mixed Yellow Lemon Fresh Fruit",
    emoji: "🍋",
    rating: 5,
    reviews: 97,
    price: 8.0,
    oldPrice: 11.0,
    discount: 27,
    sold: 48,
    stock: 80,
  },
  {
    id: "bs-4",
    brand: "Farmart",
    name: "Squared Pack of 6 Barista Instant Coffee",
    emoji: "☕",
    rating: 5,
    reviews: 31,
    price: 22.5,
    oldPrice: 30.0,
    discount: 25,
    sold: 18,
    stock: 45,
  },
  {
    id: "bs-5",
    brand: "Farmart",
    name: "Cashew Nuts Roasted Honey Jar 500g",
    emoji: "🥜",
    rating: 4,
    reviews: 73,
    price: 28.0,
    sold: 26,
    stock: 55,
  },
  {
    id: "bs-6",
    brand: "Brand Name",
    name: "Canned Meat With Tuna Slices In Oil 180g",
    emoji: "🐟",
    rating: 5,
    reviews: 18,
    price: 13.75,
    oldPrice: 16.0,
    discount: 14,
    sold: 9,
    stock: 25,
  },
];

export const productTabs = ["Description", "Additional Info", "Reviews"];

export const justLanding: Product[] = [
  {
    id: "jl-1",
    brand: "Farmart",
    name: "Dried Chili Flakes Spice Jar 120g",
    emoji: "🌶️",
    rating: 4,
    reviews: 12,
    price: 9.5,
    sold: 4,
    stock: 30,
  },
  {
    id: "jl-2",
    brand: "Brand Name",
    name: "Ready Meal Grilled Salmon Bowl 350g",
    emoji: "🍱",
    rating: 5,
    reviews: 27,
    price: 19.0,
    sold: 11,
    stock: 35,
  },
  {
    id: "jl-3",
    brand: "MartPury",
    name: "Extra Virgin Olive Oil Cold Pressed 750ml",
    emoji: "🫗",
    rating: 5,
    reviews: 44,
    price: 31.2,
    oldPrice: 38.0,
    discount: 18,
    sold: 16,
    stock: 40,
  },
  {
    id: "jl-4",
    brand: "Farmart",
    name: "Organic Honey Raw Unfiltered Jar 500g",
    emoji: "🍯",
    rating: 5,
    reviews: 59,
    price: 24.0,
    sold: 21,
    stock: 50,
  },
  {
    id: "jl-5",
    brand: "Brand Name",
    name: "Fresh Milk Low Fat Carton 1L x 6 Pieces",
    emoji: "🧃",
    rating: 4,
    reviews: 35,
    price: 17.4,
    sold: 13,
    stock: 45,
  },
  {
    id: "jl-6",
    brand: "Farmart",
    name: "Storage Glass Jar With Bamboo Lid 1200ml",
    emoji: "🫙",
    rating: 4,
    reviews: 8,
    price: 15.0,
    sold: 6,
    stock: 20,
  },
];

export const allProducts: Product[] = [
  ...topSavers,
  ...bestSellers,
  ...justLanding,
];

export function getProduct(id: string): Product | undefined {
  return allProducts.find((product) => product.id === id);
}

export function getRelatedProducts(id: string, count = 6): Product[] {
  return allProducts.filter((product) => product.id !== id).slice(0, count);
}

export type ProductDetail = {
  gallery: string[];
  highlights: string[];
  specs: { label: string; value: string }[];
  shipping: { label: string; value: string }[];
};

/** Detail copy is shared across the catalogue — the mock data has no per-product body. */
export const productDetail: ProductDetail = {
  gallery: ["📦", "🧺", "🏷️", "🚚"],
  highlights: [
    "Sourced from certified farms and packed the same day",
    "No artificial preservatives, colours or added sugar",
    "Chilled transport from warehouse to your door",
    "Free returns within 7 days if the seal is unbroken",
  ],
  specs: [
    { label: "Brand", value: "Farmart" },
    { label: "Origin", value: "Thailand" },
    { label: "Storage", value: "Keep refrigerated at 2–6°C" },
    { label: "Packaging", value: "Recyclable carton" },
    { label: "SKU", value: "FM-00241" },
  ],
  shipping: [
    { label: "Delivery", value: "Same-day in Bangkok, 1–2 days nationwide" },
    { label: "Free shipping", value: "On orders over $50.00" },
    { label: "Returns", value: "7 days, unopened" },
  ],
};
