"use client"

import { useState } from "react"
import { RotateCcw, Search, Users } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { IAdminUser } from "@/lib/types/user"
import { AdminPagination } from "./admin-ui"

const initialFilters = { search: "", role: "", page: 1 }
const pageSize = 10

export default function UsersList({ users }: { users: IAdminUser[] }) {
  const t = useTranslations("Admin")
  const format = useFormatter()
  const [filters, setFilters] = useState(initialFilters)
  const search = filters.search.trim().toLocaleLowerCase()
  const filtered = users.filter(user => (
    (!search || [user.name, user.email].some(value => value.toLocaleLowerCase().includes(search))) &&
    (!filters.role || user.role === filters.role)
  ))
  const page = Math.min(filters.page, Math.max(1, Math.ceil(filtered.length / pageSize)))
  function updateFilter(key: "search" | "role", value: string) {
    setFilters(current => ({ ...current, [key]: value, page: 1 }))
  }

  return (
    <>
      <div role="search" aria-label={t("filterUsers")} className="grid gap-3 rounded-xl border border-border bg-white p-4 sm:grid-cols-2 xl:grid-cols-[2fr_1fr_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" aria-hidden="true" />
          <Input aria-label={t("searchUsers")} placeholder={t("searchUsers")} value={filters.search} onChange={event => updateFilter("search", event.target.value)} className="h-10 bg-white pl-9" />
        </div>
        <NativeSelect aria-label={t("role")} value={filters.role} onChange={event => updateFilter("role", event.target.value)} className="w-full [&_select]:h-10">
          <NativeSelectOption value="">{t("allRoles")}</NativeSelectOption>
          <NativeSelectOption value="seller">{t("roles.seller")}</NativeSelectOption>
          <NativeSelectOption value="admin">{t("roles.admin")}</NativeSelectOption>
        </NativeSelect>
        <Button variant="outline" onClick={() => setFilters(initialFilters)} className="h-10"><RotateCcw aria-hidden="true" />{t("reset")}</Button>
      </div>
      <section aria-label={t("usersTitle")} className="min-w-0 rounded-xl border border-border bg-white p-4 sm:p-5">
        <Table className="min-w-[680px]">
          <TableHeader className="bg-[#F1F5F2]">
            <TableRow className="hover:bg-transparent [&_th]:h-11 [&_th]:text-xs [&_th]:font-semibold [&_th]:text-primary">
              <TableHead className="rounded-l-lg pl-3">{t("user")}</TableHead>
              <TableHead>{t("email")}</TableHead>
              <TableHead>{t("role")}</TableHead>
              <TableHead className="rounded-r-lg">{t("joined")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={4} className="py-14 text-center">
                  <Users className="mx-auto mb-3 size-8 text-primary/50" aria-hidden="true" />
                  <p className="font-medium text-primary">{t("noUsers")}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{t("noUsersHint")}</p>
                </TableCell>
              </TableRow>
            ) : filtered.slice((page - 1) * pageSize, page * pageSize).map(user => (
              <TableRow key={user._id} className="border-border hover:bg-background/50 [&_td]:py-4 [&_td]:text-sm">
                <TableCell className="pl-3">
                  <div className="flex items-center gap-3">
                    <Avatar size="lg">
                      {user.image && <AvatarImage src={user.image} alt="" />}
                      <AvatarFallback className={user.role === "admin" ? "bg-violet-100 text-violet-900" : "bg-accent/40 text-primary"}>
                        {user.name.trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join("").toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <span className="max-w-52 truncate font-semibold text-primary" title={user.name}>{user.name}</span>
                  </div>
                </TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell><span className={`rounded-md px-3 py-1 text-xs font-medium ${user.role === "admin" ? "bg-violet-50 text-violet-800" : "bg-emerald-50 text-emerald-800"}`}>{t(`roles.${user.role}`)}</span></TableCell>
                <TableCell className="text-muted-foreground">{format.dateTime(new Date(user.createdAt), { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Berlin" })}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <AdminPagination page={page} total={filtered.length} pageSize={pageSize} users onPageChange={page => setFilters(current => ({ ...current, page }))} />
      </section>
    </>
  )
}
