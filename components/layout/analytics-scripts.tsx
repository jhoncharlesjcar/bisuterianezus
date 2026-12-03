'use client'
// components/layout/analytics-scripts.tsx
// Dynamically injects tracking pixels (GA, GTM, FB Pixel) based on StudioConfig settings

import React from 'react'
import Script from 'next/script'
import { useStudioConfig } from '@/features/studio/components/shell/studio-preview-provider'
import { useCookieConsent } from '@/lib/cookie-consent'

export function AnalyticsScripts() {
  const { config, isPreview } = useStudioConfig()
  const consent = useCookieConsent()
  const tracking = config.analytics

  if (!tracking || !tracking.enabled) return null
  // Pixels only run after the visitor accepts, and never inside the Studio preview (it would count the admin)
  if (consent !== 'accepted' || isPreview) return null

  // Ensure tracking IDs only contain alphanumeric characters and hyphens to prevent XSS
  const isValidId = (id: string | undefined | null) => {
    return id && /^[a-zA-Z0-9-_]+$/.test(id);
  }

  return (
    <>
      {/* Google Analytics (gtag.js) */}
      {isValidId(tracking.googleAnalyticsId) && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${tracking.googleAnalyticsId}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${tracking.googleAnalyticsId}', {
                page_path: window.location.pathname,
              });
            `}
          </Script>
        </>
      )}

      {/* Google Tag Manager (GTM) */}
      {isValidId(tracking.googleTagManagerId) && (
        <Script id="google-tag-manager" strategy="afterInteractive">
          {`
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','${tracking.googleTagManagerId}');
          `}
        </Script>
      )}

      {/* Facebook Pixel */}
      {isValidId(tracking.facebookPixelId) && (
        <Script id="facebook-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${tracking.facebookPixelId}');
            fbq('track', 'PageView');
          `}
        </Script>
      )}

      {/* TikTok Pixel */}
      {isValidId(tracking.tiktokPixelId) && (
        <Script id="tiktok-pixel" strategy="afterInteractive">
          {`
            !function (w, d, t) {
              w.TiktokSdkObject = t;
              var ttq = w[t] = w[t] || [];
              ttq.methods = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready", "alias", "group", "enableCookie", "disableCookie"];
              ttq.setAndDefer = function (t, e) {
                t[e] = function () {
                  t.push([e].concat(Array.prototype.slice.call(arguments, 0)))
                }
              };
              for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]);
              ttq.instance = function (t) {
                for (var e = ttq._i[t] || [], n = 0; n < ttq.methods.length; n++) ttq.setAndDefer(e, ttq.methods[n]);
                return e
              };
              ttq._t = {};
              ttq._i = {};
              ttq._o = [t];
              ttq.load = function (e, n) {
                var o = "https://analytics.tiktok.com/i18n/pixel/events.js";
                ttq._i[e] = [];
                ttq._i[e]._u = o;
                var t = d.createElement("script");
                t.type = "text/javascript";
                t.async = !0;
                t.src = o;
                var a = d.getElementsByTagName("script")[0];
                a.parentNode.insertBefore(t, a)
              };
              ttq.load('${tracking.tiktokPixelId}');
              ttq.page();
            }(window, document, 'ttq');
          `}
        </Script>
      )}

      {/* Hotjar */}
      {isValidId(tracking.hotjarId?.toString()) && (
        <Script id="hotjar" strategy="afterInteractive">
          {`
            (function(h,o,t,j,a,r){
                h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};
                h._hjSettings={hjid:${tracking.hotjarId},hjsv:6};
                a=o.getElementsByTagName('head')[0];
                r=o.createElement('script');r.async=1;
                r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;
                a.appendChild(r);
            })(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');
          `}
        </Script>
      )}
    </>
  )
}
