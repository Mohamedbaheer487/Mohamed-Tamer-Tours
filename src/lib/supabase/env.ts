// Public by design: the project URL and publishable key are safe to ship to browsers.
// Data is protected by row-level security in the database, not by hiding these values.
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://hwohvobdgpjlqbabeqfq.supabase.co";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_dLut4ZZPB46qWdOCymJNwQ_WSd2Ax9X";
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
