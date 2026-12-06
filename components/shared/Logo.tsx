import Image from "next/image"
import { Link } from "@/i18n/navigation"

export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" aria-label="Huurbaken - Home" className="inline-flex shrink-0 items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A8E6CF]">
      <Image
        src="/images/huurbaken-mark.svg"
        alt=""
        width={36}
        height={36}
        className={compact ? "size-7 sm:size-9" : undefined}
      />
      <span className={`${compact ? "text-xl sm:text-[1.45rem]" : "text-[1.45rem]"} font-bold tracking-[-0.07em] text-white`}>
        huurbaken<span className="text-[#A8E6CF]">.</span>
      </span>
    </Link>
  )
}
