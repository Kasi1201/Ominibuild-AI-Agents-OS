import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Omni Agent OS",
  description: "Next-Generation Multi-Model Agentic AI Operating System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="gemini-mesh-bg min-h-screen text-slate-900 dark:text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
