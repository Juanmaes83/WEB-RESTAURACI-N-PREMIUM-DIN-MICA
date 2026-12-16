/* Web Push sin dependencias (Vercel sin package.json): firma VAPID (RFC 8292, ES256) y cifrado aes128gcm
   (RFC 8291) con node:crypto. Claves en VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY (base64url, P-256). */
import {createECDH,createSign,createCipheriv,createHmac,randomBytes,createPrivateKey} from 'node:crypto';

const b64u=b=>Buffer.from(b).toString('base64url');
const fromB64u=s=>Buffer.from(String(s),'base64url');
const hkdf=(salt,ikm,info,len)=>{const prk=createHmac('sha256',salt).update(ikm).digest();return createHmac('sha256',prk).update(Buffer.concat([info,Buffer.from([1])])).digest().subarray(0,len)};

export function generateVapid(){const e=createECDH('prime256v1');e.generateKeys();return {publicKey:b64u(e.getPublicKey()),privateKey:b64u(e.getPrivateKey())}}

function vapidJwt({audience,subject,publicKey,privateKey,now=Date.now()}){
  const pub=fromB64u(publicKey);
  const jwk={kty:'EC',crv:'P-256',d:privateKey,x:b64u(pub.subarray(1,33)),y:b64u(pub.subarray(33,65))};
  const head=b64u(JSON.stringify({typ:'JWT',alg:'ES256'})),body=b64u(JSON.stringify({aud:audience,exp:Math.floor(now/1000)+12*3600,sub:subject}));
  const sig=createSign('SHA256').update(head+'.'+body).sign({key:createPrivateKey({key:jwk,format:'jwk'}),dsaEncoding:'ieee-p1363'});
  return head+'.'+body+'.'+b64u(sig);
}

/* cifra el mensaje para la suscripción (keys.p256dh, keys.auth) */
export function encrypt(payload,{p256dh,auth}){
  const ua=fromB64u(p256dh),authSecret=fromB64u(auth);
  const as=createECDH('prime256v1');as.generateKeys();const asPub=as.getPublicKey();
  const shared=as.computeSecret(ua);
  const ikm=hkdf(authSecret,shared,Buffer.concat([Buffer.from('WebPush: info\0'),ua,asPub]),32);
  const salt=randomBytes(16);
  const cek=hkdf(salt,ikm,Buffer.from('Content-Encoding: aes128gcm\0'),16),nonce=hkdf(salt,ikm,Buffer.from('Content-Encoding: nonce\0'),12);
  const c=createCipheriv('aes-128-gcm',cek,nonce);
  const body=Buffer.concat([c.update(Buffer.concat([Buffer.from(payload),Buffer.from([2])])),c.final(),c.getAuthTag()]);
  const rs=Buffer.alloc(4);rs.writeUInt32BE(4096);
  return Buffer.concat([salt,rs,Buffer.from([asPub.length]),asPub,body]);
}

export function pushClient({publicKey,privateKey,subject='mailto:avisos@restaurant-studio.invalid',fetchImpl=globalThis.fetch}){
  return async(subscription,message)=>{
    if(!publicKey||!privateKey)return {ok:false,reason:'push-off'};
    const url=new URL(subscription.endpoint);
    if(url.protocol!=='https:')return {ok:false,reason:'endpoint'};
    const jwt=vapidJwt({audience:url.origin,subject,publicKey,privateKey});
    const r=await fetchImpl(subscription.endpoint,{method:'POST',headers:{TTL:'3600',Urgency:'high','Content-Encoding':'aes128gcm',
      'Content-Type':'application/octet-stream',Authorization:`vapid t=${jwt}, k=${publicKey}`},body:encrypt(JSON.stringify(message),subscription.keys)});
    return r.status>=200&&r.status<300?{ok:true}:{ok:false,reason:'push-'+r.status,gone:r.status===404||r.status===410};
  };
}
