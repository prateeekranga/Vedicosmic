import { createClient } from '@supabase/supabase-js';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '@/lib/supabaseConfig';

/** Single shared client. The address and the key are in supabaseConfig.ts. */
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
