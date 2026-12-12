import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <div className="w-full max-w-sm border border-sand bg-ivory p-10">
        <p className="font-serif text-2xl tracking-[0.16em] uppercase">Mohamed Tamer</p>
        <p className="eyebrow mt-1">Private dashboard</p>
        {isSupabaseConfigured ? <LoginForm /> : <p className="mt-8 text-sm text-stone">The database is not connected yet. Add the Supabase keys to the environment to enable sign-in.</p>}
      </div>
    </main>
  );
}
