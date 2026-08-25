import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://phyfbutwayvkwawpdtts.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_qmsTyGc-ptPkHyNJCH3-MQ_TCDdy_uU';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

