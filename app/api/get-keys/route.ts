// app/api/get-keys/route.ts
import { supabase } from "@/lib/supabaseClient";

export async function POST(req: Request) {
  try {
    const { recipient_id } = await req.json();
    if (!recipient_id) return Response.json({ error: "Missing recipient_id" }, { status: 400 });

    const { data, error } = await supabase
      .from("key_shares")
      .select("*")
      .eq("recipient_id", recipient_id)
      .eq("consumed", false)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Supabase select error (get-keys):", error);
      return Response.json({ error: error.message }, { status: 500 });
    }

    return Response.json({ keys: data || [] });
  } catch (err) {
    console.error("get-keys error:", err);
    return Response.json({ error: "Internal" }, { status: 500 });
  }
}
