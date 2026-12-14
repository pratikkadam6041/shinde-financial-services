import type { Metadata } from "next";
import "./globals.css";
import "./service-home.css";
import "./flow.css";
import "./opening-background.css";
import "./plans.css";
import "./dashboard.css";
import "./readability.css";
import "./seasonal-design.css";

export const metadata: Metadata = {
  title: "Shinde Financial Services | Thoughtful guidance",
  description: "Personal financial guidance, useful resources and conversations for the road ahead.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
