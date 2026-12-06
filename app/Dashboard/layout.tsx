import type { Metadata } from "next"

import { SidebarProvider } from "@/components/ui/sidebar"
import { requireUser } from "@/lib/current-user"
import DashboardHeader from "./_components/dashboard-header"
import DashboardSidebar from "./_components/dashboard-sidebar"

export const metadata: Metadata = {
  title: "Dashboard | Huurbaken",
  robots: { index: false, follow: false },
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await requireUser()
  const dashboardUser = {
    name: user.name,
    email: user.email,
    image: user.image,
    role: user.role,
  }

  return (
    <SidebarProvider className="min-h-svh bg-background text-foreground">
      <DashboardSidebar user={dashboardUser} />
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader user={dashboardUser} />
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </SidebarProvider>
  )
}
