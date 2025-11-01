// app/api/share-key/route.ts
import { supabase } from "@/lib/supabaseClient";

export async function POST(req: Request) {
  try {
    const { sender_id, recipient_id, encrypted_key, iv = "" } = await req.json();

    if (!sender_id || !recipient_id || !encrypted_key) {
      return Response.json({ error: "Missing fields" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("key_shares")
      .insert({ sender_id, recipient_id, encrypted_key, iv })
      .select()
      .maybeSingle();

    if (error) {
      console.error("Supabase insert error (share-key):", error);
      return Response.json({ error: error.message }, { status: 500 });
    }
    return Response.json({ success: true, share: data });
  } catch (err) {
    console.error("share-key error:", err);
    return Response.json({ error: "Internal" }, { status: 500 });
  }
}
