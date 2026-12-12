import Link from "next/link";
import type { ReactNode } from "react";
import { signOut } from "@/app/admin/actions";

export function AdminShell({ children, email }: { children: ReactNode; email?: string }) {
  return (
    <div className="min-h-dvh">
      <header className="border-b border-sand bg-obsidian text-ivory">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          <Link href="/admin" className="font-serif text-xl tracking-[0.14em] uppercase">Mohamed Tamer <span className="ms-2 text-xs tracking-[0.2em] text-gold-soft">CRM</span></Link>
          <div className="flex items-center gap-4 text-xs">
            {email && <span className="hidden text-sand sm:inline">{email}</span>}
            <form action={signOut}><button className="underline-offset-4 hover:underline">Sign out</button></form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-5 py-8">{children}</main>
    </div>
  );
}

export const statusStyle: Record<string, string> = {
  new: "bg-gold/20 text-[#6d5527] border-gold/50",
  contacted: "bg-[#dfe7ec] text-[#38505e] border-[#9fb3bf]",
  pending: "bg-[#f3e3cf] text-[#85583a] border-[#d7b48f]",
  confirmed: "bg-[#dcead9] text-[#3f6a3a] border-[#a5c79e]",
  completed: "bg-limestone text-stone border-sand",
};

export function NotConfigured() {
  return (
    <div className="border border-sand bg-ivory p-8">
      <h1 className="font-serif text-2xl">Database not connected</h1>
      <p className="mt-3 text-sm text-stone">Add NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY to the environment, run the SQL in supabase/migrations, then reload.</p>
    </div>
  );
}

export function NoAccess() {
  return (
    <div className="border border-sand bg-ivory p-8">
      <h1 className="font-serif text-2xl">No access</h1>
      <p className="mt-3 text-sm text-stone">This account is signed in but is not registered as an administrator. Add its user id to the <code>admins</code> table in Supabase.</p>
    </div>
  );
}
