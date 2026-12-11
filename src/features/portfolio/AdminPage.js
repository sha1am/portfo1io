import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { A11Y } from '../../shared/constants';
import { useSiteContent } from '../../shared/services/SiteContentContext';
import {
  ADMIN_EMAIL,
  getSupabaseClient,
  isOwnerUser,
  isSupabaseConfigured,
} from '../../shared/services/supabase';
import { docsNavigationItems } from './data/content';
import SiteHeader from './components/SiteHeader';
import SiteFooter from './components/SiteFooter';

const EDITOR_SECTIONS = [
  { id: 'profile', label: 'Profile & links' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'more', label: 'Skills & contact' },
];

const copy = (value) => JSON.parse(JSON.stringify(value));
const asLines = (value) => value.split('\n').map((line) => line.trim()).filter(Boolean);
const asParagraphs = (value) =>
  value.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean);

const AdminField = ({ label, value, onChange, multiline = false, hint, rows = 4 }) => {
  const id = `admin-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const fieldProps = {
    id,
    value,
    onChange: (event) => onChange(event.target.value),
    'aria-label': label,
  };

  return (
    <label className="admin-field" htmlFor={id}>
      <span className="admin-field__label">{label}</span>
      {multiline ? (
        <textarea {...fieldProps} rows={rows} />
      ) : (
        <input {...fieldProps} type="text" />
      )}
      {hint && <span className="admin-field__hint">{hint}</span>}
    </label>
  );
};

const JsonField = ({ label, value, onChange, hint, rows = 16 }) => {
  const id = `admin-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return (
    <label className="admin-field" htmlFor={id}>
      <span className="admin-field__label">{label}</span>
      <textarea
        id={id}
        className="admin-json"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={rows}
        spellCheck="false"
        autoCapitalize="off"
        autoCorrect="off"
      />
      {hint && <span className="admin-field__hint">{hint}</span>}
    </label>
  );
};

