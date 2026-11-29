import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import appCss from "../styles.css?url";
import { TITLE_SIZES, TITLE_SRCSET, asset } from "@/lib/vn/assets";

const APP_NAME = "Абсолютный МЭТЧ";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content:
          "width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content",
      },
      { title: APP_NAME },
      { name: "theme-color", content: "#16110e" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: APP_NAME },
      { name: "format-detection", content: "telephone=no" },
      {
        name: "description",
        content: "Визуальная новелла об Ире и Саше: Tesla стала Тепслой, родные в Минске, Дима в Барановичах.",
      },
      { property: "og:title", content: APP_NAME },
      {
        property: "og:description",
        content: "Визуальная новелла об Ире и Саше: Tesla стала Тепслой, родные в Минске, Дима в Барановичах.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://clsasa.ru/match/" },
      { property: "og:image", content: "https://clsasa.ru/match/og.jpg" },
    ],
    links: [
      { rel: "canonical", href: "https://clsasa.ru/match/" },
      { rel: "icon", href: asset("favicon.ico"), sizes: "48x48" },
      { rel: "icon", type: "image/svg+xml", href: asset("favicon.svg") },
      { rel: "apple-touch-icon", href: asset("apple-touch-icon.png") },
      { rel: "manifest", href: asset("site.webmanifest") },
      { rel: "stylesheet", href: appCss },
      // Титул это первый экран: тянем ту же картинку, что выберет <picture>.
      { rel: "preload", as: "image", type: "image/avif", imageSrcSet: TITLE_SRCSET.avif, imageSizes: TITLE_SIZES },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Manrope:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  component: () => (
    <html lang="ru" suppressHydrationWarning className="antialiased">
      <head>
        <HeadContent />
      </head>
      <body>
        <PreviewHostBridge />
        <AuthProvider>
          <Outlet />
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  ),
});
