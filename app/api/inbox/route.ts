import { supabase } from "@/lib/supabaseClient";

export async function POST(req: Request) {
  const { user_id } = await req.json();

  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .or(`sender_id.eq.${user_id},recipient_id.eq.${user_id}`)
    .order("created_at", { ascending: true });

  if (error) return Response.json({ error }, { status: 500 });
  return Response.json({ messages: data });
}
