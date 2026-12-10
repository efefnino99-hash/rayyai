"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ShieldCheck, Users, MessageSquare, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function AdminPage(){
  const router=useRouter();
  const [status,setStatus]=useState("Memeriksa akses...");
  const [email,setEmail]=useState("");
  useEffect(()=>{
    async function check(){
      try{
        const supabase=createClient();
        const {data:{user}}=await supabase.auth.getUser();
        if(!user){router.replace("/login");return;}
        setEmail(user.email||"");
        const {data,error}=await supabase.from("profiles").select("role").eq("id",user.id).single();
        if(error||data?.role!=="admin"){setStatus("Akses ditolak. Halaman ini hanya untuk admin.");return;}
        setStatus("Admin terverifikasi.");
      }catch{setStatus("Konfigurasi Supabase belum siap.");}
    }
    check();
  },[router]);
  const allowed=status==="Admin terverifikasi.";
  return <main className="min-h-screen bg-[#090b13] p-5 text-white md:p-10">
    <div className="mx-auto max-w-5xl">
      <Link href="/chat" className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"><ArrowLeft size={16}/> Kembali ke chat</Link>
      <div className="mb-8 flex items-center gap-3"><div className="rounded-2xl bg-blue-600 p-3"><ShieldCheck/></div><div><h1 className="text-2xl font-bold">Admin Dashboard</h1><p className="text-sm text-slate-400">XOV AI Platform</p></div></div>
      <div className="rounded-2xl border border-white/10 bg-[#111827] p-5">
        <p className="text-sm text-slate-300">{status}</p>
        {allowed&&<><p className="mt-2 text-xs text-slate-500">Admin: {email}</p><div className="mt-6 grid gap-4 md:grid-cols-2"><div className="rounded-xl bg-[#090b13] p-5"><Users className="mb-3 text-blue-400"/><b>Pengguna</b><p className="mt-1 text-sm text-slate-400">Kelola pengguna melalui Supabase Dashboard.</p></div><div className="rounded-xl bg-[#090b13] p-5"><MessageSquare className="mb-3 text-blue-400"/><b>Aktivitas chat</b><p className="mt-1 text-sm text-slate-400">Statistik dan riwayat akan ditambahkan pada modul berikutnya.</p></div></div></>}
      </div>
    </div>
  </main>;
}
