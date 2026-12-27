// The one place that says which Supabase project the site and CRM use.
// Both values are public: row level security is what protects the data.
export const SUPABASE_URL: string =
  import.meta.env.VITE_SUPABASE_URL || "https://loevdmqmehrvyibnnyic.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY: string =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_c0_RDl9X9UDRgo-3azm69w_Mi5Gi9J4";
