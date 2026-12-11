import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { DEFAULT_SITE_CONTENT } from '../../features/portfolio/data/content';
import {
  ADMIN_EMAIL,
  getSupabaseClient,
  isOwnerUser,
  isSupabaseConfigured,
  SUPABASE_ANON_KEY,
  SUPABASE_URL,
} from './supabase';

const SiteContentContext = createContext(null);

const cloneDefaults = () => JSON.parse(JSON.stringify(DEFAULT_SITE_CONTENT));

const mergeStoredContent = (stored = {}) => {
  const defaults = cloneDefaults();
  const value = stored && typeof stored === 'object' ? stored : {};

  return {
    ...defaults,
    ...value,
    heroContent: { ...defaults.heroContent, ...(value.heroContent || {}) },
    aboutSection: { ...defaults.aboutSection, ...(value.aboutSection || {}) },
    skillsSection: { ...defaults.skillsSection, ...(value.skillsSection || {}) },
    achievementsSection: {
      ...defaults.achievementsSection,
      ...(value.achievementsSection || {}),
    },
  };
};

export const SiteContentProvider = ({ children }) => {
  const [siteContent, setSiteContent] = useState(cloneDefaults);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;

    if (!isSupabaseConfigured) {
      setIsLoading(false);
      return () => {
        active = false;
      };
    }

    fetch(`${SUPABASE_URL}/rest/v1/site_content?id=eq.portfolio&select=content`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        Accept: 'application/json',
      },
    })
      .then(async (response) => {
        if (!response.ok) {
          const detail = await response.text();
          throw new Error(detail || `Supabase returned ${response.status}.`);
        }
        return response.json();
      })
      .then((rows) => {
        if (!active) return;
        if (rows[0]?.content) setSiteContent(mergeStoredContent(rows[0].content));
        setIsLoading(false);
      })
      .catch((error) => {
        if (!active) return;
        setLoadError(error.message || 'Could not connect to Supabase.');
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const saveSiteContent = useCallback(async (content) => {
    const supabase = await getSupabaseClient();
    if (!supabase) throw new Error('Supabase is not configured yet.');

    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;
    if (!isOwnerUser(userData.user)) {
      throw new Error(`Only ${ADMIN_EMAIL} can publish site changes.`);
    }

    const normalized = mergeStoredContent(content);
    const { error } = await supabase.from('site_content').upsert({
      id: 'portfolio',
      content: normalized,
      updated_by: userData.user.id,
      updated_at: new Date().toISOString(),
    });

    if (error) throw error;
    setSiteContent(normalized);
    setLoadError('');
  }, []);

  const value = useMemo(
    () => ({ siteContent, isLoading, loadError, saveSiteContent }),
    [siteContent, isLoading, loadError, saveSiteContent]
  );

  return (
    <SiteContentContext.Provider value={value}>
      {children}
    </SiteContentContext.Provider>
  );
};

export const useSiteContent = () => {
  const value = useContext(SiteContentContext);
  if (!value) throw new Error('useSiteContent must be used inside SiteContentProvider.');
  return value;
};
