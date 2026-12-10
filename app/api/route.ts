import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const key = process.env.XOV_API_KEY;
  const base = process.env.XOV_BASE_URL;
  if (!key || !base) return Response.json({ error: "Konfigurasi XOV belum lengkap." }, { status: 500 });

  try {
    const response = await fetch(`${base.replace(/\/+$/, "")}/models`, {
      headers: { Authorization: `Bearer ${key}` },
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });
    const data = await response.json();
    if (!response.ok) return Response.json({ error: "Gagal mengambil model dari XOV.", details: data }, { status: response.status });
    const models = Array.isArray(data.data) ? data.data.map((m: any) => ({ id: m.id, name: m.id })).filter((m: any) => typeof m.id === "string") : [];
    return Response.json({ models });
  } catch {
    return Response.json({ error: "Tidak dapat menghubungi daftar model XOV." }, { status: 502 });
  }
}
