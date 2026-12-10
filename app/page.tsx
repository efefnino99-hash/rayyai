"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Bot, Menu, Plus, Send, Sparkles, LogOut, Trash2, ChevronDown, Shield } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };

const fallbackModels = ["beam-1.0-contributor", "crux-alpha"];

export default function ChatPage() {
  const router = useRouter();
  const [email,setEmail]=useState("");
  const [model,setModel]=useState(fallbackModels[0]);
  const [models,setModels]=useState(fallbackModels);
  const [messages,setMessages]=useState<Message[]>([]);
  const [input,setInput]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [menu,setMenu]=useState(false);
  const bottom=useRef<HTMLDivElement>(null);

  useEffect(()=>{
    const supabase=createClient();
    supabase.auth.getUser().then(({data})=>{
      if(!data.user){router.replace("/login");return;}
      setEmail(data.user.email||"");
    });
    fetch("/api/models").then(r=>r.json()).then(d=>{
      if(Array.isArray(d.models)&&d.models.length){setModels(d.models.map((m:{id:string})=>m.id));}
    }).catch(()=>{});
  },[router]);

  useEffect(()=>{bottom.current?.scrollIntoView({behavior:"smooth"});},[messages]);

  async function logout(){
    const supabase=createClient(); await supabase.auth.signOut(); router.replace("/login");
  }

  function newChat(){ if(busy)return; setMessages([]);setInput("");setError(""); }

  async function send(){
    if(!input.trim()||busy)return;
    const question=input.trim();
    const history=[...messages,{role:"user" as const,content:question}];
    setMessages([...history,{role:"assistant",content:""}]);
    setInput("");setBusy(true);setError("");
    try{
      const res=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model,messages:history})});
      if(!res.ok){const d=await res.json();throw new Error(d.details||d.error||"Permintaan gagal.");}
      if(!res.body)throw new Error("Stream tidak tersedia.");
      const reader=res.body.getReader();const decoder=new TextDecoder();let buffer="";let answer="";
      while(true){
        const {done,value}=await reader.read();if(done)break;
        buffer+=decoder.decode(value,{stream:true});
        const lines=buffer.split("\n");buffer=lines.pop()||"";
        for(const line of lines){
          if(!line.startsWith("data:"))continue;
          const data=line.slice(5).trim();if(!data||data==="[DONE]")continue;
          try{const json=JSON.parse(data);answer+=json.choices?.[0]?.delta?.content||"";setMessages([...history,{role:"assistant",content:answer}]);}catch{}
        }
      }
      if(!answer)throw new Error("Model tidak mengirim teks. Periksa dukungan streaming XOV.");
    }catch(e){
      const msg=e instanceof Error?e.message:"Terjadi kesalahan.";
      setError(msg);setMessages([...history,{role:"assistant",content:"Maaf, permintaan gagal. Periksa konfigurasi atau coba lagi."}]);
    }finally{setBusy(false);}
  }

  return <main className="flex h-dvh overflow-hidden bg-[#090b13] text-slate-100">
    <aside className={`${menu?"flex":"hidden"} fixed inset-y-0 left-0 z-20 w-72 flex-col border-r border-white/10 bg-[#101522] p-4 md:static md:flex`}>
      <div className="mb-8 flex items-center gap-3"><div className="rounded-xl bg-blue-600 p-2"><Sparkles/></div><div><b className="text-lg">XOV AI</b><p className="text-xs text-slate-400">AI Workspace</p></div></div>
      <button onClick={newChat} className="flex items-center gap-2 rounded-xl bg-blue-600 p-3 font-semibold hover:bg-blue-500"><Plus size={18}/> Chat baru</button>
      <div className="mt-8 text-xs uppercase tracking-wider text-slate-500">Riwayat</div>
      <p className="mt-3 text-sm text-slate-500">Riwayat percakapan akan tampil di sini pada versi database berikutnya.</p>
      <div className="mt-auto space-y-3">
        <a href="/admin" className="flex items-center gap-2 text-sm text-slate-400 hover:text-white"><Shield size={16}/> Admin</a>
        <div className="truncate text-xs text-slate-500">{email}</div>
        <button onClick={logout} className="flex w-full items-center gap-2 rounded-xl border border-white/10 p-3 text-sm hover:bg-white/5"><LogOut size={16}/> Keluar</button>
      </div>
    </aside>
    <section className="flex min-w-0 flex-1 flex-col">
      <header className="flex h-16 items-center gap-3 border-b border-white/10 px-4">
        <button className="md:hidden" onClick={()=>setMenu(!menu)}><Menu/></button>
        <Bot className="text-blue-400"/>
        <b>XOV AI Chat</b>
        <div className="ml-auto flex items-center gap-2 rounded-xl border border-white/10 bg-[#151c2b] px-2">
          <select aria-label="Pilih model AI" value={model} onChange={e=>setModel(e.target.value)} disabled={busy} className="max-w-44 bg-transparent p-2 text-xs outline-none">
            {models.map(m=><option className="bg-[#151c2b]" key={m} value={m}>{m}</option>)}
          </select><ChevronDown size={14} className="text-slate-400"/>
        </div>
      </header>
      <div className="flex-1 overflow-y-auto px-4 py-7">
        <div className="mx-auto max-w-3xl space-y-6">
          {messages.length===0&&<div className="flex min-h-[55vh] flex-col items-center justify-center text-center"><div className="mb-5 rounded-3xl bg-blue-500/10 p-5 text-blue-400"><Sparkles size={38}/></div><h1 className="text-3xl font-bold">Apa yang bisa saya bantu?</h1><p className="mt-3 text-slate-400">Pilih model dan mulai percakapan dengan XOV AI.</p></div>}
          {messages.map((m,i)=><div key={i} className={`flex gap-3 ${m.role==="user"?"justify-end":""}`}>
            {m.role==="assistant"&&<div className="h-fit rounded-xl bg-blue-600 p-2"><Bot size={18}/></div>}
            <div className={`max-w-[88%] whitespace-pre-wrap break-words rounded-2xl p-4 text-sm leading-7 ${m.role==="user"?"bg-blue-600":"border border-white/5 bg-[#151c2b]"}`}>{m.content|| (busy&&i===messages.length-1?"Sedang berpikir...":"")}</div>
          </div>)}
          <div ref={bottom}/>
        </div>
      </div>
      <div className="px-4 pb-5">
        <div className="mx-auto max-w-3xl">
          {error&&<p className="mb-2 break-words text-xs text-red-400">{error}</p>}
          <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-[#151c2b] p-3 focus-within:border-blue-500">
            <textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}} rows={1} placeholder="Kirim pesan ke XOV AI..." className="max-h-36 min-h-10 flex-1 resize-y bg-transparent p-2 text-sm outline-none"/>
            <button disabled={busy||!input.trim()} onClick={send} className="rounded-xl bg-blue-600 p-3 hover:bg-blue-500 disabled:opacity-40"><Send size={18}/></button>
          </div>
          <p className="mt-2 text-center text-[11px] text-slate-500">Periksa kembali jawaban AI sebelum menggunakannya.</p>
        </div>
      </div>
    </section>
  </main>;
}
