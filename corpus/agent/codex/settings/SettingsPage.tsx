import { useEffect, useId, useState } from 'react';
import type { CSSProperties, FormEvent, ReactNode } from 'react';
import './SettingsPage.css';

type Theme = 'light' | 'dark' | 'system';
type Profile = { name: string; email: string; bio: string };
type Notifications = { reminders: boolean; activity: boolean; digest: boolean; product: boolean };
type Settings = { profile: Profile; notifications: Notifications; theme: Theme };

export type SettingsPageProps = {
  initialProfile?: Partial<Profile>;
  onSave?: (settings: Settings) => void | Promise<void>;
  onDeleteAccount?: () => void | Promise<void>;
};

const STORAGE_KEY = 'papernote.settings.v1';
const defaults: Settings = {
  profile: { name: '', email: '', bio: '' },
  notifications: { reminders: true, activity: true, digest: false, product: false },
  theme: 'light',
};

function readSettings(initialProfile?: Partial<Profile>): Settings {
  const fallback = { ...defaults, profile: { ...defaults.profile, ...initialProfile } };
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!value || typeof value !== 'object') return fallback;
    const profile = { ...fallback.profile };
    for (const key of ['name', 'email', 'bio'] as const) {
      if (typeof value.profile?.[key] === 'string') profile[key] = value.profile[key];
    }
    const notifications = { ...defaults.notifications };
    for (const key of Object.keys(notifications) as (keyof Notifications)[]) {
      if (typeof value.notifications?.[key] === 'boolean') notifications[key] = value.notifications[key];
    }
    return { profile, notifications, theme: ['light', 'dark', 'system'].includes(value.theme) ? value.theme : 'light' };
  } catch {
    return fallback;
  }
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    note: <><path d="M5 3h10l4 4v14H5z" /><path d="M14 3v5h5M8 12h8M8 16h6" /></>,
    user: <><circle cx="12" cy="8" r="3.5" /><path d="M5 21v-2a7 7 0 0 1 14 0v2" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></>,
    trash: <><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    arrow: <path d="m14 6-6 6 6 6M8 12h13" />,
    chevron: <path d="m9 5 7 7-7 7" />,
    help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1.5 1-1.5 1-1.5 3m0 3h.01" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.note}</svg>;
}

function Toggle({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: () => void }) {
  const id = useId();
  return <div className="setting-row">
    <div><label htmlFor={id} className="row-label">{label}</label><p id={`${id}-description`}>{description}</p></div>
    <input id={id} className="toggle" type="checkbox" role="switch" checked={checked} onChange={onChange} aria-describedby={`${id}-description`} />
  </div>;
}

