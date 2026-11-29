import { useCallback, useEffect, useState } from "react";
import { supabase } from "./supabase";
import { CanteenOrder, OrderStatus, readOrders, saveOrders } from "./canteen-data";

const MINE_KEY = "canteen-club-my-orders-v1";
const readMine = (): string[] => {
  try { return JSON.parse(localStorage.getItem(MINE_KEY) || "[]") as string[]; } catch { return []; }
};
const saveMine = (ids: string[]) => localStorage.setItem(MINE_KEY, JSON.stringify(ids));

type OrderRow = Omit<CanteenOrder, "createdAt"> & { created_at: string };
const fromRow = ({ created_at, ...rest }: OrderRow): CanteenOrder => ({ ...rest, createdAt: created_at });
const toRow = ({ createdAt, ...rest }: CanteenOrder): OrderRow => ({ ...rest, created_at: createdAt });

/**
 * Orders live in the Supabase `orders` table when VITE_SUPABASE_* env vars are set,
 * so the staff queue and student tracker stay in sync across devices.
 * Without them, orders stay in this browser's localStorage.
 */
export function useOrders() {
  const online = Boolean(supabase);
  const [all, setAll] = useState<CanteenOrder[]>(() => (online ? [] : readOrders()));
  const [mine, setMine] = useState<string[]>(() => readMine());
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(200);
    if (error) { setError(error.message); return; }
    setError(null);
    setAll((data as OrderRow[]).map(fromRow));
  }, []);

  useEffect(() => {
    if (!supabase) return;
    void refresh();
    const channel = supabase.channel("orders-feed")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => void refresh())
      .subscribe();
    const poll = window.setInterval(() => void refresh(), 15000);
    return () => { window.clearInterval(poll); void supabase?.removeChannel(channel); };
  }, [refresh]);

  useEffect(() => { if (!online) saveOrders(all); }, [all, online]);
  useEffect(() => saveMine(mine), [mine]);

  const placeOrder = useCallback(async (order: CanteenOrder) => {
    setAll(prev => [order, ...prev]);
    setMine(prev => [order.id, ...prev]);
    if (!supabase) return true;
    const { error } = await supabase.from("orders").insert(toRow(order));
    if (error) {
      setError(error.message);
      setAll(prev => prev.filter(o => o.id !== order.id));
      setMine(prev => prev.filter(id => id !== order.id));
      return false;
    }
    return true;
  }, []);

  const updateStatus = useCallback(async (id: string, status: OrderStatus) => {
    setAll(prev => prev.map(o => (o.id === id ? { ...o, status } : o)));
    if (!supabase) return;
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) { setError(error.message); void refresh(); }
  }, [refresh]);

  const myOrders = all.filter(o => mine.includes(o.id));
  return { online, orders: all, myOrders, placeOrder, updateStatus, error };
}
