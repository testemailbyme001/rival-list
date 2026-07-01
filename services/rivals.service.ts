import { supabase } from "@/lib/supabase/client";

export const getRivals = async () => {
  const { data, error } = await supabase
    .from("rivals")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    console.error("GET ERROR:", error);
    throw error;
  }

  return data;
};

export const createRival = async (rival: {
  name: string;
  tier: "B" | "B+" | "A" | "A+";
  result: string;
  is_blocked: boolean;
}) => {
  const { data, error } = await supabase
    .from("rivals")
    .insert(rival)
    .select()
    .single();

  if (error) throw error;

  return data;
};

export const deleteRival = async (id: number) => {
  const { error } = await supabase.from("rivals").delete().eq("id", id);

  if (error) throw error;
};
