import '../css/app.css';
import './bootstrap';

import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from './Components/ErrorBoundary';
import { trackPageView, trackViewContent } from './lib/tracking';

const appName = import.meta.env.VITE_APP_NAME || 'DevCenterPoint';

// The server-rendered <title inertia> already carries the CMS site title. Inertia
// derives its default title from `titleCallback('')`, so mirroring the existing
// title here keeps that element intact instead of replacing it with a bare
// app-name suffix.
const initialDocumentTitle =
    typeof document !== 'undefined'
        ? document.querySelector('title[inertia]')?.textContent?.trim() ?? ''
        : '';

let hasTrackedInitialLoad = false;

router.on('navigate', (event) => {
    // Skip the very first navigate fired during initial hydration because
    // app.blade.php already emits the initial PageView / page_view.
    if (!hasTrackedInitialLoad) {
        hasTrackedInitialLoad = true;
        return;
    }

    const url = event.detail.page.url || '/';
    if (
        url.startsWith('/admin') ||
        url.startsWith('/super-admin') ||
        url.startsWith('/dashboard') ||
        url.startsWith('/profile')
    ) {
        return;
    }

    // Defer slightly so <Head> updates document.title before reading it
    window.setTimeout(() => {
        trackPageView(url, document.title);

        if (url.startsWith('/work/') || url.startsWith('/services/') || url.startsWith('/solutions/') || url.startsWith('/blog/')) {
            const segments = url.split('?')[0].split('/').filter(Boolean);
            const category = segments[0] || 'page';
            const slug = segments[1] || category;
            trackViewContent({
                contentName: document.title || slug,
                contentCategory: category,
                contentId: slug,
            });
        }
    }, 50);
});

createInertiaApp({
    title: (title) =>
        title
            ? title.includes(appName)
                ? title
                : `${title} - ${appName}`
            : initialDocumentTitle,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob('./Pages/**/*.tsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <ErrorBoundary>
                <App {...props} />
            </ErrorBoundary>,
        );
    },
    progress: {
        color: '#4B5563',
    },
});
