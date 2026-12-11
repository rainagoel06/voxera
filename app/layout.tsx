import "./globals.css";

export const metadata = {
  title: "Voxera — AI Powered Speech Intelligence",
  description: "Understand What Speech Reveals. Voxera converts speech into text and analyzes linguistic and vocal patterns.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-[#f0eee6] text-[#182e30] antialiased font-sans font-normal selection:bg-[#335c5d]/20 selection:text-[#182e30]">
        {children}
      </body>
    </html>
  );
}
