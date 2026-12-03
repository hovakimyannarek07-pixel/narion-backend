// A fixed, public share image, independent of the property database.
const PHOTO="https://images.pexels.com/photos/35863550/pexels-photo-35863550.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=630";
module.exports=async function(req,res){
  if(!['GET','HEAD'].includes(req.method)){res.setHeader('Allow','GET, HEAD');return res.status(405).end()}
  try{
    const r=await fetch(PHOTO,{headers:{Accept:'image/jpeg'},signal:AbortSignal.timeout(10000)});
    if(!r.ok||!r.headers.get('content-type')?.startsWith('image/jpeg'))throw Error('Photo unavailable');
    const data=Buffer.from(await r.arrayBuffer());
    if(data.length>3000000||data.length<1000||data[0]!==255||data[1]!==216)throw Error('Unexpected image');
    res.setHeader('Content-Type','image/jpeg');
    res.setHeader('Content-Length',data.length);
    res.setHeader('Cache-Control','public, max-age=3600');
    res.setHeader('Vercel-CDN-Cache-Control','public, s-maxage=86400, stale-while-revalidate=604800');
    return req.method==='HEAD'?res.status(200).end():res.status(200).end(data);
  }catch{
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Location',PHOTO);
    return res.status(302).end();
  }
};
