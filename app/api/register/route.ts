import { supabase } from "@/lib/supabaseClient";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return Response.json({ error: "Missing email or password" }, { status: 400 });
    }

    // Check if user already exists
    const { data: existing, error: existingErr } = await supabase
      .from("profiles")
      .select("id")
      .eq("username", email)
      .maybeSingle();

    if (existingErr) {
      console.error("Supabase select error:", existingErr);
      return Response.json({ error: existingErr.message }, { status: 500 });
    }

    if (existing) {
      return Response.json({ error: "User already exists" }, { status: 400 });
    }

    // Hash the password before saving
    const password_hash = await bcrypt.hash(password, 10);

    // Insert new user
    const { data, error } = await supabase
      .from("profiles")
      .insert({ username: email, password_hash })
      .select()
      .maybeSingle();

    if (error) {
      console.error("Supabase insert error:", error);
      return Response.json({ error: error.message }, { status: 500 });
    }

    return Response.json({ success: true, user: data });
  } catch (err: unknown) {
    console.error("Unexpected error:", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
