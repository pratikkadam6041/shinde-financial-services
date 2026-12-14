"use client";
import {useState} from "react";
import {ArrowUpRight} from "lucide-react";

const steps=[
  {image:"/retirement-scene.webp",alt:"A couple enjoying a garden in retirement",step:"01",label:"Your retirement",title:"What does a good retirement look like to you?",text:"Think about the life you want, when you hope to retire, and the expenses you may need to cover."},
  {image:"/retirement-savings.webp",alt:"A couple reviewing their household plans together",step:"02",label:"Your starting point",title:"Take stock of what you have today.",text:"Consider your savings, existing policies and any other potential sources of retirement income."},
  {image:"/retirement-advice.webp",alt:"A couple discussing their plans with an advisor",step:"03",label:"Your next step",title:"Explore a plan at your own pace.",text:"Discuss your goals and compare available options and policy terms with an advisor."},
];

export function RetirementExplorer(){
  const [selected,setSelected]=useState(0);
  const scene=steps[selected];
  return <div className="retirement-story"><div className="retirement-story-art"><img key={scene.image} src={scene.image} alt={scene.alt}/><div className="retirement-story-art-label">A little planning. More possibilities.</div></div><div className="retirement-story-content"><div className="retirement-story-meta"><span>{scene.step} / 03</span><span>{scene.label}</span></div><div className="retirement-story-copy" aria-live="polite"><h3>{scene.title}</h3><p>{scene.text}</p></div><div className="retirement-story-nav"><div className="retirement-story-dots" aria-label="Retirement planning steps">{steps.map((item,i)=><button type="button" key={item.step} className={selected===i?"active":""} aria-label={item.label} aria-pressed={selected===i} onClick={()=>setSelected(i)}/>)}</div></div><a href="#contact">Discuss your retirement <ArrowUpRight size={16}/></a></div></div>;
}
