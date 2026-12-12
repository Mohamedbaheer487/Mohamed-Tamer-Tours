"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSessionClient } from "@/lib/supabase/server";
import { STATUSES } from "@/lib/admin";

export async function signIn(_: unknown, form: FormData): Promise<{ error?: string }> {
  const parsed = z.object({ email: z.string().email(), password: z.string().min(6) }).safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { error: "Please enter your email and password." };
  const supabase = await createSessionClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "Incorrect email or password." };
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function updateStatus(form: FormData) {
  const id = z.string().uuid().parse(form.get("id"));
  const status = z.enum(STATUSES).parse(form.get("status"));
  const supabase = await createSessionClient();
  const { error } = await supabase.from("inquiries").update({ status }).eq("id", id);
  if (error) throw new Error("Could not update status");
  revalidatePath("/admin");
  revalidatePath(`/admin/inquiries/${id}`);
}

export async function addNote(form: FormData) {
  const id = z.string().uuid().parse(form.get("id"));
  const body = z.string().trim().min(1).max(5000).parse(form.get("body"));
  const supabase = await createSessionClient();
  const { error } = await supabase.from("inquiry_notes").insert({ inquiry_id: id, body });
  if (error) throw new Error("Could not save note");
  revalidatePath(`/admin/inquiries/${id}`);
}