export default function SettingsPage({ initialProfile, onSave, onDeleteAccount }: SettingsPageProps) {
  const [saved, setSaved] = useState<Settings>(() => readSettings(initialProfile));
  const [settings, setSettings] = useState(saved);
  const [active, setActive] = useState('profile');
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const [systemDark, setSystemDark] = useState(false);
  const dialogId = useId();
  const dirty = JSON.stringify(settings) !== JSON.stringify(saved);
  const dark = settings.theme === 'dark' || (settings.theme === 'system' && systemDark);
  const initials = settings.profile.name.trim().split(/\s+/).map(word => word[0]).slice(0, 2).join('').toUpperCase() || 'Y';

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    setSystemDark(media.matches);
    const listener = () => setSystemDark(media.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const guard = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', guard);
    return () => window.removeEventListener('beforeunload', guard);
  }, [dirty]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setStatus('');
    try {
      await onSave?.(settings);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
        setStatus('Your changes have been saved.');
      } catch {
        setStatus(onSave ? 'Changes saved. Local storage is unavailable.' : 'Changes applied for this session. Local storage is unavailable.');
      }
      setSaved(settings);
    } catch {
      setStatus('We couldn’t save your changes. Please try again.');
    } finally { setSaving(false); }
  }

  async function deleteAccount() {
    if (!onDeleteAccount || confirmation !== 'DELETE') return;
    setDeleting(true);
    setStatus('');
    try {
      await onDeleteAccount();
      try { localStorage.removeItem(STORAGE_KEY); } catch { /* Account deletion succeeded independently of local storage. */ }
      setConfirming(false);
      setDeleted(true);
    } catch {
      setStatus('We couldn’t delete your account. Please try again.');
    } finally { setDeleting(false); }
  }

  if (deleted) return <main className={`settings-app ${dark ? 'is-dark' : ''}`}><div className="deleted-state"><Icon name="check" size={32} /><h1>Your account has been deleted</h1><p>Thank you for making space for your ideas with Papernote.</p></div></main>;

  return <div className={`settings-app ${dark ? 'is-dark' : ''}`} style={{ colorScheme: dark ? 'dark' : 'light' } as CSSProperties}>
    <aside className="sidebar" aria-label="Settings navigation">
      <a className="brand" href="#profile"><span className="brand-mark"><Icon name="note" size={22} /></span>Papernote<span className="brand-dot">.</span></a>
      <div className="workspace-label">YOUR WORKSPACE</div>
      <div className="workspace-name"><span className="workspace-icon">P</span>Personal space<span className="workspace-badge">FREE</span></div>
      <div className="sidebar-divider" />
      <div className="nav-label">SETTINGS</div>
      <nav>{[{ id: 'profile', label: 'Profile', icon: 'user' }, { id: 'notifications', label: 'Notifications', icon: 'bell' }, { id: 'appearance', label: 'Appearance', icon: 'sun' }, { id: 'account', label: 'Account', icon: 'trash' }].map(item => <a key={item.id} href={`#${item.id}`} className={`nav-link ${active === item.id ? 'active' : ''}`} onClick={() => setActive(item.id)} aria-current={active === item.id ? 'location' : undefined}><Icon name={item.icon} />{item.label}{active === item.id && <span className="active-dot" />}</a>)}</nav>
      <div className="sidebar-bottom"><div className="little-note"><span>Room for your next big idea.</span><p>A little clarity goes a long way.</p><div className="note-doodle" aria-hidden="true">✳</div></div><div className="sidebar-person"><span className="avatar small">{initials}</span><div><strong>{settings.profile.name || 'Your account'}</strong><span>Personal account</span></div></div></div>
    </aside>

    <main className="main-content">
      <div className="topbar"><span>Workspace <Icon name="chevron" size={13} /> <span>Settings</span></span><span className="private-label"><span />Your space, your way</span></div>
      <div className="settings-content">
        <header className="page-heading"><span className="eyebrow">MAKE YOURSELF AT HOME</span><h1>Settings<span>.</span></h1><p>A few little things to make Papernote feel like you.</p></header>
        <form onSubmit={save}>
          <fieldset disabled={saving || deleting} className="settings-fields">
            <section className="settings-section" id="profile" aria-labelledby="profile-title">
              <div className="section-heading"><span className="section-icon"><Icon name="user" /></span><div><h2 id="profile-title">Your profile</h2><p>A little introduction to the person behind the notes.</p></div><span className="section-number">01</span></div>
              <div className="profile-preview"><span className="avatar">{initials}</span><div><strong>{settings.profile.name || 'Make it yours'}</strong><p>Your name, your corner of the internet.</p></div><span className="personal-tag">Personal profile</span></div>
              <div className="form-grid"><label>Full name<input autoComplete="name" placeholder="Your full name" maxLength={100} value={settings.profile.name} onChange={event => setSettings({ ...settings, profile: { ...settings.profile, name: event.target.value } })} /></label><label>Email address<input type="email" autoComplete="email" placeholder="you@example.com" value={settings.profile.email} onChange={event => setSettings({ ...settings, profile: { ...settings.profile, email: event.target.value } })} /></label></div>
              <label className="bio-label">Bio <span>Optional</span><textarea rows={2} maxLength={160} placeholder="A few words about you…" value={settings.profile.bio} onChange={event => setSettings({ ...settings, profile: { ...settings.profile, bio: event.target.value } })} /></label><div className="field-hint">A small space to tell your story.<span>{settings.profile.bio.length}/160</span></div>
            </section>

            <section className="settings-section" id="notifications" aria-labelledby="notifications-title">
              <div className="section-heading"><span className="section-icon"><Icon name="bell" /></span><div><h2 id="notifications-title">Stay in the loop</h2><p>Just the updates you want. A little less noise.</p></div><span className="section-number">02</span></div>
              <div className="notification-list">{([
                ['reminders', 'Note reminders', 'A gentle nudge for the things you don’t want to forget.'],
                ['activity', 'Shared note activity', 'When someone comments on or edits a shared note.'],
                ['digest', 'Weekly digest', 'Your week in notes, delivered to your inbox.'],
                ['product', 'Product updates', 'New features, thoughtful improvements, and what’s next.'],
              ] as const).map(([key, label, description]) => <Toggle key={key} label={label} description={description} checked={settings.notifications[key]} onChange={() => setSettings({ ...settings, notifications: { ...settings.notifications, [key]: !settings.notifications[key] } })} />)}</div>
            </section>

            <section className="settings-section" id="appearance" aria-labelledby="appearance-title">
              <div className="section-heading"><span className="section-icon"><Icon name="sun" /></span><div><h2 id="appearance-title">Set the mood</h2><p>A comfortable backdrop for your train of thought.</p></div><span className="section-number">03</span></div>
              <div className="theme-options" role="radiogroup" aria-label="Theme">{(['light', 'dark', 'system'] as const).map(theme => <label key={theme} className={`theme-option ${settings.theme === theme ? 'selected' : ''}`}><input type="radio" name="theme" value={theme} checked={settings.theme === theme} onChange={() => setSettings({ ...settings, theme })} /><span className={`theme-preview preview-${theme}`} aria-hidden="true"><span className="preview-sidebar"><i /><i /><i /></span><span className="preview-body"><i /><i /><span><b /><b /></span></span></span><span className="theme-caption">{theme === 'system' ? 'Match system' : theme[0].toUpperCase() + theme.slice(1)}<span className="radio-indicator">{settings.theme === theme && <Icon name="check" size={11} />}</span></span></label>)}</div>
              <p className="appearance-hint">{settings.theme === 'system' ? 'Automatically follows your device’s appearance.' : 'Choose the look that feels right for you.'}</p>
            </section>

            <section className="settings-section account-section" id="account" aria-labelledby="account-title">
              <div className="section-heading"><span className="section-icon"><Icon name="trash" /></span><div><h2 id="account-title">Account</h2><p>Some decisions need a little extra thought.</p></div><span className="section-number">04</span></div>
              <div className="danger-zone"><div><h3>Delete account</h3><p>Permanently delete your account and all your notes.<br />This action can’t be undone.</p>{!onDeleteAccount && <p className="unavailable-note">Account deletion is currently unavailable.</p>}</div><button type="button" className="delete-button" disabled={!onDeleteAccount} onClick={() => { setConfirmation(''); setStatus(''); setConfirming(true); }}>Delete account<Icon name="trash" size={15} /></button></div>
            </section>
          </fieldset>
          <footer className="save-footer"><span className="save-note">{dirty ? 'You have unsaved changes' : <><Icon name="check" size={15} />You’re all up to date</>}</span><div><button className="cancel-button" type="button" disabled={!dirty || saving || deleting} onClick={() => { setSettings(saved); setStatus(''); }}>Discard</button><button className="save-button" type="submit" disabled={!dirty || saving || deleting}>{saving ? 'Saving…' : 'Save changes'}<Icon name="check" size={16} /></button></div></footer>
        </form>
        <p className="status-message" role="status">{status}</p>
        <div className="page-footnote"><Icon name="note" size={14} />A quieter place for everything on your mind.</div>
      </div>
    </main>
    {confirming && <DeleteDialog titleId={dialogId} busy={deleting} onClose={() => { if (!deleting) setConfirming(false); }}>
      <span className="dialog-icon"><Icon name="trash" size={25} /></span><h2 id={dialogId}>Leave Papernote?</h2><p>Your account and all your notes will be permanently deleted. This can’t be undone.</p><label className="confirm-label">Type <strong>DELETE</strong> to confirm<input autoFocus autoComplete="off" value={confirmation} onChange={event => setConfirmation(event.target.value)} disabled={deleting} /></label><p role="status" className="dialog-status">{status}</p><div className="dialog-actions"><button className="cancel-button" disabled={deleting} onClick={() => setConfirming(false)}>Keep my account</button><button className="delete-button" disabled={confirmation !== 'DELETE' || deleting} onClick={deleteAccount}>{deleting ? 'Deleting…' : 'Delete permanently'}</button></div>
    </DeleteDialog>}
  </div>;
}

function DeleteDialog({ children, titleId, busy, onClose }: { children: ReactNode; titleId: string; busy: boolean; onClose: () => void }) {
  const [dialog, setDialog] = useState<HTMLDialogElement | null>(null);
  useEffect(() => { if (dialog && !dialog.open) dialog.showModal(); }, [dialog]);
  return <dialog ref={setDialog} className="delete-dialog" aria-labelledby={titleId} aria-busy={busy} onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>{children}</dialog>;
}
