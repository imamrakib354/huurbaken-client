"use client"

import Image from "next/image"
import { Minus, Plus } from "lucide-react"
import { useTranslations } from "next-intl"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

export default function FAQ() {
  const t = useTranslations("Home.faq")
  const questions = [
    "tenants",
    "account",
    "binding",
    "types",
    "next",
    "offer",
  ] as const

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="px-4 py-16 sm:px-6 sm:py-20"
    >
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.75fr_2fr] lg:gap-12">
        <div className="relative hidden overflow-hidden rounded-lg bg-primary lg:block lg:min-h-[600px]">
          <Image
            src="/images/Faq image.png"
            alt=""
            fill
            sizes="(min-width: 1328px) 336px, (min-width: 1024px) 26vw, 1px"
            className="object-cover object-right"
          />
        </div>

        <div className="min-w-0">
          <p className="flex items-center gap-4 text-[11px] font-semibold tracking-[0.18em] text-[#227A55] uppercase">
            {t("eyebrow")}
            <span aria-hidden="true" className="h-px w-12 bg-[#227A55]" />
          </p>
          <h2
            id="faq-heading"
            className="mt-4 font-heading text-3xl leading-tight tracking-tight text-primary sm:text-4xl lg:text-5xl"
          >
            {t("title")}
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
            {t("description")}
          </p>

          <Accordion
            className="mt-8 overflow-hidden rounded-xl border border-border bg-white/70 p-2 [&_[data-slot=accordion-trigger-icon]]:hidden [&_[data-slot=accordion-content]]:animate-none [&_[data-slot=accordion-content][data-closed]]:hidden sm:p-3"
          >
            {questions.map((question) => (
              <AccordionItem
                key={question}
                value={question}
                className="border-border data-open:rounded-lg data-open:bg-accent/20"
              >
                <AccordionTrigger className="group items-center gap-4 px-4 py-5 text-sm leading-6 font-semibold text-primary hover:no-underline focus-visible:ring-primary/20 sm:text-base">
                  <span>{t(`${question}.question`)}</span>
                  <Plus
                    className="size-5 shrink-0 group-aria-expanded:hidden"
                    aria-hidden="true"
                  />
                  <Minus
                    className="hidden size-5 shrink-0 group-aria-expanded:block"
                    aria-hidden="true"
                  />
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-5 text-sm leading-7 text-muted-foreground">
                  <p>{t(`${question}.answer`)}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  )
}
