"use client";
import Script from "next/script";
import { META_PIXEL_ID } from "@/app/lib/meta";

// Pixel de marketing GLOBAL do cliente (todas as páginas de todos os resorts). ID público — pode ficar no código.
// O evento Lead é disparado nos cliques de WhatsApp (balão e envio da reserva); server-side (CAPI) em app/server/capi.ts.
export function MetaPixel() {
  return (
    <>
      <Script id="meta-pixel-global" strategy="afterInteractive">{`
        !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
        fbq('init','${META_PIXEL_ID}');fbq('track','PageView');
      `}</Script>
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img height="1" width="1" alt="" style={{ display: "none" }} src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`} />
      </noscript>
    </>
  );
}
