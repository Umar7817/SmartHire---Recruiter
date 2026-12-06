import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

console.log('URL loaded:', !!supabaseUrl);
console.log('KEY loaded:', !!supabaseKey);

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);