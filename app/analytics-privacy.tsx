"use client";
import {useEffect,useState} from "react";
import {analyticsOptedOut,setAnalyticsOptOut} from "./client-analytics";
export function AnalyticsPrivacy(){
  const [out,setOut]=useState(true);const [available,setAvailable]=useState(false);
  useEffect(()=>{try{localStorage.getItem("shinde_analytics_opt_out");setOut(analyticsOptedOut());setAvailable(true)}catch{}},[]);
  function toggle(){try{setAnalyticsOptOut(!out);setOut(!out)}catch{setAvailable(false)}}
  return <div className="analytics-privacy">We count page views and approximate daily browsers using an anonymous, daily browser identifier. No names or IP addresses are stored for these counts. Browser privacy settings may also prevent counting. {available&&<button type="button" onClick={toggle}>{out?"Enable visit counting":"Disable visit counting"}</button>}</div>;
}
