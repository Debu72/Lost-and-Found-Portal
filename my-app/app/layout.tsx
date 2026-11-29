import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { TouchFeedback } from "@/components/touch-feedback";
import { AiAssistant } from "@/components/ai-assistant";
import "./globals.css";

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "FindIt — Enterprise Campus Recovery Portal",
  description:
    "Track lost belongings, log found items, and coordinate verified campus handovers in real time.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="font-sans min-h-screen antialiased selection:bg-emerald-500/20">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TouchFeedback />
          {children}
          <AiAssistant />
        </ThemeProvider>
      </body>
    </html>
  );
}
