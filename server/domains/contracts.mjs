// Solo interpretación de respuestas. No se envían peticiones ni se leen claves.
export function checkDonDominio(host,reply){
  const domains=reply?.responseData?.domains;
  if(!host||reply?.action!=='domain/check'||reply.success!==true||reply.errorCode!==0||
     !Array.isArray(domains)||domains.length!==1)return 'unknown';
  const d=domains[0];
  if(d?.name!==host||d.punycode!==host||d.tld!==host.split('.').at(-1))return 'unknown';
  if(d.premium===true)return 'premium';
  if(d.available===false)return 'taken';
  return d.available===true&&d.premium===false?'free':'unknown';
}

export function checkVercel(host,projectId,reply){
  if(!host||!projectId||reply?.error||reply?.name!==host||reply.projectId!==projectId)return 'unknown';
  // La asociación no confirma SSL ni implica publicación.
  if(reply.verified===false)return 'verification-required';
  return reply.verified===true?'verified':'unknown';
}
