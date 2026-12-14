/** Keep fields editable while removing redundant leading zeroes. */
export function cleanNumericInput(value:string,decimal=false){
  let clean=value.replace(decimal?/[^0-9.]/g:/[^0-9]/g,"");
  if(decimal){const dot=clean.indexOf(".");if(dot>=0)clean=clean.slice(0,dot+1)+clean.slice(dot+1).replace(/\./g,"")}
  clean=clean.replace(/^0+(?=\d)/,"");
  if(clean.startsWith("."))clean="0"+clean;
  return clean;
}
export function clampNumericInput(value:string,max:number){
  if(value==="")return "";
  const n=Number(value);return Number.isFinite(n)?String(Math.max(0,Math.min(max,n))):"";
}
