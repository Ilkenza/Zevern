import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";
import { siteUrl } from "@/lib/env";
import { RegisterSW } from "@/components/shell/RegisterSW";

/*
  The faces live in the repository, not on Google's servers.

  `next/font/google` downloads every face during the build, so a build is only as
  reliable as that download: when Vercel's builder could not reach the font host, the
  preview failed with "Can't resolve '@vercel/turbopack-next/internal/font/google/font'"
  — twice in a row, on a commit that had not touched a font. The files below are the
  same Google Fonts, cut once and checked in, so the build needs nothing from outside.

  How they were cut, so it can be done again: the variable TTFs from github.com/google/fonts,
  the weight axis narrowed to the weights used (fontTools varLib.instancer), Bricolage's
  optical-size and width axes pinned to their defaults (opsz 96, wdth 100 — the instance
  Google serves when only weights are asked for), then subset to Latin and Latin
  Extended with pyftsubset as woff2. Latin Extended is not optional here: č ć š ž đ are
  in it, and contracts and receipts are written in Serbian.
*/
const bricolage = localFont({
  variable: "--font-bricolage",
  src: "./fonts/bricolage-grotesque.woff2",
  weight: "500 800",
  display: "swap",
});

const manrope = localFont({
  variable: "--font-manrope",
  // 300 exists for one thing: the masthead, where the month is set light and wide.
  src: "./fonts/manrope.woff2",
  weight: "300 800",
  display: "swap",
});

const splineMono = localFont({
  variable: "--font-spline-mono",
  src: "./fonts/spline-sans-mono.woff2",
  weight: "400 600",
  display: "swap",
});

/*
  One weight, for one thing: the hollow numeral in the masthead.

  A stroked glyph is only as good as its contours, and the three faces above all draw a 1
  the same way — a stem with a slab foot laid across it as a second shape. Outlined at
  ninety pixels the seam where the two meet is drawn too, so the numeral comes apart into
  a stick and a bar. Poppins draws every digit as one closed contour, the 1 with no foot
  at all, which is the only reason the mark can be hollow.

  It sets nothing else in the app, and no page but the Private overview has a glyph in it,
  so the file is fetched on that page and nowhere else.
*/
const poppins = localFont({
  variable: "--font-poppins",
  src: "./fonts/poppins-600.woff2",
  weight: "600",
  display: "swap",
  // Not preloaded, so the file is fetched only where the numeral is drawn.
  preload: false,
});

const TITLE = "Zevern — one workspace for a freelance web designer";
const DESCRIPTION =
  "Everything between finding a client and getting paid, in one place. Leads, quotes, projects, invoices, clients, tasks, an SEO check and your toolbox — for one person working alone.";

/**
 * `metadataBase` is what turns the relative `opengraph-image` into the absolute URL a
 * link preview needs, so every card in every chat app depends on it resolving to the
 * real host. `title.template` gives the pages that set one a suffix without repeating
 * the brand, and the app pages themselves stay `noindex` — they are behind a session
 * and their paths carry row ids.
 */
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: TITLE, template: "%s · Zevern" },
  description: DESCRIPTION,
  applicationName: "Zevern",
  keywords: [
    "freelance",
    "web designer",
    "invoicing",
    "quotes",
    "leads",
    "client management",
    "solo business",
  ],
  openGraph: {
    type: "website",
    siteName: "Zevern",
    title: TITLE,
    description: DESCRIPTION,
    url: "/",
    locale: "en_GB",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
  /*
    iOS reads none of the web manifest for this. Without these it launches an installed
    app in a Safari window with a URL bar, which is the one thing installing was for.
  */
  appleWebApp: {
    capable: true,
    title: "Zevern",
    /* The status bar sits over the page, and the page is already dark under it. */
    statusBarStyle: "black-translucent",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  alternates: { canonical: "/" },
};

/** The app is dark and only dark, so the browser chrome should be told rather than guess. */
export const viewport: Viewport = {
  themeColor: "#14161b",
  colorScheme: "dark",
  /*
    Installed on a phone, the app owns the whole screen — including the strip behind the
    notch and the one over the home indicator. `cover` is what hands those to the page;
    without it the browser letterboxes the app between two bars of its own colour, which
    on a dark app reads as a rendering fault. What the app then does with that space is
    `env(safe-area-inset-*)`, which the panels and the bottom bar already use.
  */
  viewportFit: "cover",
  /* A money form is typed into. Zoom stays available; the page just does not jump. */
  initialScale: 1,
  width: "device-width",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bricolage.variable} ${manrope.variable} ${splineMono.variable} ${poppins.variable} h-full`}
    >
      <body suppressHydrationWarning className="min-h-full">
        {/* Makes the home-screen icon open into the app rather than into a white page. */}
        <RegisterSW />
        {/*
          Dev only: paint the chosen button treatment before anything renders.

          The picker itself is a React component, which means it cannot set the attribute
          until after hydration — long enough for every button on the page to flash its
          default first, and for the whole thing to look broken if the shell has not been
          recompiled. A blocking inline script has no such problem: it runs before paint,
          reads the same key the picker writes, and puts `data-btn` on `<html>` where the
          stylesheet is already waiting for it.

          `suppressHydrationWarning` is already on `<html>` above, so the attribute this
          adds does not become a mismatch.

          Delete with `src/components/dev`.
        */}
        {process.env.NODE_ENV === "development" && (
          <Script id="zv-btn-theme" strategy="beforeInteractive">
            {"try{var t=localStorage.getItem('zv-btn-theme');if(t)document.documentElement.dataset.btn=t}catch(e){}"}
          </Script>
        )}
        {children}
      </body>
    </html>
  );
}
