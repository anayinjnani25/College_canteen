export type Category = "All" | "Popular" | "Mains" | "Snacks" | "Drinks";
export type OrderStatus = "Received" | "Preparing" | "Ready" | "Picked up";

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Exclude<Category, "All" | "Popular">;
  image: string;
  badge?: string;
  popular?: boolean;
  vegetarian?: boolean;
  available: boolean;
};

export type OrderLine = { itemId: string; name: string; price: number; quantity: number; note?: string };
export type CanteenOrder = {
  id: string;
  code: string;
  createdAt: string;
  pickup: string;
  status: OrderStatus;
  lines: OrderLine[];
  total: number;
  student: string;
};

export const menu: MenuItem[] = [
  { id: "crispy-chicken", name: "Crispy chicken stack", description: "Crunchy chicken, slaw, pickles & house sauce", price: 145, category: "Mains", image: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=900&q=85", badge: "Bestseller", popular: true, available: true },
  { id: "paneer-wrap", name: "Paneer tikka wrap", description: "Smoky paneer, mint yogurt & crunchy greens", price: 115, category: "Mains", image: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=900&q=85", badge: "Veg pick", popular: true, vegetarian: true, available: true },
  { id: "masala-fries", name: "Masala loaded fries", description: "Golden fries, campus masala & cool dip", price: 75, category: "Snacks", image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=85", popular: true, vegetarian: true, available: true },
  { id: "margherita-toast", name: "Cheesy pizza toast", description: "Toasted sourdough, tomato & melted cheese", price: 95, category: "Snacks", image: "https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=85", vegetarian: true, available: true },
  { id: "mango-smoothie", name: "Mango sunshine", description: "Chilled mango, yogurt & a little sunshine", price: 85, category: "Drinks", image: "https://images.unsplash.com/photo-1505252585461-04db1eb84625?auto=format&fit=crop&w=900&q=85", badge: "New", vegetarian: true, available: true },
  { id: "lemon-soda", name: "Fresh lime soda", description: "Bright lime, fizz & just enough sparkle", price: 45, category: "Drinks", image: "https://images.unsplash.com/photo-1513558161293-cbef765edc62?auto=format&fit=crop&w=900&q=85", vegetarian: true, available: true },
  { id: "choco-brownie", name: "Fudgy brownie bite", description: "Warm chocolate brownie, baked this morning", price: 65, category: "Snacks", image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=85", popular: true, vegetarian: true, available: true },
  { id: "garden-bowl", name: "Rainbow garden bowl", description: "Seasonal veg, grains & zesty dressing", price: 125, category: "Mains", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85", badge: "Fresh", vegetarian: true, available: true },
];

export const categories: Category[] = ["All", "Popular", "Mains", "Snacks", "Drinks"];
export const money = (amount: number) => `₹${amount}`;

// Fallback storage when Supabase env vars are not configured (see lib/orders.ts).
const ORDERS_KEY = "canteen-club-orders-v1";
const CART_KEY = "canteen-club-cart-v1";
export type CartEntry = { itemId: string; quantity: number; note?: string };

export function readOrders(): CanteenOrder[] {
  try { return JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]") as CanteenOrder[]; } catch { return []; }
}
export function saveOrders(orders: CanteenOrder[]) { localStorage.setItem(ORDERS_KEY, JSON.stringify(orders)); }
export function readCart(): CartEntry[] {
  try { return JSON.parse(localStorage.getItem(CART_KEY) || "[]") as CartEntry[]; } catch { return []; }
}
export function saveCart(cart: CartEntry[]) { localStorage.setItem(CART_KEY, JSON.stringify(cart)); }
export function nextCode() { return String(Math.floor(1000 + Math.random() * 9000)); }
