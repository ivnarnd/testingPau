import { Open_Sans, Italiana } from "next/font/google";
import "./globals.css";

const openSans = Open_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-main",
  display: "swap",
});

const italiana = Italiana({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-title",
  display: "swap",
});

export const metadata = {
  title: "Lic Paula Calvo | Kinesiología y Fisioterapia",
  description: "Servicios profesionales de kinesiología, drenaje linfático manual (DLM), MEP Beauty, MEP Sport y rehabilitación traumatológica por la Lic. Paula Calvo.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${openSans.variable} ${italiana.variable}`}>
      <head>
        <link 
          rel="stylesheet" 
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" 
          crossOrigin="anonymous" 
          referrerPolicy="no-referrer" 
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

