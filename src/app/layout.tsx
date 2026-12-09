import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SiteNav } from "@/components/SiteNav";
import { Footer } from "@/components/Footer";
import { QuickExit } from "@/components/QuickExit";
import { SITE_URL } from "@/lib/config";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Quip · A quiet place to say what's heavy", template: "%s · Quip" },
  description: "Talk it out, share with people who get it, or just breathe. Anonymous, free for everyone, no ads.",
  
  openGraph: { title: "Quip", description: "A quiet place to say what's heavy.", type: "website" },
};

// Every page shows the visitor's sign-in state, so render per request.
export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf8f3" },
    { media: "(prefers-color-scheme: dark)", color: "#17141f" },
  ],
};

// Applies saved comfort settings before paint so there's no flash.
const comfortScript = `(function(){try{var c=JSON.parse(localStorage.getItem('quip-comfort')||'{}');var d=document.documentElement;var t=c.theme||'system';if(t==='system'){var h=new Date().getHours();t=(matchMedia('(prefers-color-scheme: dark)').matches||h>=20||h<6)?'dusk':'day'}d.dataset.theme=t;if(c.text&&c.text!=='md')d.dataset.text=c.text;if(c.motion==='reduce')d.dataset.motion='reduce'}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <head>
        <script dangerouslySetInnerHTML={{ __html: comfortScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <a href="#main" className="skip">Skip to content</a>
        <SiteNav />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <QuickExit />
      </body>
    </html>
  );
}
