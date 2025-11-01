import { supabase } from "@/lib/supabaseClient";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { sender_id, recipient_id, ciphertext, iv } = body;

    console.log("📩 Incoming encrypted message:", body);

    if (!sender_id || !recipient_id || !ciphertext || !iv) {
      console.error("❌ Missing required fields:", { sender_id, recipient_id, ciphertext, iv });
      return Response.json({ error: "Missing required fields" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("messages")
      .insert({
        sender_id,
        recipient_id,
        ciphertext,
        iv,
        created_at: new Date().toISOString(),
      })
      .select(); // <--- returns inserted row(s)

    if (error) {
      console.error("🔥 Supabase insert error:", error);
      return Response.json({ error: error.message }, { status: 500 });
    }

    console.log("✅ Message inserted successfully:", data[0]);
    return Response.json({ success: true, data: data[0] });
  } catch (err: unknown) {
    let errorMessage = "Internal server error";
    if (err instanceof Error) {
      errorMessage = err.message;
    }
    console.error("💥 Unexpected error in /api/send:", err);
    return Response.json({ error: errorMessage }, { status: 500 });
  }
}
