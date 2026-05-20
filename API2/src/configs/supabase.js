const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(
  'https://gqichxwczbtbbildnhjb.supabase.co', 
  'sb_publishable_66m1nmmP80LL_31_S6NJgw_IT9AyIQ4'
);
module.exports = supabase;