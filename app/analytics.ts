/** Calendar dates in India, independent of the server or browser timezone. */
export function indiaDay(now:Date=new Date()):string{
  return new Date(now.getTime()+330*60_000).toISOString().slice(0,10);
}
export function recentDays(today:string,count:number):string[]{
  const date=new Date(`${today}T00:00:00Z`);
  return Array.from({length:count},(_,i)=>new Date(date.getTime()-(count-1-i)*86_400_000).toISOString().slice(0,10));
}
