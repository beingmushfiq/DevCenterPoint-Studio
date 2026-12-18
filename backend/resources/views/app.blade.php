@php
    // Only tracking/analytics scripts are injected here. Every other head tag —
    // title, description, canonical, Open Graph, Twitter and JSON-LD — is owned
    // by the Inertia <Head> component (resources/js/Components/SEOHead.tsx).
    $trackingConfig = app(\App\Services\Tracking\TrackingConfig::class);
    $shouldTrack = $trackingConfig->shouldTrackRequest(request());
    $publicTracking = $shouldTrack
        ? $trackingConfig->getPublicConfig()
        : [
            'meta_pixel_enabled' => false,
            'meta_pixel_id' => '',
            'meta_pixel_track_spa_pageview' => false,
            'ga4_enabled' => false,
            'ga4_measurement_id' => '',
            'gtm_enabled' => false,
            'gtm_container_id' => '',
            'cookie_consent_enabled' => false,
        ];

    $headScripts = $shouldTrack ? $trackingConfig->getEnabledCustomScripts('head') : [];
    $bodyStartScripts = $shouldTrack ? $trackingConfig->getEnabledCustomScripts('body_start') : [];
    $bodyEndScripts = $shouldTrack ? $trackingConfig->getEnabledCustomScripts('body_end') : [];
@endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="scroll-smooth overflow-x-hidden w-full max-w-full">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <link rel="icon" type="image/png" href="/favicon-smoked.png">
        <link rel="icon" type="image/svg+xml" href="/favicon.svg">
        <link rel="icon" type="image/x-icon" href="/favicon.ico">
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">

        <!-- Discovery Links (RSS, LLMs Context, Sitemap) -->
        <link rel="alternate" type="application/rss+xml" title="DevCenterPoint Blog RSS" href="/feed.xml">
        <link rel="alternate" type="text/plain" title="DevCenterPoint LLMs Context" href="/llms.txt">
        <link rel="sitemap" type="application/xml" title="Sitemap" href="/sitemap.xml">

        <!-- Geo / Local Intent (GEO) -->
        <meta name="geo.region" content="BD-13">
        <meta name="geo.placename" content="Dhaka, Bangladesh">
        <meta name="geo.position" content="23.8103;90.4125">
        <meta name="ICBM" content="23.8103, 90.4125">

        <meta name="theme-color" content="#FFFFFF" media="(prefers-color-scheme: light)">
        <meta name="theme-color" content="#000F26" media="(prefers-color-scheme: dark)">

        <!-- Instant Pre-Hydration Theme Script (Light Mode Default) — prevents theme flash -->
        <script>
            (function () {
                try {
                    var saved = localStorage.getItem('dcp_theme');
                    var isDark = saved === 'dark';
                    if (isDark) {
                        document.documentElement.classList.add('dark');
                        document.documentElement.classList.remove('light');
                    } else {
                        document.documentElement.classList.remove('dark');
                        document.documentElement.classList.add('light');
                    }
                } catch (e) {}
            })();
        </script>

        <!-- Fonts are self-hosted via Fontsource and bundled by Vite
             (see resources/css/app.css), so no third-party stylesheet is
             requested here. -->

        @if ($shouldTrack)
            <script>
                window.__dcpTrackingConfig = @json($publicTracking);
                window.__dcpConsentState = (function () {
                    try {
                        var match = document.cookie.match(/(?:^|; )dcp_consent=([^;]*)/);
                        if (match && match[1]) return decodeURIComponent(match[1]);
                        return localStorage.getItem('dcp_consent') || '';
                    } catch (e) {
                        return '';
                    }
                })();
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                @if ($publicTracking['cookie_consent_enabled'])
                (function () {
                    var granted = window.__dcpConsentState === 'granted';
                    var mode = granted ? 'granted' : 'denied';
                    gtag('consent', 'default', {
                        'ad_storage': mode,
                        'analytics_storage': mode,
                        'ad_user_data': mode,
                        'ad_personalization': mode,
                        'wait_for_update': 500
                    });
                })();
                @endif
            </script>

            @if ($publicTracking['gtm_enabled'] && $publicTracking['gtm_container_id'] !== '')
                <!-- Google Tag Manager -->
                <script>
                    (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                    new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                    j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                    'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                    })(window,document,'script','dataLayer',@json($publicTracking['gtm_container_id']));
                </script>
                <!-- End Google Tag Manager -->
            @endif

            @if ($publicTracking['ga4_enabled'] && $publicTracking['ga4_measurement_id'] !== '')
                <!-- Google Analytics 4 -->
                <script async src="https://www.googletagmanager.com/gtag/js?id={{ urlencode($publicTracking['ga4_measurement_id']) }}"></script>
                <script>
                    window.dataLayer = window.dataLayer || [];
                    function gtag(){dataLayer.push(arguments);}
                    gtag('js', new Date());
                    gtag('config', @json($publicTracking['ga4_measurement_id']), {
                        send_page_view: true
                    });
                </script>
                <!-- End Google Analytics 4 -->
            @endif

            @if ($publicTracking['meta_pixel_enabled'] && $publicTracking['meta_pixel_id'] !== '')
                <!-- Meta Pixel Code -->
                <script>
                    !function(f,b,e,v,n,t,s)
                    {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                    n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                    if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                    n.queue=[];t=b.createElement(e);t.async=!0;
                    t.src=v;s=b.getElementsByTagName(e)[0];
                    s.parentNode.insertBefore(t,s)}(window, document,'script',
                    'https://connect.facebook.net/en_US/fbevents.js');
                    @if ($publicTracking['cookie_consent_enabled'])
                    if (window.__dcpConsentState !== 'granted') {
                        fbq('consent', 'revoke');
                    } else {
                        fbq('consent', 'grant');
                    }
                    @endif
                    fbq('init', @json($publicTracking['meta_pixel_id']));
                    fbq('track', 'PageView');
                </script>
                <!-- End Meta Pixel Code -->
            @endif

            @foreach ($headScripts as $script)
                <!-- Custom Head Script: {{ $script['name'] }} -->
                {!! $script['code'] !!}
            @endforeach
        @else
            <script>
                window.__dcpTrackingConfig = { excluded: true };
            </script>
        @endif

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        {{-- Only the entry is referenced: pages are resolved at runtime by
             app.tsx via import.meta.glob, so a per-page manifest lookup is both
             redundant and fragile (a page whose chunk is hoisted into a shared
             chunk disappears from the manifest and makes @vite abort with a 500). --}}
        @vite(['resources/js/app.tsx'])
        @inertiaHead
    </head>
    <body class="bg-white text-[#19232D] dark:bg-[#000F26] dark:text-[#E9E3D8] antialiased selection:bg-[#2E4AF9] selection:text-white font-sans overflow-x-hidden w-full max-w-full min-h-screen">
        @if ($shouldTrack)
            @if ($publicTracking['gtm_enabled'] && $publicTracking['gtm_container_id'] !== '')
                <noscript><iframe src="https://www.googletagmanager.com/ns.html?id={{ urlencode($publicTracking['gtm_container_id']) }}"
                height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
            @endif
            @if ($publicTracking['meta_pixel_enabled'] && $publicTracking['meta_pixel_id'] !== '')
                <noscript><img height="1" width="1" style="display:none"
                src="https://www.facebook.com/tr?id={{ urlencode($publicTracking['meta_pixel_id']) }}&ev=PageView&noscript=1"
                alt="" /></noscript>
            @endif
            @foreach ($bodyStartScripts as $script)
                <!-- Custom Body Start Script: {{ $script['name'] }} -->
                {!! $script['code'] !!}
            @endforeach
        @endif

        @inertia

        @if ($shouldTrack)
            @foreach ($bodyEndScripts as $script)
                <!-- Custom Body End Script: {{ $script['name'] }} -->
                {!! $script['code'] !!}
            @endforeach
        @endif
    </body>
</html>
