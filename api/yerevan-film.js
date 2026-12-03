// Resolve Pexels' official public download link to the CDN without proxying large media.
// Only HTTPS destinations under Pexels' own domains are accepted.
const SOURCE='https://www.pexels.com/download/video/16209386/';
module.exports=async function(req,res){
 if(!['GET','HEAD'].includes(req.method)){res.setHeader('Allow','GET, HEAD');return res.status(405).end()}
 try{
  let url=new URL(SOURCE);
  for(let i=0;i<5;i++){
   if(url.protocol!=='https:'||!(url.hostname==='pexels.com'||url.hostname.endsWith('.pexels.com')))throw Error('Unexpected destination');
   const r=await fetch(url,{method:'GET',headers:{Range:'bytes=0-1023',Accept:'video/mp4,video/*;q=0.9,*/*;q=0.1'},redirect:'manual',signal:AbortSignal.timeout(7000)});
   const type=r.headers.get('content-type')||'';
   if(r.status>=300&&r.status<400&&r.headers.get('location')){url=new URL(r.headers.get('location'),url);await r.body?.cancel();continue}
   await r.body?.cancel();
   if(r.ok&&type.startsWith('video/')){res.setHeader('Location',url.href);res.setHeader('Cache-Control','public, max-age=600');return res.status(302).end()}
   throw Error('Media response '+r.status+' '+type)
  }
  throw Error('Too many redirects')
 }catch(e){console.error('Yerevan video:',e.message);res.setHeader('Cache-Control','no-store');return res.status(503).json({error:'Film source unavailable'})}
};
