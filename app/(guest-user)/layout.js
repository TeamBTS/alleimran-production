import { DM_Sans, DM_Serif_Display } from "next/font/google";
import "../globals.css";
import { AppProvider } from "../appcontext/AppContext";

const sans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
});

const serif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-dm-serif",
});

export const metadata = {
  title: "All-e-Imran | Today's deals",
  description: "Scan, pick a deal and order from your table.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
