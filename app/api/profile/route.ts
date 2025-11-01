// app/api/profile/route.ts
import { supabase } from "@/lib/supabaseClient";

export async function POST(req: Request) {
  try {
    const { id } = await req.json();
    if (!id) return Response.json({ error: "missing id" }, { status: 400 });
    const { data, error } = await supabase.from("profiles").select("id, username, public_key").eq("id", id).maybeSingle();
    if (error) return Response.json({ error: error.message }, { status: 500 });
    return Response.json({ profile: data });
  } catch (err) {
    console.error("profile api error", err);
    return Response.json({ error: "internal" }, { status: 500 });
  }
}
