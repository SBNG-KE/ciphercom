import { supabase } from "@/lib/supabaseClient";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    // Find user by username/email
    const { data: user, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("username", email)
      .maybeSingle();

    if (error) {
      console.error("[Login] Supabase error:", error);
      return Response.json({ error: "Database error" }, { status: 500 });
    }

    if (!user) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    // ✅ Compare password with password_hash column
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      return Response.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // Remove sensitive field
    const { password_hash, ...safeUser } = user;

    return Response.json({ success: true, user: safeUser });
  } catch (err) {
    console.error("[Login] Unexpected error:", err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
