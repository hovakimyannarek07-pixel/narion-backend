// Photo: Serouj Ourishian, Yerevan skyline at dawn, CC BY-SA 3.0.
// Source: https://commons.wikimedia.org/wiki/File:Yerevan_skyline_at_dawn.jpg
const PHOTO="https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Yerevan_skyline_at_dawn.jpg/1280px-Yerevan_skyline_at_dawn.jpg";
module.exports=async function(req,res){
 if(!['GET','HEAD'].includes(req.method)){res.setHeader('Allow','GET, HEAD');return res.status(405).end()}
 try{
  const r=await fetch(PHOTO,{headers:{Accept:'image/jpeg','User-Agent':'Narion.am social preview/1.0 (https://narion.am)'},signal:AbortSignal.timeout(10000)});
  if(!r.ok||!r.headers.get('content-type')?.startsWith('image/jpeg'))throw Error('Photo unavailable');
  const data=Buffer.from(await r.arrayBuffer());if(data.length>5000000||data.length<1000||data[0]!==255||data[1]!==216)throw Error('Unexpected photo');
  res.setHeader('Content-Type','image/jpeg');res.setHeader('Content-Length',data.length);
  res.setHeader('Cache-Control','public, max-age=3600');res.setHeader('Vercel-CDN-Cache-Control','public, s-maxage=86400, stale-while-revalidate=604800');
  res.setHeader('Link','<https://creativecommons.org/licenses/by-sa/3.0/>; rel="license"');
  return req.method==='HEAD'?res.status(200).end():res.status(200).end(data);
 }catch{res.setHeader('Cache-Control','no-store');res.setHeader('Location',PHOTO);return res.status(302).end()}
};
