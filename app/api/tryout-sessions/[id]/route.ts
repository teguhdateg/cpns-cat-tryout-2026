import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("tryout_sessions")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json({ session: data });
  } catch (error) {
    console.error("GET /api/tryout-sessions/[id] error:", error);
    const message =
      error instanceof Error ? error.message : "Sesi tidak ditemukan.";
    return NextResponse.json({ error: message }, { status: 404 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("tryout_sessions")
      .update({
        skb_score: body.skb_score,
        final_weighted_score: body.final_weighted_score,
        final_pass_probability: body.final_pass_probability,
        study_recommendations: body.study_recommendations,
        session_payload: body.session_payload,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json({ session: data });
  } catch (error) {
    console.error("PATCH /api/tryout-sessions/[id] error:", error);
    const message =
      error instanceof Error ? error.message : "Gagal memperbarui sesi SKB.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
