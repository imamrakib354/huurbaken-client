import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth")
  return { title: `${t("createAccount")} | Huurbaken` }
}

export default function SignUpLayout({ children }: { children: React.ReactNode }) {
  return children
}
