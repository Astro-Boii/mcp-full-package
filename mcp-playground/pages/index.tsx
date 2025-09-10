import { useState } from "react";
import axios from "axios";
export default function Home() {
  const [query,setQuery]=useState(""); const [messages,setMessages]=useState<string[]>([]);
  const sendQuery=async()=>{ if(!query) return; setMessages(prev=>[...prev,"You: "+query]); setQuery("");
    const res = await axios.post("/api/mcp",{ question: query }); setMessages(prev=>[...prev,"Server: "+res.data.answer]); };
  return (<div style={{ padding:20 }}>
    <h1>MCP Playground</h1>
    <div style={{ marginBottom:10 }}>{messages.map((m,i)=><div key={i}>{m}</div>)}</div>
    <input type="text" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==="Enter"&&sendQuery()} style={{ width:300, marginRight:10 }}/>
    <button onClick={sendQuery}>Send</button>
  </div>);
}