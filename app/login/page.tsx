"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Sparkles } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      router.replace("/chat"); router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal masuk.");
    } finally { setBusy(false); }
  }

  return <main className="min-h-screen grid place-items-center p-5">
    <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-white/10 bg-[#111827] p-7 shadow-2xl">
      <div className="mb-7 flex items-center gap-3"><div className="rounded-2xl bg-blue-600 p-3"><Sparkles/></div><div><h1 className="text-2xl font-bold">XOV AI</h1><p className="text-sm text-slate-400">Your AI workspace</p></div></div>
      <h2 className="mb-2 text-xl font-semibold">Selamat datang kembali</h2>
      <p className="mb-6 text-sm text-slate-400">Masuk untuk melanjutkan percakapan AI.</p>
      <label className="mb-2 block text-sm text-slate-300">Email</label>
      <input required type="email" value={email} onChange={e=>setEmail(e.target.value)} className="mb-4 w-full rounded-xl border border-white/10 bg-[#090b13] p-3 outline-none focus:border-blue-500" placeholder="nama@email.com"/>
      <label className="mb-2 block text-sm text-slate-300">Password</label>
      <input required type="password" value={password} onChange={e=>setPassword(e.target.value)} className="mb-4 w-full rounded-xl border border-white/10 bg-[#090b13] p-3 outline-none focus:border-blue-500" placeholder="Password"/>
      {error && <p className="mb-4 break-words text-sm text-red-400">{error}</p>}
      <button disabled={busy} className="w-full rounded-xl bg-blue-600 p-3 font-semibold hover:bg-blue-500 disabled:opacity-50">{busy?"Memproses...":"Masuk"}</button>
      <p className="mt-5 text-center text-sm text-slate-400">Belum punya akun? <Link className="text-blue-400 hover:underline" href="/register">Daftar</Link></p>
    </form>
  </main>;
}
