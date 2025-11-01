import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabaseClient";

/**
 * POST /api/consume-key
 * Marks a given encryption key as "consumed" (used once)
 * Expects: { key_id: string }
 */
export async function POST(req: Request) {
  try {
    const { key_id } = await req.json();

    if (!key_id) {
      return NextResponse.json({ error: "Missing key_id" }, { status: 400 });
    }

    // ✅ Mark the key as consumed in Supabase
    const { data, error } = await supabase
      .from("encryption_keys")
      .update({ consumed: true, consumed_at: new Date().toISOString() })
      .eq("id", key_id)
      .eq("consumed", false)
      .select();

    if (error) {
      console.error("Consume key error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!data || data.length === 0) {
      return NextResponse.json({ message: "Key not found or already consumed" }, { status: 404 });
    }

    return NextResponse.json({ success: true, consumed_key: data[0] });
  } catch (err: unknown) {
    let errorMessage = "Internal Server Error";
    if (err instanceof Error) {
      errorMessage = err.message;
    }
    console.error("Consume key route failed:", err);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
