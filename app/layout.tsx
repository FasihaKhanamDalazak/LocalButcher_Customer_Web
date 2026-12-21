import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppState } from "@/lib/app-state";

// The customer app's font, used for everything.
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: "LocalButcher: Fresh Meat, From Butcher to Kitchen, Never Frozen",
  description: "Fresh meat from butcher to kitchen, never frozen. Order chicken, mutton, seafood and eggs from butcher shops near you, delivered in the window you choose.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jakarta.variable} antialiased`}>
      <body>
        <noscript><style>{"[data-reveal],[data-hero]{opacity:1!important}[data-split]{visibility:visible!important}"}</style></noscript>
        <AppState>{children}</AppState>
      </body>
    </html>
  );
}
