const config = typeof window === 'undefined' ? {} : window.PORTFOLIO_CONFIG || {};

export const ADMIN_EMAIL = String(config.adminEmail || 'shadab.connect17@gmail.com')
  .trim()
  .toLowerCase();

export const SUPABASE_URL = String(config.supabaseUrl || '').replace(/\/+$/, '');
export const SUPABASE_ANON_KEY = String(config.supabaseAnonKey || '');
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const isOwnerUser = (user) => {
  if (user?.email?.toLowerCase() !== ADMIN_EMAIL) return false;
  const metadata = user.app_metadata || {};
  const providers = Array.isArray(metadata.providers)
    ? metadata.providers
    : [metadata.provider].filter(Boolean);
  return providers.includes('google');
};

let clientPromise;

/** Keep the auth/storage SDK out of the public site's initial JavaScript. */
export const getSupabaseClient = () => {
  if (!isSupabaseConfigured) return Promise.resolve(null);
  if (!clientPromise) {
    clientPromise = import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: {
          autoRefreshToken: true,
          detectSessionInUrl: true,
          persistSession: true,
        },
      })
    );
  }
  return clientPromise;
};
