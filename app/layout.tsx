import type { Metadata } from "next"
import { Lora, Montserrat } from "next/font/google"
import { NextIntlClientProvider } from "next-intl"
import { getLocale } from "next-intl/server"

import ToastProvider from "@/components/shared/ToastProvider"
import "./globals.css"
import "react-toastify/dist/ReactToastify.css"

const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat" })
const lora = Lora({ subsets: ["latin"], variable: "--font-lora" })

export const metadata: Metadata = {
  title: "Huurbaken | Directe aankoop van verhuurd vastgoed",
  description: "Een heldere weg naar de verkoop van uw verhuurde woning.",
  icons: { icon: "/images/favicon.svg" },
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const locale = await getLocale()

  return (
    <html
      lang={locale}
      className={`${montserrat.variable} ${lora.variable} antialiased`}
    >
      <body>
        <NextIntlClientProvider>
          {children}
          <ToastProvider />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
