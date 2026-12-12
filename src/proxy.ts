import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { createServerClient } from "@supabase/ssr";
import { routing } from "./i18n/routing";
import { supabaseUrl, supabaseAnonKey, isSupabaseConfigured } from "./lib/supabase/env";

const intl = createMiddleware(routing);

/** Refreshes the admin's Supabase session and guards the dashboard. */
async function admin(request: NextRequest) {
  const response = NextResponse.next({ request });
  if (!isSupabaseConfigured) return response;
  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => list.forEach(({ name, value, options }) => response.cookies.set(name, value, options)),
    },
  });
  const { data } = await supabase.auth.getUser();
  const isLogin = request.nextUrl.pathname.startsWith("/admin/login");
  if (!data.user && !isLogin) return NextResponse.redirect(new URL("/admin/login", request.url));
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export default function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/admin")) return admin(request);
  return intl(request);
}

export const config = {
  matcher: ["/admin/:path*", "/((?!admin|api|_next|_vercel|.*\\..*).*)"],
};
