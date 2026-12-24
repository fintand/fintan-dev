import { useEffect, type ReactNode } from 'react'
import {
  Outlet,
  createRootRoute,
  HeadContent,
  Link,
  Scripts,
  useRouter,
} from '@tanstack/react-router'
import appCssInline from '../styles.css?inline'
import appCssUrl from '../styles.css?url'

const isDev = import.meta.env.DEV

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'color-scheme', content: 'light dark' },
    ],
    links: [
      ...(isDev ? [{ rel: 'stylesheet', href: appCssUrl }] : []),
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
    ],
    styles: isDev ? [] : [{ children: appCssInline }],
  }),
  component: RootComponent,
  notFoundComponent: NotFound,
})

// A client-side page change leaves focus on the body, so screen readers say
// nothing. Moving focus to the new page's main element mimics a page load.
function useFocusOnNavigation() {
  const router = useRouter()

  useEffect(
    () =>
      router.subscribe('onRendered', ({ fromLocation, toLocation, pathChanged }) => {
        if (!fromLocation || !pathChanged || toLocation.hash) return
        const main = document.querySelector('main')
        if (!main) return
        main.tabIndex = -1
        main.focus({ preventScroll: true })
      }),
    [router],
  )
}

function RootComponent() {
  useFocusOnNavigation()

  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  )
}

// Sets its own title because no route head runs for an unknown URL.
function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-6 py-20 leading-relaxed sm:py-28">
      <title>Page not found · Fintan Dunleavy</title>
      <h1 className="font-semibold text-neutral-950 dark:text-neutral-50">
        Page not found
      </h1>
      <p className="text-neutral-500 dark:text-neutral-400">
        There&rsquo;s nothing at this address.
      </p>
      <p className="mt-8 text-neutral-500 dark:text-neutral-400">
        <Link
          to="/"
          className="underline decoration-neutral-500 underline-offset-4 transition-colors hover:text-neutral-950 hover:decoration-current dark:hover:text-neutral-50"
        >
          ← fintan.dev
        </Link>
      </p>
    </main>
  )
}

const personJsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Fintan Dunleavy',
  jobTitle: 'Senior Software Engineer',
  worksFor: {
    '@type': 'Organization',
    name: 'Shutterstock',
    url: 'https://www.shutterstock.com',
  },
  url: 'https://www.fintan.dev',
  sameAs: ['https://github.com/fintand'],
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Dublin',
    addressCountry: 'IE',
  },
})

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: personJsonLd }}
        />
      </head>
      <body className="bg-white text-neutral-800 antialiased dark:bg-neutral-950 dark:text-neutral-300">
        {children}
        <Scripts />
      </body>
    </html>
  )
}
