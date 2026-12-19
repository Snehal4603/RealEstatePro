import { escapeRegex } from './http.js';
export function propertyQuery(v, admin = false) {
  const filter = admin ? {} : {status:'Available'};
  if(v.q) { const re = new RegExp(escapeRegex(v.q),'i'); filter.$or = ['title','city','address'].map(k=>({[k]:re})); }
  if(v.city) filter.city = new RegExp('^'+escapeRegex(v.city)+'$','i');
  for(const key of ['type','purpose']) if(v[key]) filter[key]=v[key];
  if(v.featured!==undefined) filter.featured=v.featured==='true';
  if(v.minPrice!==undefined||v.maxPrice!==undefined) {
    filter.price={};
    if(v.minPrice!==undefined) filter.price.$gte=v.minPrice;
    if(v.maxPrice!==undefined) filter.price.$lte=v.maxPrice;
  }
  const sort = v.sort==='priceAsc'?{price:1,_id:1}:v.sort==='priceDesc'?{price:-1,_id:1}:{createdAt:-1,_id:-1};
  return {filter,sort,skip:(v.page-1)*v.limit};
}
