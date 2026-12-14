"use client";
import {useState} from "react";
import {Send,X} from "lucide-react";
import {guideAnswer,type GuideAnswer} from "./guide";

type Message={who:"guide"|"you";text:string;link?:Pick<GuideAnswer,"href"|"label">};
export function Guide({close}:{close:()=>void}){
  const [messages,setMessages]=useState<Message[]>([{who:"guide",text:"Hello. I can help you find information on insurance, retirement, the calculator and how to contact us."}]);
  const [input,setInput]=useState("");
  const [read,setRead]=useState(false);
  function respond(question:string){
    const q=question.trim();if(!q)return;
    const answer=guideAnswer(q);
    setMessages(items=>[...items,{who:"you",text:q},{who:"guide",text:answer.text,link:{href:answer.href,label:answer.label}}]);setInput("");
    if(read&&"speechSynthesis" in window)window.speechSynthesis.speak(new SpeechSynthesisUtterance(answer.text));
  }
  return <aside className="chat-panel" aria-label="Website guide"><div className="chat-head"><div><strong>Website guide</strong><span>Answers to common questions</span></div><button className="icon-btn" onClick={close} aria-label="Close guide"><X size={19}/></button></div><div className="chat-messages" aria-live="polite">{messages.map((m,i)=><div key={i} className={"chat-message "+m.who}><p>{m.text}</p>{m.link&&<a href={m.link.href} onClick={close}>{m.link.label}</a>}</div>)}</div><div className="chat-prompts">{["Retirement plan","Life insurance","Book a call"].map(q=><button type="button" key={q} onClick={()=>respond(q)}>{q}</button>)}</div><form className="chat-form" onSubmit={e=>{e.preventDefault();respond(input)}}><input value={input} onChange={e=>setInput(e.target.value)} maxLength={1000} placeholder="Ask about our services" aria-label="Your question"/><button aria-label="Send question"><Send size={17}/></button></form><label className="speak-toggle"><input type="checkbox" checked={read} onChange={e=>setRead(e.target.checked)}/> Read answers aloud on this device</label><small>This guide uses prepared answers. Please don’t share policy numbers or medical details here.</small></aside>;
}
