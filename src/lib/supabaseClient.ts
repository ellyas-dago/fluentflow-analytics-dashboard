import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseKey = import.meta.env.VITE_SUPABASE_KEY as string;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables. Please set VITE_SUPABASE_URL and VITE_SUPABASE_KEY in .env.local');
}

// Client Supabase en lecture seule
// IMPORTANT: Ce client ne doit être utilisé QUE pour des opérations de lecture (.select())
export const supabase = createClient(supabaseUrl, supabaseKey);

