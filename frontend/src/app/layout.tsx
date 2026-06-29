import type { Metadata } from "next";
import { ToastProvider } from "@/components/Toast";
import "./globals.css";

export const metadata: Metadata = {
  title: "ThreadCounty | AI Textile Analysis Platform",
  description: "Next-generation computer vision and AI-powered quality scanning for textile manufacturers, weave testing, defect diagnostics, and fabric cataloging.",
  keywords: ["textile AI", "fabric scanner", "thread density calculator", "textile defect detection", "thread county"],
  authors: [{ name: "ThreadCounty Team" }],
  icons: {
    icon: "/favicon.ico",
  },
  manifest: "/manifest.json"
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full bg-[#060b13] antialiased">
      <body className="min-h-full flex flex-col font-sans text-slate-100 bg-[#060b13] overflow-x-hidden selection:bg-emerald-500/20 selection:text-emerald-300">
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
