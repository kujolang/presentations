import assert from 'node:assert/strict';
const [target,mode]=process.argv.slice(2);
if(!target||process.argv.length>4||(mode&&mode!=='--private'))throw Error('Usage: node scripts/verify-host.mjs https://host/deck/ [--private]');
const base=new URL(target);
if(!['http:','https:'].includes(base.protocol)||base.username||base.password||base.search||base.hash||!base.pathname.endsWith('/'))throw Error('Use an HTTP(S) deck URL ending in /, without credentials, query or fragment');
const privateCheck=mode==='--private';
if(privateCheck&&base.protocol!=='https:'&&!['127.0.0.1','[::1]','localhost'].includes(base.hostname))
 throw Error('Private host verification requires HTTPS or a local loopback fixture');
const authorization=privateCheck?process.env.PRESENTATION_AUTHORIZATION:'';
if(privateCheck&&!authorization)throw Error('Provide PRESENTATION_AUTHORIZATION through the environment; it is never written to the report');
const request=async(url,headers={})=>{
 const response=await fetch(url,{headers,redirect:'manual',signal:AbortSignal.timeout(10000)});
 // Verification only inspects headers. Release the transport without buffering bodies.
 await response.body?.cancel();
 return response;
};
const results=[];
for(const [path,type] of [['1/','text/html'],['reading/','text/html'],['print/','text/html'],['assets/presentation/viewer.js','javascript'],['assets/presentation/presentation.css','text/css']]){
 const url=new URL(path,base);
 if(privateCheck){
  const denied=await request(url);
  assert([401,403].includes(denied.status),`${path}: unauthenticated access must return 401/403 (redirect-based login needs manual browser verification)`);
 }
 const response=await request(url,authorization?{Authorization:authorization}:{});
 assert.equal(response.status,200,`${path}: direct URL failed`);
 assert(response.headers.get('content-type')?.includes(type),`${path}: incorrect MIME type`);
 assert.equal(response.headers.get('x-content-type-options'),'nosniff',`${path}: missing nosniff`);
 const cache=response.headers.get('cache-control')||'';
 const directives=cache.toLowerCase().split(',').map(value=>value.trim());
 if(privateCheck)assert(!directives.some(value=>value==='public'||value.startsWith('s-maxage=')),path+': private responses must prohibit shared caching');
 assert(directives.some(value=>value==='no-cache'||value==='no-store'||/^max-age=(?:0|[1-9]\d{0,2})$/.test(value)),`${path}: use revalidation or a short cache lifetime`);
 if(type==='text/html')assert(response.headers.get('content-security-policy'),`${path}: missing enforced CSP`);
 results.push({path,status:response.status,type:response.headers.get('content-type'),cache});
}
console.log(JSON.stringify({host:base.href,private:privateCheck,checks:results},null,2));
