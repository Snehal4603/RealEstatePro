export async function api(path,options={}) {
 const response=await fetch('/api'+path,{credentials:'same-origin',...options,headers:{...(options.body?{'Content-Type':'application/json'}:{}),...options.headers}});
 const data=response.status===204?null:await response.json().catch(()=>null);
 if(!response.ok){
   const error=new Error(data?.errors?.map(e=>[e.field,e.message].filter(Boolean).join(': ')).join(' • ')||data?.message||'Request failed ('+response.status+').');
   error.status=response.status;throw error;
 }
 if(response.status!==204&&!data)throw new Error('Invalid server response.');
 return data;
}
export const json=(method,body)=>({method,body:JSON.stringify(body)});
export const currency=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n);
