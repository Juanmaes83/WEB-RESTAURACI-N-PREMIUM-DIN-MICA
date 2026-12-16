/* Dominio y hosting · fase 0: cada dominio de cliente muestra su web publicada (ver server/site-host.mjs).
   Solo actúa en la portada y está apagado salvo SITE_HOSTS_ENABLED=1. La plataforma y *.vercel.app no se tocan. */
import {siteRewrite} from './server/site-host.mjs';

export const config={matcher:['/','/index.html']};

export default function middleware(request){
  return siteRewrite(request);
}
