import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });

  const apiKey = process.env.XOV_API_KEY;
  const baseUrl = process.env.XOV_BASE_URL;
  if (!apiKey || !baseUrl) return Response.json({ error: "Konfigurasi XOV belum lengkap di Vercel." }, { status: 500 });

  try {
    const body = await req.json();
    const { messages, model } = body;
    if (typeof model !== "string" || !/^[a-zA-Z0-9._:-]{1,120}$/.test(model)) {
      return Response.json({ error: "Nama model tidak valid." }, { status: 400 });
    }
    if (!Array.isArray(messages) || messages.length < 1 || messages.length > 40) {
      return Response.json({ error: "Jumlah pesan tidak valid." }, { status: 400 });
    }
    const safeMessages = messages.map((m: any) => {
      if (!m || !["user", "assistant"].includes(m.role) || typeof m.content !== "string" || m.content.length > 20000) {
        throw new Error("Format atau ukuran pesan tidak valid.");
      }
      return { role: m.role, content: m.content };
    });

    const upstream = await fetch(`${baseUrl.replace(/\/+$/, "")}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model, messages: safeMessages, stream: true }),
      signal: AbortSignal.timeout(60000),
      cache: "no-store",
    });

    if (!upstream.ok) {
      const details = (await upstream.text()).slice(0, 1200);
      return Response.json({ error: "XOV AI menolak permintaan.", details }, { status: upstream.status });
    }
    if (!upstream.body) return Response.json({ error: "Stream XOV tidak tersedia." }, { status: 502 });
    return new Response(upstream.body, {
      headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform", "X-Accel-Buffering": "no" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Kesalahan server.";
    return Response.json({ error: message }, { status: 400 });
  }
}
