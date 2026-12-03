import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email")?.trim().toLowerCase();

    if (!email) {
      return NextResponse.json({ sessions: [] });
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("tryout_sessions")
      .select(
        "id, email, instansi, jabatan, formasi, skd_twk, skd_tiu, skd_tkp, skd_total, skd_passed_pg, skd_pass_probability, skb_score, final_weighted_score, final_pass_probability, study_recommendations, created_at"
      )
      .eq("email", email)
      .order("created_at", { ascending: true });

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json({ sessions: data ?? [] });
  } catch (error) {
    console.error("GET /api/tryout-sessions error:", error);
    const message =
      error instanceof Error ? error.message : "Gagal memuat riwayat sesi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("tryout_sessions")
      .insert({
        email: String(body.email || "").trim().toLowerCase(),
        instansi: body.instansi,
        jabatan: body.jabatan,
        formasi: body.formasi,
        skd_twk: body.skd_twk,
        skd_tiu: body.skd_tiu,
        skd_tkp: body.skd_tkp,
        skd_total: body.skd_total,
        skd_passed_pg: body.skd_passed_pg,
        skd_pass_probability: body.skd_pass_probability,
        session_payload: body.session_payload,
      })
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json({ session: data });
  } catch (error) {
    console.error("POST /api/tryout-sessions error:", error);
    const message =
      error instanceof Error ? error.message : "Gagal menyimpan sesi tryout.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
