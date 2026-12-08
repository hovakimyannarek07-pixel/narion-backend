const { mkdir, writeFile } = require('node:fs/promises');
const ORIGIN = 'https://narion-backend.onrender.com';
const catalogFields = 'id title title_hy title_ru title_en district_name city_name address price currency area_sqm rooms bedrooms bathrooms listing_type market_type property_type is_featured has_video primary_image preview_images'.split(' ');
const mapFields = 'id latitude longitude title title_hy title_ru title_en price currency area_sqm market_type primary_image'.split(' ');
function select(item, fields) {
  if (!item || !Number.isSafeInteger(item.id) || item.id < 1) throw Error('Invalid public ID');
  return Object.fromEntries(fields.filter(key => Object.hasOwn(item, key)).map(key => [key,item[key]]));
}
async function read(path) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(ORIGIN + path, { headers:{Accept:'application/json'}, redirect:'error', signal:AbortSignal.timeout(70000) });
      if (!response.ok) throw Error('Upstream HTTP ' + response.status);
      return await response.json();
    } catch (e) { if (attempt) throw e; }
  }
}
async function catalog() {
  const unique=new Map();
  const visited=new Set();
  let next=ORIGIN+'/api/properties/?page=1';
  while(next){
    const u=new URL(next,ORIGIN);
    const page=u.searchParams.get('page') ?? '1';
    if(u.origin!==ORIGIN||u.pathname!=='/api/properties/'||!/^[1-9][0-9]{0,4}$/.test(page)||visited.has(page)||visited.size>=100) throw Error('Invalid catalog pagination');
    visited.add(page);
    const source=await read('/api/properties/?page='+page);
    const items=Array.isArray(source)?source:source?.results;
    if(!Array.isArray(items))throw Error('Invalid catalog');
    for(const p of items)unique.set(p.id,select(p,catalogFields));
    next=Array.isArray(source)?null:source.next;
  }
  return [...unique.values()];
}
async function build(){
  const [listings, points]=await Promise.all([catalog(),read('/api/properties/map/')]);
  if(!Array.isArray(points))throw Error('Invalid map');
  const map=points.map(p=>select(p,mapFields));
  const ids=new Set(listings.map(p=>p.id));
  if(map.some(p=>!ids.has(p.id)))throw Error('Catalog and map contain different records');
  await mkdir('catalog-dist',{recursive:true});
  await writeFile('catalog-dist/catalog-snapshot.json',JSON.stringify({at:Date.now(),catalog:listings,map}));
  console.log('Public snapshot:',listings.length,'catalog properties;',map.length,'map points');
}
build().catch(err=>{console.error(err.message);process.exitCode=1});
