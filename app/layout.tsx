import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Fraunces } from "next/font/google";
import "./globals.css";
import { AppState } from "@/lib/app-state";

// Same body font as the customer app; Fraunces is the display face for headlines.
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: "LocalButcher: fresh meat, never frozen",
  description: "Order chicken, mutton, seafood and eggs from butcher shops near you. Cut to order, delivered in the window you choose.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jakarta.variable} ${fraunces.variable} antialiased`}>
      <body>
        <noscript><style>{"[data-reveal],[data-hero]{opacity:1!important}[data-split]{visibility:visible!important}"}</style></noscript>
        <AppState>{children}</AppState>
      </body>
    </html>
  );
}