const OwnerEditor = ({ user, supabaseClient, onSignOut }) => {
  const { siteContent, isLoading, loadError, saveSiteContent } = useSiteContent();
  const [section, setSection] = useState('profile');
  const [draft, setDraft] = useState(() => copy(siteContent));
  const [jsonDrafts, setJsonDrafts] = useState({});
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  const resetFromContent = useCallback((content) => {
    setDraft(copy(content));
    setJsonDrafts({
      projects: JSON.stringify(content.projectCards, null, 2),
      experience: JSON.stringify(content.experienceCards, null, 2),
      more: JSON.stringify(
        {
          stats: content.stats,
          skillsSection: content.skillsSection,
          achievementsSection: content.achievementsSection,
          socialLinks: content.socialLinks,
          contactCards: content.contactCards,
        },
        null,
        2
      ),
    });
  }, []);

  useEffect(() => resetFromContent(siteContent), [resetFromContent, siteContent]);

  const updateRoot = (key, value) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const updateNested = (key, nestedKey, value) =>
    setDraft((current) => ({
      ...current,
      [key]: { ...current[key], [nestedKey]: value },
    }));

  const setJsonDraft = (key, value) =>
    setJsonDrafts((current) => ({ ...current, [key]: value }));

  const uploadProfileImage = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type)) {
      setNotice({ type: 'error', text: 'Choose a JPG, PNG, WebP, or AVIF image.' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setNotice({ type: 'error', text: 'Profile images must be 5 MB or smaller.' });
      return;
    }

    setUploading(true);
    setNotice(null);
    const safeName = file.name.replace(/[^a-z0-9.-]/gi, '-');
    const storagePath = `profile/${Date.now()}-${safeName}`;

    try {
      const { error } = await supabaseClient.storage
        .from('portfolio-assets')
        .upload(storagePath, file, {
          cacheControl: '3600',
          contentType: file.type,
          upsert: true,
        });

      if (error) {
        setNotice({ type: 'error', text: error.message });
      } else {
        const { data } = supabaseClient.storage
          .from('portfolio-assets')
          .getPublicUrl(storagePath);
        updateRoot('profileImageUrl', data.publicUrl);
        setNotice({ type: 'success', text: 'Image uploaded. Publish to apply it to the site.' });
      }
    } catch (error) {
      setNotice({ type: 'error', text: error.message || 'Image upload failed.' });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setNotice(null);

    try {
      const projects = JSON.parse(jsonDrafts.projects || '[]');
      const experience = JSON.parse(jsonDrafts.experience || '[]');
      const more = JSON.parse(jsonDrafts.more || '{}');
      if (!Array.isArray(projects)) throw new Error('Projects must be a JSON array.');
      if (!Array.isArray(experience)) throw new Error('Experience must be a JSON array.');
      for (const key of ['stats', 'socialLinks', 'contactCards']) {
        if (!Array.isArray(more[key])) throw new Error(`${key} must be a JSON array.`);
      }
      if (!Array.isArray(more.skillsSection?.groups)) {
        throw new Error('skillsSection.groups must be a JSON array.');
      }
      if (!Array.isArray(more.achievementsSection?.items)) {
        throw new Error('achievementsSection.items must be a JSON array.');
      }
      if (!draft.heroContent.roles.length) {
        throw new Error('Add at least one rotating role title.');
      }
      if (!draft.heroContent.summaryPoints.length) {
        throw new Error('Add at least one intro summary point.');
      }
      if (!Array.isArray(draft.aboutSection.paragraphs)) {
        throw new Error('About paragraphs must be a list.');
      }
      if (!draft.heroContent.name.trim()) throw new Error('Your name cannot be empty.');
      if (!draft.resumeLink.trim()) throw new Error('Add a Google Drive share link for your résumé.');

      const next = {
        ...draft,
        projectCards: projects,
        experienceCards: experience,
        stats: more.stats,
        skillsSection: more.skillsSection,
        achievementsSection: more.achievementsSection,
        socialLinks: more.socialLinks,
        contactCards: more.contactCards,
      };
      await saveSiteContent(next);
      setNotice({ type: 'success', text: 'Your website content is published.' });
    } catch (error) {
      setNotice({ type: 'error', text: error.message || 'Could not save your changes.' });
    }

    setSaving(false);
  };

  const sectionTitle = useMemo(
    () => EDITOR_SECTIONS.find((item) => item.id === section)?.label || 'Edit website',
    [section]
  );

  if (isLoading) {
    return <section className="admin-auth" aria-live="polite">Loading saved website content…</section>;
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard__intro">
        <div>
          <p className="section__eyebrow">
            <span className="section__eyebrow-dot" aria-hidden="true" />
            Owner workspace
          </p>
          <h1 className="section__title">Edit your website</h1>
          <p className="section__description">
            Signed in as <strong>{user.email}</strong>. Changes are stored in Supabase and appear on the public site after publishing.
          </p>
        </div>
        <div className="admin-dashboard__actions">
          <Link className="button button--ghost" to="/" target="_blank">
            View website
          </Link>
          <button className="button button--ghost" type="button" onClick={onSignOut}>
            Sign out
          </button>
        </div>
      </div>

      {loadError && (
        <div className="admin-notice admin-notice--error" role="status">
          Could not load saved content: {loadError}. Check that the database setup SQL has been applied.
        </div>
      )}

      <div className="admin-dashboard__layout">
        <nav className="admin-sidebar" aria-label="Website content sections">
          <p className="admin-sidebar__label">Content</p>
          {EDITOR_SECTIONS.map((item) => (
            <button
              className={`admin-sidebar__link${section === item.id ? ' is-active' : ''}`}
              type="button"
              key={item.id}
              onClick={() => setSection(item.id)}
              aria-current={section === item.id ? 'page' : undefined}
            >
              {item.label}
            </button>
          ))}
          <span className="admin-sidebar__signed-in">Owner access enabled</span>
        </nav>

        <form className="admin-editor" onSubmit={handleSave}>
          <header className="admin-editor__header">
            <div>
              <p className="admin-editor__eyebrow">Website content</p>
              <h2>{sectionTitle}</h2>
            </div>
            <button className="button button--primary" type="submit" disabled={saving || uploading}>
              {saving ? 'Publishing…' : 'Publish changes'}
            </button>
          </header>

          {section === 'profile' && (
            <div className="admin-fields">
              <div className="admin-fields__grid">
                <AdminField
                  label="Name"
                  value={draft.heroContent.name}
                  onChange={(value) => updateNested('heroContent', 'name', value)}
                />
                <AdminField
                  label="Greeting"
                  value={draft.heroContent.greeting}
                  onChange={(value) => updateNested('heroContent', 'greeting', value)}
                />
              </div>
              <AdminField
                label="Availability badge"
                value={draft.heroContent.availability}
                onChange={(value) => updateNested('heroContent', 'availability', value)}
                hint="Leave empty to hide the badge."
              />
              <AdminField
                label="Rotating role titles"
                value={draft.heroContent.roles.join('\n')}
                onChange={(value) => updateNested('heroContent', 'roles', asLines(value))}
                multiline
                rows={4}
                hint="One role per line."
              />
              <AdminField
                label="Intro summary"
                value={draft.heroContent.summary}
                onChange={(value) => updateNested('heroContent', 'summary', value)}
                multiline
                rows={4}
              />
              <AdminField
                label="Summary points"
                value={draft.heroContent.summaryPoints.join('\n')}
                onChange={(value) => updateNested('heroContent', 'summaryPoints', asLines(value))}
                multiline
                rows={5}
                hint="One bullet per line."
              />
              <AdminField
                label="Google Drive résumé link"
                value={draft.resumeLink}
                onChange={(value) => updateRoot('resumeLink', value)}
                hint="Paste the Drive sharing URL. Make sure its sharing settings allow visitors to view it."
              />
              <div className="admin-image-editor">
                <div>
                  <p className="admin-field__label">Profile picture</p>
                  <p className="admin-field__hint">Use an image URL or upload a JPG, PNG, WebP, or AVIF file (up to 5 MB).</p>
                  <AdminField
                    label="Image URL"
                    value={draft.profileImageUrl}
                    onChange={(value) => updateRoot('profileImageUrl', value)}
                    hint="An empty URL uses the picture bundled with the website."
                  />
                  <label className="button button--ghost admin-upload-button">
                    {uploading ? 'Uploading…' : 'Upload a picture'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={uploadProfileImage}
                      disabled={uploading}
                    />
                  </label>
                </div>
                {draft.profileImageUrl && (
                  <img className="admin-image-preview" src={draft.profileImageUrl} alt="Profile preview" />
                )}
              </div>
              <div className="admin-fields__grid">
                <AdminField
                  label="Résumé button label"
                  value={draft.heroContent.primaryActionLabel}
                  onChange={(value) => updateNested('heroContent', 'primaryActionLabel', value)}
                />
                <AdminField
                  label="Contact button label"
                  value={draft.heroContent.secondaryActionLabel}
                  onChange={(value) => updateNested('heroContent', 'secondaryActionLabel', value)}
                />
              </div>
            </div>
          )}

          {section === 'about' && (
            <div className="admin-fields">
              <AdminField
                label="About section title"
                value={draft.aboutSection.title}
                onChange={(value) => updateNested('aboutSection', 'title', value)}
                multiline
                rows={3}
              />
              <AdminField
                label="About paragraphs"
                value={draft.aboutSection.paragraphs.join('\n\n')}
                onChange={(value) => updateNested('aboutSection', 'paragraphs', asParagraphs(value))}
                multiline
                rows={12}
                hint="Separate paragraphs with a blank line."
              />
            </div>
          )}

          {section === 'projects' && (
            <div className="admin-fields">
              <p className="admin-editor__help">Edit project cards as JSON. Each item can include title, tag, summary, and links.website or links.github.</p>
              <JsonField
                label="Project cards JSON"
                value={jsonDrafts.projects || ''}
                onChange={(value) => setJsonDraft('projects', value)}
                hint="Keep the top-level value as an array."
                rows={24}
              />
            </div>
          )}

          {section === 'experience' && (
            <div className="admin-fields">
              <p className="admin-editor__help">Edit your timeline entries as JSON. Each item supports company, role, range, location, points, and techStack.</p>
              <JsonField
                label="Experience JSON"
                value={jsonDrafts.experience || ''}
                onChange={(value) => setJsonDraft('experience', value)}
                hint="Keep the top-level value as an array."
                rows={28}
              />
            </div>
          )}

          {section === 'more' && (
            <div className="admin-fields">
              <p className="admin-editor__help">Update stats, skills, achievements, social links, and contact cards together. Keep each field name and its expected array or object shape.</p>
              <JsonField
                label="Skills, stats, and contact JSON"
                value={jsonDrafts.more || ''}
                onChange={(value) => setJsonDraft('more', value)}
                hint="This object includes stats, skillsSection, achievementsSection, socialLinks, and contactCards."
                rows={32}
              />
            </div>
          )}

          <footer className="admin-editor__footer">
            {notice && (
              <p className={`admin-notice admin-notice--${notice.type}`} role="status">
                {notice.text}
              </p>
            )}
            <div className="admin-editor__footer-actions">
              <button
                className="button button--ghost"
                type="button"
                onClick={() => {
                  resetFromContent(siteContent);
                  setNotice({ type: 'success', text: 'Unsaved edits were discarded.' });
                }}
                disabled={saving || uploading}
              >
                Discard edits
              </button>
              <button className="button button--primary" type="submit" disabled={saving || uploading}>
                {saving ? 'Publishing…' : 'Publish changes'}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  );
};

const AdminPage = () => {
  const { siteContent } = useSiteContent();
  const [session, setSession] = useState(null);
  const [supabaseClient, setSupabaseClient] = useState(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [authBusy, setAuthBusy] = useState(false);
  const [authNotice, setAuthNotice] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;

    let active = true;
    let subscription;

    getSupabaseClient()
      .then(async (client) => {
        if (!active || !client) return;
        setSupabaseClient(client);
        const authState = client.auth.onAuthStateChange((_event, nextSession) => {
          if (!active) return;
          setSession(nextSession);
          setAuthLoading(false);
        });
        subscription = authState.data.subscription;
        const { data: sessionData, error } = await client.auth.getSession();
        if (!active) return;
        if (error) setAuthNotice(error.message);
        setSession(sessionData?.session || null);
        setAuthLoading(false);
      })
      .catch((error) => {
        if (!active) return;
        setAuthNotice(error.message || 'Could not connect to Supabase.');
        setAuthLoading(false);
      });

    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, []);

  const signIn = async () => {
    if (!supabaseClient) return;
    setAuthBusy(true);
    setAuthNotice('');
    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    try {
      const { error } = await supabaseClient.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          queryParams: { prompt: 'select_account' },
        },
      });
      if (error) setAuthNotice(error.message);
    } catch (error) {
      setAuthNotice(error.message || 'Google sign-in could not be started.');
    } finally {
      setAuthBusy(false);
    }
  };

  const signOut = async () => {
    if (!supabaseClient) return;
    try {
      const { error } = await supabaseClient.auth.signOut();
      setAuthNotice(error?.message || 'You have signed out.');
    } catch (error) {
      setAuthNotice(error.message || 'Could not sign out.');
    }
  };

  const owner = isOwnerUser(session?.user);

  return (
    <div className="app-shell admin-shell" id="top">
      <a className="skip-link" href="#main">{A11Y.LABELS.SKIP_TO_CONTENT}</a>
      <div className="app-backdrop" aria-hidden="true" />
      <SiteHeader
        navigationItems={docsNavigationItems}
        brandName={siteContent.heroContent.name}
        brandRole={siteContent.heroContent.roles[0]}
      />

      <main className="main admin-page" id="main">
        {!isSupabaseConfigured ? (
          <section className="admin-auth" aria-labelledby="admin-title">
            <p className="section__eyebrow">
              <span className="section__eyebrow-dot" aria-hidden="true" />
              Owner access
            </p>
            <h1 className="section__title" id="admin-title">Set up your admin workspace</h1>
            <p className="section__description">
              Add your Supabase project URL and publishable key to <code>public/site-config.js</code>, then apply <code>supabase/schema.sql</code> and enable Google sign-in. The setup guide is in the project README.
            </p>
            <Link className="button button--primary" to="/">Back to website</Link>
          </section>
        ) : authLoading ? (
          <section className="admin-auth" aria-live="polite">Checking your sign-in…</section>
        ) : owner ? (
          <OwnerEditor
            user={session.user}
            supabaseClient={supabaseClient}
            onSignOut={signOut}
          />
        ) : session ? (
          <section className="admin-auth" aria-labelledby="admin-title">
            <p className="section__eyebrow">
              <span className="section__eyebrow-dot" aria-hidden="true" />
              Owner access
            </p>
            <h1 className="section__title" id="admin-title">This account cannot edit the site</h1>
            <p className="section__description">
              You are signed in as <strong>{session.user.email || 'an account without an email'}</strong>. Sign out and continue with {ADMIN_EMAIL}.
            </p>
            <button className="button button--primary" type="button" onClick={signOut}>Sign out</button>
          </section>
        ) : (
          <section className="admin-auth" aria-labelledby="admin-title">
            <p className="section__eyebrow">
              <span className="section__eyebrow-dot" aria-hidden="true" />
              Private area
            </p>
            <h1 className="section__title" id="admin-title">Sign in to manage your website</h1>
            <p className="section__description">
              This workspace is reserved for Shadab. Continue with the Google account {ADMIN_EMAIL}.
            </p>
            <button className="button button--primary" type="button" onClick={signIn} disabled={authBusy}>
              {authBusy ? 'Opening Google…' : 'Continue with Google'}
            </button>
            {authNotice && <p className="admin-notice admin-notice--error" role="status">{authNotice}</p>}
          </section>
        )}
      </main>

      <SiteFooter
        socialLinks={siteContent.socialLinks}
        navigationItems={docsNavigationItems}
        brandName={siteContent.heroContent.name}
      />
    </div>
  );
};

export default AdminPage;
