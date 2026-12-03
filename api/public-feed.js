// Anonymous, allowlisted public read endpoints only. Never forward cookies or tokens.
const ORIGIN = 'https://narion-backend.onrender.com';
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control','no-store');
  if (req.method !== 'GET') { res.setHeader('Allow','GET'); return res.status(405).json({error:'Method not allowed'}); }
  const q = new URL(req.url,'https://narion.am').searchParams;
  const kind=q.get('kind'), page=q.get('page')||'1';
  if (!['catalog','map'].includes(kind)||!/^[1-9][0-9]{0,4}$/.test(page)||[...q.keys()].some(k=>!['kind','page'].includes(k))) return res.status(400).json({error:'Invalid request'});
  const path=kind==='map'?'/api/properties/map/':'/api/properties/?page='+page;
  try {
    const response=await fetch(ORIGIN+path,{headers:{Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(50000)});
    if(!response.ok)throw Error('Upstream unavailable');
    const data=await response.json();
    if(kind==='map'?!Array.isArray(data):!(Array.isArray(data)||Array.isArray(data?.results)))throw Error('Invalid upstream payload');
    res.setHeader('Cache-Control','public, max-age=0, must-revalidate');
    res.setHeader('Vercel-CDN-Cache-Control','public, s-maxage=12, stale-while-revalidate=45');
    return res.status(200).json(data);
  } catch { return res.status(503).json({error:'Public catalog temporarily unavailable'}); }
};
