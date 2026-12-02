import React, { useEffect, useId, useMemo, useRef, useState } from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';
export type NoteFont = 'sans' | 'serif' | 'mono';
export type AccentColorId = 'indigo' | 'emerald' | 'amber' | 'rose' | 'sky';
export type ReminderLeadTime = 'at_time' | '10_min' | '1_hour' | '1_day';

export interface UserProfile {
  displayName: string;
  username: string;
  email: string;
  bio: string;
  avatarUrl?: string;
}

export interface NotificationPreferences {
  mentionsAndShares: boolean;
  noteReminders: boolean;
  weeklyDigest: boolean;
  syncConflictAlerts: boolean;
  productUpdates: boolean;
  channels: {
    inApp: boolean;
    email: boolean;
    push: boolean;
  };
  reminderLeadTime: ReminderLeadTime;
}

export interface ThemePreferences {
  mode: ThemeMode;
  accent: AccentColorId;
  noteFont: NoteFont;
  compactList: boolean;
}

export interface SettingsData {
  profile: UserProfile;
  notifications: NotificationPreferences;
  theme: ThemePreferences;
}

export interface SettingsPageProps {
  /** Initial settings values; falls back to sensible defaults when omitted. */
  initialSettings?: Partial<SettingsData>;
  /** Called when the user saves profile changes. */
  onSaveProfile?: (profile: UserProfile) => Promise<void> | void;
  /** Called whenever notification preferences are updated. */
  onUpdateNotifications?: (notifications: NotificationPreferences) => Promise<void> | void;
  /** Called whenever theme preferences are updated. */
  onChangeTheme?: (theme: ThemePreferences, resolvedMode: 'light' | 'dark') => void;
  /** Called when the user requests a data export before deleting their account. */
  onExportNotes?: () => Promise<void> | void;
  /** Called after the user completes the delete account confirmation flow. */
  onDeleteAccount?: (reason?: string) => Promise<void> | void;
  /** Optional back/close navigation callback (e.g., returning to the notes editor). */
  onBack?: () => void;
}

type SectionId = 'profile' | 'notifications' | 'theme' | 'account';

interface AccentOption {
  id: AccentColorId;
  label: string;
  hex: string;
  softHex: string;
}

const ACCENT_OPTIONS: AccentOption[] = [
  { id: 'indigo', label: 'Indigo', hex: '#4f46e5', softHex: 'rgba(79, 70, 229, 0.14)' },
  { id: 'emerald', label: 'Emerald', hex: '#059669', softHex: 'rgba(5, 150, 105, 0.14)' },
  { id: 'amber', label: 'Amber', hex: '#d97706', softHex: 'rgba(217, 119, 6, 0.14)' },
  { id: 'rose', label: 'Rose', hex: '#e11d48', softHex: 'rgba(225, 29, 72, 0.14)' },
  { id: 'sky', label: 'Sky', hex: '#0284c7', softHex: 'rgba(2, 132, 199, 0.14)' },
];

const DEFAULT_PROFILE: UserProfile = {
  displayName: 'Alex Rivera',
  username: 'alexrivera',
  email: 'alex@folio.notes',
  bio: 'Collecting daily research notes, reading highlights, and project outlines.',
  avatarUrl: '',
};

const DEFAULT_NOTIFICATIONS: NotificationPreferences = {
  mentionsAndShares: true,
  noteReminders: true,
  weeklyDigest: false,
  syncConflictAlerts: true,
  productUpdates: false,
  channels: {
    inApp: true,
    email: true,
    push: false,
  },
  reminderLeadTime: '10_min',
};

const DEFAULT_THEME: ThemePreferences = {
  mode: 'system',
  accent: 'indigo',
  noteFont: 'sans',
  compactList: false,
};

const DELETE_CONFIRMATION_PHRASE = 'DELETE';
const MAX_BIO_LENGTH = 200;

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'light';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function validateProfile(profile: UserProfile): Partial<Record<keyof UserProfile, string>> {
  const errors: Partial<Record<keyof UserProfile, string>> = {};
  if (!profile.displayName.trim()) {
    errors.displayName = 'Display name is required.';
  }
  if (!profile.username.trim()) {
    errors.username = 'Username is required.';
  } else if (!/^[a-zA-Z0-9._-]+$/.test(profile.username.trim())) {
    errors.username = 'Use only letters, numbers, dots, underscores, or hyphens.';
  }
  if (!profile.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (profile.bio.length > MAX_BIO_LENGTH) {
    errors.bio = `Bio must be ${MAX_BIO_LENGTH} characters or fewer.`;
  }
  return errors;
}

interface ToggleSwitchProps {
  id: string;
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

function ToggleSwitch({ id, label, description, checked, onChange, disabled }: ToggleSwitchProps) {
  const descriptionId = description ? `${id}-desc` : undefined;

  return (
    <div className="sp-toggle-row">
      <div className="sp-toggle-text">
        <label htmlFor={id} className="sp-toggle-label">
          {label}
        </label>
        {description && (
          <p id={descriptionId} className="sp-muted sp-small">
            {description}
          </p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={descriptionId}
        disabled={disabled}
        className={`sp-switch ${checked ? 'is-on' : ''}`}
        onClick={() => onChange(!checked)}
      >
        <span className="sp-switch-thumb" aria-hidden="true" />
      </button>
    </div>
  );
}

export function SettingsPage({
  initialSettings,
  onSaveProfile,
  onUpdateNotifications,
  onChangeTheme,
  onExportNotes,
  onDeleteAccount,
  onBack,
}: SettingsPageProps) {
  const baseId = useId();

  const initialProfile = useMemo<UserProfile>(
    () => ({ ...DEFAULT_PROFILE, ...initialSettings?.profile }),
    [initialSettings?.profile],
  );
  const initialNotifications = useMemo<NotificationPreferences>(
    () => ({
      ...DEFAULT_NOTIFICATIONS,
      ...initialSettings?.notifications,
      channels: {
        ...DEFAULT_NOTIFICATIONS.channels,
        ...initialSettings?.notifications?.channels,
      },
    }),
    [initialSettings?.notifications],
  );
  const initialTheme = useMemo<ThemePreferences>(
    () => ({ ...DEFAULT_THEME, ...initialSettings?.theme }),
    [initialSettings?.theme],
  );

  // Profile state
  const [savedProfile, setSavedProfile] = useState<UserProfile>(initialProfile);
  const [profile, setProfile] = useState<UserProfile>(initialProfile);
  const [profileErrors, setProfileErrors] = useState<Partial<Record<keyof UserProfile, string>>>({});
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileStatus, setProfileStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Notifications state
  const [notifications, setNotifications] = useState<NotificationPreferences>(initialNotifications);
  const [notificationStatus, setNotificationStatus] = useState<string | null>(null);

  // Theme state
  const [theme, setTheme] = useState<ThemePreferences>(initialTheme);
  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>(getSystemTheme);

  // Account & Delete flow state
  const [activeSection, setActiveSection] = useState<SectionId>('profile');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteAcknowledged, setDeleteAcknowledged] = useState(false);
  const [deleteReason, setDeleteReason] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [accountDeleted, setAccountDeleted] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const deleteInputRef = useRef<HTMLInputElement>(null);
  const sectionRefs = useRef<Record<SectionId, HTMLElement | null>>({
    profile: null,
    notifications: null,
    theme: null,
    account: null,
  });

  // Track OS color scheme changes when theme.mode === 'system'
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? 'dark' : 'light');
    };
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
    return undefined;
  }, []);

  // Revoke local blob URLs if avatar was chosen from disk
  useEffect(() => {
    const url = profile.avatarUrl;
    return () => {
      if (url && url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
      }
    };
  }, [profile.avatarUrl]);

  // Focus confirmation input & handle Escape inside delete confirmation modal
  useEffect(() => {
    if (!isDeleteModalOpen) return;
    deleteInputRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isDeleting) {
        setIsDeleteModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDeleteModalOpen, isDeleting]);

  const resolvedMode: 'light' | 'dark' = theme.mode === 'system' ? systemTheme : theme.mode;
  const activeAccent = ACCENT_OPTIONS.find((opt) => opt.id === theme.accent) ?? ACCENT_OPTIONS[0];

  const isProfileDirty =
    profile.displayName !== savedProfile.displayName ||
    profile.username !== savedProfile.username ||
    profile.email !== savedProfile.email ||
    profile.bio !== savedProfile.bio ||
    (profile.avatarUrl ?? '') !== (savedProfile.avatarUrl ?? '');

  const scrollToSection = (section: SectionId) => {
    setActiveSection(section);
    sectionRefs.current[section]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Profile handlers
  const handleAvatarFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProfileStatus({ type: 'error', message: 'Please choose an image file (PNG, JPG, or WebP).' });
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setProfile((prev) => ({ ...prev, avatarUrl: objectUrl }));
    setProfileStatus(null);
  };

  const handleProfileSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const errors = validateProfile(profile);
    setProfileErrors(errors);
    if (Object.keys(errors).length > 0) {
      setProfileStatus({ type: 'error', message: 'Please fix the highlighted fields before saving.' });
      return;
    }

    setIsSavingProfile(true);
    setProfileStatus(null);
    try {
      const normalized: UserProfile = {
        ...profile,
        displayName: profile.displayName.trim(),
        username: profile.username.trim(),
        email: profile.email.trim(),
        bio: profile.bio.trim(),
      };
      await onSaveProfile?.(normalized);
      setProfile(normalized);
      setSavedProfile(normalized);
      setProfileStatus({ type: 'success', message: 'Profile changes saved.' });
    } catch (err) {
      setProfileStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Could not save profile changes.',
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleResetProfile = () => {
    setProfile(savedProfile);
    setProfileErrors({});
    setProfileStatus(null);
  };

  // Notification handlers
  const commitNotifications = async (next: NotificationPreferences) => {
    setNotifications(next);
    try {
      await onUpdateNotifications?.(next);
      setNotificationStatus('Preferences updated');
    } catch {
      setNotificationStatus('Could not save preferences');
    }
  };

  const updateNotificationFlag = (key: keyof Omit<NotificationPreferences, 'channels' | 'reminderLeadTime'>, value: boolean) => {
    void commitNotifications({ ...notifications, [key]: value });
  };

  const updateNotificationChannel = (channel: keyof NotificationPreferences['channels'], value: boolean) => {
    void commitNotifications({
      ...notifications,
      channels: { ...notifications.channels, [channel]: value },
    });
  };

  // Theme handlers
  const updateTheme = (patch: Partial<ThemePreferences>) => {
    const next: ThemePreferences = { ...theme, ...patch };
    const nextResolved = next.mode === 'system' ? systemTheme : next.mode;
    setTheme(next);
    onChangeTheme?.(next, nextResolved);
  };

  // Export & Delete handlers
  const handleExportNotes = async () => {
    setExportStatus(null);
    try {
      if (onExportNotes) {
        await onExportNotes();
      } else if (typeof window !== 'undefined') {
        const snapshot = {
          exportedAt: new Date().toISOString(),
          profile: savedProfile,
          notifications,
          theme,
        };
        const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `notes-account-backup-${savedProfile.username || 'user'}.json`;
        link.click();
        URL.revokeObjectURL(url);
      }
      setExportStatus('Account archive prepared for download.');
    } catch {
      setExportStatus('Failed to export notes. Please try again.');
    }
  };

  const openDeleteModal = () => {
    setDeleteConfirmText('');
    setDeleteAcknowledged(false);
    setDeleteReason('');
    setDeleteError(null);
    setIsDeleteModalOpen(true);
  };

  const canConfirmDelete =
    deleteConfirmText.trim() === DELETE_CONFIRMATION_PHRASE && deleteAcknowledged && !isDeleting;

  const handleConfirmDelete = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!canConfirmDelete) return;

    setIsDeleting(true);
    setDeleteError(null);
    try {
      await onDeleteAccount?.(deleteReason.trim() || undefined);
      setIsDeleteModalOpen(false);
      setAccountDeleted(true);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Unable to delete account. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const navItems: { id: SectionId; label: string; subtitle: string }[] = [
    { id: 'profile', label: 'Profile', subtitle: 'Identity & bio' },
    { id: 'notifications', label: 'Notifications', subtitle: 'Reminders & channels' },
    { id: 'theme', label: 'Theme', subtitle: 'Appearance & typography' },
    { id: 'account', label: 'Delete Account', subtitle: 'Export & danger zone' },
  ];

  const themeVars = {
    '--sp-accent': activeAccent.hex,
    '--sp-accent-soft': activeAccent.softHex,
  } as React.CSSProperties;

  if (accountDeleted) {
    return (
      <div className="sp-root" data-theme={resolvedMode} style={themeVars}>
        <style>{SETTINGS_PAGE_CSS}</style>
        <div className="sp-deleted-state" role="status">
          <div className="sp-deleted-icon" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 12l2 2 4-4" />
              <circle cx="12" cy="12" r="9" />
            </svg>
          </div>
          <h1>Account deleted</h1>
          <p className="sp-muted">
            Your note-taking workspace and personal profile for <strong>{savedProfile.email}</strong> have been scheduled
            for permanent removal.
          </p>
          {onBack && (
            <button type="button" className="sp-btn sp-btn-secondary" onClick={onBack}>
              Return to sign in
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="sp-root" data-theme={resolvedMode} style={themeVars}>
      <style>{SETTINGS_PAGE_CSS}</style>

      <header className="sp-header">
        <div className="sp-header-inner">
          <div className="sp-header-title-group">
            {onBack && (
              <button type="button" className="sp-btn sp-btn-ghost sp-back-btn" onClick={onBack}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
                Back to notes
              </button>
            )}
            <div>
              <h1 className="sp-page-title">Settings</h1>
              <p className="sp-muted sp-small">Manage your profile, reminders, appearance, and account lifecycle.</p>
            </div>
          </div>
          <div className="sp-theme-badge" aria-label={`Active theme: ${resolvedMode}`}>
            <span className="sp-theme-dot" aria-hidden="true" />
            {theme.mode === 'system' ? `System (${resolvedMode})` : resolvedMode === 'dark' ? 'Dark mode' : 'Light mode'}
          </div>
        </div>
      </header>

      <div className="sp-layout">
        <nav className="sp-sidebar" aria-label="Settings sections">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`sp-nav-item ${isActive ? 'is-active' : ''} ${item.id === 'account' ? 'is-danger' : ''}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={() => scrollToSection(item.id)}
              >
                <span className="sp-nav-label">{item.label}</span>
                <span className="sp-nav-sub">{item.subtitle}</span>
              </button>
            );
          })}
        </nav>

        <main className="sp-main">
          {/* SECTION 1: PROFILE */}
          <section
            id={`${baseId}-profile`}
            ref={(el) => {
              sectionRefs.current.profile = el;
            }}
            className="sp-card"
            aria-labelledby={`${baseId}-profile-heading`}
          >
            <div className="sp-card-header">
              <div>
                <h2 id={`${baseId}-profile-heading`} className="sp-section-title">
                  Profile
                </h2>
                <p className="sp-muted sp-small">Visible on shared notes, comments, and workspace exports.</p>
              </div>
              {isProfileDirty && <span className="sp-pill">Unsaved changes</span>}
            </div>

            <form onSubmit={handleProfileSubmit} noValidate>
              <div className="sp-avatar-row">
                <div className="sp-avatar" aria-hidden="true">
                  {profile.avatarUrl ? (
                    <img src={profile.avatarUrl} alt="" />
                  ) : (
                    <span>{getInitials(profile.displayName)}</span>
                  )}
                </div>
                <div className="sp-avatar-actions">
                  <div className="sp-btn-group">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="sp-sr-only"
                      aria-label="Upload profile photo"
                      onChange={handleAvatarFileChange}
                    />
                    <button
                      type="button"
                      className="sp-btn sp-btn-secondary"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Upload photo
                    </button>
                    {profile.avatarUrl && (
                      <button
                        type="button"
                        className="sp-btn sp-btn-ghost"
                        onClick={() => {
                          if (fileInputRef.current) fileInputRef.current.value = '';
                          setProfile((prev) => ({ ...prev, avatarUrl: '' }));
                        }}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <p className="sp-muted sp-small">PNG, JPG, or WebP. Stored locally in preview until saved.</p>
                </div>
              </div>

              <div className="sp-grid-2">
                <div className="sp-field">
                  <label htmlFor={`${baseId}-displayName`} className="sp-label">
                    Display name
                  </label>
                  <input
                    id={`${baseId}-displayName`}
                    type="text"
                    className={`sp-input ${profileErrors.displayName ? 'is-error' : ''}`}
                    value={profile.displayName}
                    aria-invalid={Boolean(profileErrors.displayName)}
                    aria-describedby={profileErrors.displayName ? `${baseId}-displayName-err` : undefined}
                    onChange={(e) => {
                      setProfile((prev) => ({ ...prev, displayName: e.target.value }));
                      setProfileErrors((prev) => ({ ...prev, displayName: undefined }));
                    }}
                  />
                  {profileErrors.displayName && (
                    <p id={`${baseId}-displayName-err`} className="sp-error-text">
                      {profileErrors.displayName}
                    </p>
                  )}
                </div>

                <div className="sp-field">
                  <label htmlFor={`${baseId}-username`} className="sp-label">
                    Handle
                  </label>
                  <div className="sp-input-prefix-wrap">
                    <span className="sp-input-prefix" aria-hidden="true">
                      @
                    </span>
                    <input
                      id={`${baseId}-username`}
                      type="text"
                      className={`sp-input sp-input-with-prefix ${profileErrors.username ? 'is-error' : ''}`}
                      value={profile.username}
                      aria-invalid={Boolean(profileErrors.username)}
                      aria-describedby={profileErrors.username ? `${baseId}-username-err` : undefined}
                      onChange={(e) => {
                        setProfile((prev) => ({ ...prev, username: e.target.value }));
                        setProfileErrors((prev) => ({ ...prev, username: undefined }));
                      }}
                    />
                  </div>
                  {profileErrors.username && (
                    <p id={`${baseId}-username-err`} className="sp-error-text">
                      {profileErrors.username}
                    </p>
                  )}
                </div>
              </div>

              <div className="sp-field">
                <label htmlFor={`${baseId}-email`} className="sp-label">
                  Email address
                </label>
                <input
                  id={`${baseId}-email`}
                  type="email"
                  className={`sp-input ${profileErrors.email ? 'is-error' : ''}`}
                  value={profile.email}
                  aria-invalid={Boolean(profileErrors.email)}
                  aria-describedby={profileErrors.email ? `${baseId}-email-err` : undefined}
                  onChange={(e) => {
                    setProfile((prev) => ({ ...prev, email: e.target.value }));
                    setProfileErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                />
                {profileErrors.email && (
                  <p id={`${baseId}-email-err`} className="sp-error-text">
                    {profileErrors.email}
                  </p>
                )}
              </div>

              <div className="sp-field">
                <div className="sp-label-row">
                  <label htmlFor={`${baseId}-bio`} className="sp-label">
                    About / Workspace note
                  </label>
                  <span className={`sp-small ${profile.bio.length > MAX_BIO_LENGTH ? 'sp-error-text' : 'sp-muted'}`}>
                    {profile.bio.length}/{MAX_BIO_LENGTH}
                  </span>
                </div>
                <textarea
                  id={`${baseId}-bio`}
                  rows={3}
                  className={`sp-input sp-textarea ${profileErrors.bio ? 'is-error' : ''}`}
                  value={profile.bio}
                  aria-invalid={Boolean(profileErrors.bio)}
                  aria-describedby={profileErrors.bio ? `${baseId}-bio-err` : undefined}
                  onChange={(e) => {
                    setProfile((prev) => ({ ...prev, bio: e.target.value }));
                    setProfileErrors((prev) => ({ ...prev, bio: undefined }));
                  }}
                />
                {profileErrors.bio && (
                  <p id={`${baseId}-bio-err`} className="sp-error-text">
                    {profileErrors.bio}
                  </p>
                )}
              </div>

              <div className="sp-card-footer">
                <div className="sp-status-slot" role="status" aria-live="polite">
                  {profileStatus && (
                    <span className={profileStatus.type === 'error' ? 'sp-error-text' : 'sp-success-text'}>
                      {profileStatus.message}
                    </span>
                  )}
                </div>
                <div className="sp-btn-group">
                  <button
                    type="button"
                    className="sp-btn sp-btn-ghost"
                    disabled={!isProfileDirty || isSavingProfile}
                    onClick={handleResetProfile}
                  >
                    Reset
                  </button>
                  <button
                    type="submit"
                    className="sp-btn sp-btn-primary"
                    disabled={!isProfileDirty || isSavingProfile}
                  >
                    {isSavingProfile ? 'Saving...' : 'Save profile'}
                  </button>
                </div>
              </div>
            </form>
          </section>

          {/* SECTION 2: NOTIFICATION PREFERENCES */}
          <section
            id={`${baseId}-notifications`}
            ref={(el) => {
              sectionRefs.current.notifications = el;
            }}
            className="sp-card"
            aria-labelledby={`${baseId}-notifications-heading`}
          >
            <div className="sp-card-header">
              <div>
                <h2 id={`${baseId}-notifications-heading`} className="sp-section-title">
                  Notification Preferences
                </h2>
                <p className="sp-muted sp-small">Choose which note events reach you and how they are delivered.</p>
              </div>
              {notificationStatus && (
                <span className="sp-small sp-success-text" role="status" aria-live="polite">
                  {notificationStatus}
                </span>
              )}
            </div>

            <div className="sp-subsection">
              <h3 className="sp-subsection-title">Activity</h3>
              <div className="sp-divider-list">
                <ToggleSwitch
                  id={`${baseId}-notif-mentions`}
                  label="Shared notes & @mentions"
                  description="Get notified when someone shares a notebook or mentions you in a comment."
                  checked={notifications.mentionsAndShares}
                  onChange={(val) => updateNotificationFlag('mentionsAndShares', val)}
                />
                <ToggleSwitch
                  id={`${baseId}-notif-reminders`}
                  label="Note & task reminders"
                  description="Receive alerts for due dates on checklist items and pinned reminders."
                  checked={notifications.noteReminders}
                  onChange={(val) => updateNotificationFlag('noteReminders', val)}
                />
                <ToggleSwitch
                  id={`${baseId}-notif-sync`}
                  label="Sync conflict alerts"
                  description="Warn immediately if an offline edit conflicts with another device."
                  checked={notifications.syncConflictAlerts}
                  onChange={(val) => updateNotificationFlag('syncConflictAlerts', val)}
                />
                <ToggleSwitch
                  id={`${baseId}-notif-digest`}
                  label="Weekly writing digest"
                  description="A Sunday summary of notes created, tags used, and open action items."
                  checked={notifications.weeklyDigest}
                  onChange={(val) => updateNotificationFlag('weeklyDigest', val)}
                />
                <ToggleSwitch
                  id={`${baseId}-notif-product`}
                  label="Product updates & tips"
                  description="Occasional release notes about editor shortcuts and new features."
                  checked={notifications.productUpdates}
                  onChange={(val) => updateNotificationFlag('productUpdates', val)}
                />
              </div>
            </div>

            <div className="sp-subsection">
              <h3 className="sp-subsection-title">Delivery channels & timing</h3>
              <div className="sp-divider-list">
                <ToggleSwitch
                  id={`${baseId}-chan-inapp`}
                  label="In-app inbox"
                  description="Show badges and activity items inside the sidebar."
                  checked={notifications.channels.inApp}
                  onChange={(val) => updateNotificationChannel('inApp', val)}
                />
                <ToggleSwitch
                  id={`${baseId}-chan-email`}
                  label="Email"
                  description={`Send notifications to ${savedProfile.email}.`}
                  checked={notifications.channels.email}
                  onChange={(val) => updateNotificationChannel('email', val)}
                />
                <ToggleSwitch
                  id={`${baseId}-chan-push`}
                  label="Desktop push notifications"
                  description="Allow system notifications when the app is minimized."
                  checked={notifications.channels.push}
                  onChange={(val) => updateNotificationChannel('push', val)}
                />
              </div>

              <div className="sp-field sp-inline-select-row">
                <div>
                  <label htmlFor={`${baseId}-lead-time`} className="sp-label">
                    Default reminder timing
                  </label>
                  <p className="sp-muted sp-small">Applied to new due-date reminders on notes.</p>
                </div>
                <select
                  id={`${baseId}-lead-time`}
                  className="sp-select"
                  value={notifications.reminderLeadTime}
                  disabled={!notifications.noteReminders}
                  onChange={(e) =>
                    void commitNotifications({
                      ...notifications,
                      reminderLeadTime: e.target.value as ReminderLeadTime,
                    })
                  }
                >
                  <option value="at_time">At scheduled time</option>
                  <option value="10_min">10 minutes before</option>
                  <option value="1_hour">1 hour before</option>
                  <option value="1_day">1 day before</option>
                </select>
              </div>
            </div>
          </section>

          {/* SECTION 3: THEME */}
          <section
            id={`${baseId}-theme`}
            ref={(el) => {
              sectionRefs.current.theme = el;
            }}
            className="sp-card"
            aria-labelledby={`${baseId}-theme-heading`}
          >
            <div className="sp-card-header">
              <div>
                <h2 id={`${baseId}-theme-heading`} className="sp-section-title">
                  Theme
                </h2>
                <p className="sp-muted sp-small">Customize color mode, accent highlights, and editor typography.</p>
              </div>
            </div>

            <div className="sp-subsection">
              <span id={`${baseId}-mode-label`} className="sp-label">
                Color mode
              </span>
              <div className="sp-theme-grid" role="radiogroup" aria-labelledby={`${baseId}-mode-label`}>
                {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => {
                  const selected = theme.mode === mode;
                  const previewTone = mode === 'system' ? systemTheme : mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      className={`sp-theme-card ${selected ? 'is-selected' : ''}`}
                      onClick={() => updateTheme({ mode })}
                    >
                      <div className={`sp-theme-preview is-${previewTone}`} aria-hidden="true">
                        <div className="sp-preview-bar" />
                        <div className="sp-preview-line is-accent" />
                        <div className="sp-preview-line" />
                        <div className="sp-preview-line is-short" />
                      </div>
                      <span className="sp-theme-card-label">
                        {mode === 'light' ? 'Light' : mode === 'dark' ? 'Dark' : `System (${systemTheme})`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="sp-grid-2">
              <div className="sp-field">
                <span id={`${baseId}-accent-label`} className="sp-label">
                  Accent color
                </span>
                <div className="sp-swatch-row" role="radiogroup" aria-labelledby={`${baseId}-accent-label`}>
                  {ACCENT_OPTIONS.map((option) => {
                    const selected = theme.accent === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-label={option.label}
                        title={option.label}
                        className={`sp-swatch ${selected ? 'is-selected' : ''}`}
                        style={{ backgroundColor: option.hex }}
                        onClick={() => updateTheme({ accent: option.id })}
                      >
                        {selected && (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" aria-hidden="true">
                            <path d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="sp-field">
                <label htmlFor={`${baseId}-note-font`} className="sp-label">
                  Note editor typeface
                </label>
                <select
                  id={`${baseId}-note-font`}
                  className="sp-select"
                  value={theme.noteFont}
                  onChange={(e) => updateTheme({ noteFont: e.target.value as NoteFont })}
                >
                  <option value="sans">Clean Sans-serif</option>
                  <option value="serif">Editorial Serif</option>
                  <option value="mono">Monospace</option>
                </select>
              </div>
            </div>

            <ToggleSwitch
              id={`${baseId}-compact-list`}
              label="Compact note list"
              description="Fit more note titles on screen by hiding two-line snippet previews."
              checked={theme.compactList}
              onChange={(compactList) => updateTheme({ compactList })}
            />

            <div className={`sp-note-preview font-${theme.noteFont}`} aria-label="Live note theme preview">
              <div className="sp-note-preview-meta">
                <span className="sp-note-tag">#reading-notes</span>
                <span className="sp-muted sp-small">Edited just now</span>
              </div>
              <h3 className="sp-note-preview-title">Q4 Research Synthesis</h3>
              {!theme.compactList && (
                <p className="sp-note-preview-body">
                  Highlight key insights with <span className="sp-note-link">linked references</span> and keep daily
                  scratchpads distraction-free.
                </p>
              )}
            </div>
          </section>

          {/* SECTION 4: DELETE ACCOUNT */}
          <section
            id={`${baseId}-account`}
            ref={(el) => {
              sectionRefs.current.account = el;
            }}
            className="sp-card sp-card-danger"
            aria-labelledby={`${baseId}-account-heading`}
          >
            <div className="sp-card-header">
              <div>
                <h2 id={`${baseId}-account-heading`} className="sp-section-title sp-danger-title">
                  Delete Account
                </h2>
                <p className="sp-muted sp-small">
                  Permanently remove your account, notebooks, attachments, and shared links.
                </p>
              </div>
            </div>

            <div className="sp-danger-callout">
              <p className="sp-small">
                <strong>This action cannot be undone.</strong> All private notes, version history, and active shares
                associated with <strong>{savedProfile.email}</strong> will be permanently erased.
              </p>
            </div>

            <div className="sp-danger-actions">
              <div className="sp-btn-group">
                <button type="button" className="sp-btn sp-btn-secondary" onClick={handleExportNotes}>
                  Export notes backup (.json)
                </button>
                <button type="button" className="sp-btn sp-btn-danger" onClick={openDeleteModal}>
                  Delete account...
                </button>
              </div>
              {exportStatus && (
                <p className="sp-small sp-muted" role="status" aria-live="polite">
                  {exportStatus}
                </p>
              )}
            </div>
          </section>
        </main>
      </div>

      {/* DELETE ACCOUNT CONFIRMATION DIALOG */}
      {isDeleteModalOpen && (
        <div
          className="sp-modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isDeleting) {
              setIsDeleteModalOpen(false);
            }
          }}
        >
          <div
            className="sp-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={`${baseId}-delete-modal-title`}
            aria-describedby={`${baseId}-delete-modal-desc`}
          >
            <h2 id={`${baseId}-delete-modal-title`} className="sp-section-title sp-danger-title">
              Permanently delete account?
            </h2>
            <p id={`${baseId}-delete-modal-desc`} className="sp-muted sp-small">
              This will immediately revoke access and delete all notes for <strong>{savedProfile.email}</strong>.
            </p>

            <form onSubmit={handleConfirmDelete} className="sp-modal-form">
              <div className="sp-field">
                <label htmlFor={`${baseId}-delete-reason`} className="sp-label">
                  Reason for leaving (optional)
                </label>
                <select
                  id={`${baseId}-delete-reason`}
                  className="sp-select"
                  value={deleteReason}
                  onChange={(e) => setDeleteReason(e.target.value)}
                  disabled={isDeleting}
                >
                  <option value="">Prefer not to say</option>
                  <option value="switching_apps">Switching to another note-taking app</option>
                  <option value="missing_features">Missing features I need</option>
                  <option value="privacy">Privacy or data concerns</option>
                  <option value="temporary_account">No longer need this workspace</option>
                </select>
              </div>

              <div className="sp-field">
                <label htmlFor={`${baseId}-delete-confirm`} className="sp-label">
                  Type <code>{DELETE_CONFIRMATION_PHRASE}</code> to confirm
                </label>
                <input
                  ref={deleteInputRef}
                  id={`${baseId}-delete-confirm`}
                  type="text"
                  autoComplete="off"
                  placeholder={DELETE_CONFIRMATION_PHRASE}
                  className="sp-input"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  disabled={isDeleting}
                />
              </div>

              <label className="sp-checkbox-row">
                <input
                  type="checkbox"
                  checked={deleteAcknowledged}
                  onChange={(e) => setDeleteAcknowledged(e.target.checked)}
                  disabled={isDeleting}
                />
                <span className="sp-small">
                  I understand that all of my notes and backups cannot be recovered once deleted.
                </span>
              </label>

              {deleteError && (
                <p className="sp-error-text" role="alert">
                  {deleteError}
                </p>
              )}

              <div className="sp-modal-footer">
                <button
                  type="button"
                  className="sp-btn sp-btn-ghost"
                  disabled={isDeleting}
                  onClick={() => setIsDeleteModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="sp-btn sp-btn-danger" disabled={!canConfirmDelete}>
                  {isDeleting ? 'Deleting...' : 'Permanently delete account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const SETTINGS_PAGE_CSS = `
.sp-root {
  --sp-bg: #f8fafc;
  --sp-surface: #ffffff;
  --sp-surface-muted: #f1f5f9;
  --sp-border: #e2e8f0;
  --sp-text: #0f172a;
  --sp-muted: #475569;
  --sp-danger: #dc2626;
  --sp-danger-soft: rgba(220, 38, 38, 0.08);
  --sp-success: #059669;
  --sp-shadow: 0 1px 2px rgba(15, 23, 42, 0.05);
  min-height: 100vh;
  background: var(--sp-bg);
  color: var(--sp-text);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  line-height: 1.5;
  box-sizing: border-box;
}

.sp-root[data-theme="dark"] {
  --sp-bg: #0b1120;
  --sp-surface: #111827;
  --sp-surface-muted: #1e293b;
  --sp-border: #263244;
  --sp-text: #f1f5f9;
  --sp-muted: #94a3b8;
  --sp-danger: #f87171;
  --sp-danger-soft: rgba(248, 113, 113, 0.12);
  --sp-success: #34d399;
  --sp-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
}

.sp-root *, .sp-root *::before, .sp-root *::after {
  box-sizing: border-box;
}

.sp-header {
  border-bottom: 1px solid var(--sp-border);
  background: var(--sp-surface);
}

.sp-header-inner {
  max-width: 1024px;
  margin: 0 auto;
  padding: 20px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.sp-header-title-group {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.sp-page-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.sp-theme-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--sp-surface-muted);
  border: 1px solid var(--sp-border);
  font-size: 0.8125rem;
  font-weight: 500;
}

.sp-theme-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: var(--sp-accent);
}

.sp-layout {
  max-width: 1024px;
  margin: 0 auto;
  padding: 28px 24px 64px;
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: 28px;
  align-items: start;
}

.sp-sidebar {
  position: sticky;
  top: 20px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sp-nav-item {
  width: 100%;
  text-align: left;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 10px;
  padding: 10px 12px;
  cursor: pointer;
  color: var(--sp-text);
  display: flex;
  flex-direction: column;
  gap: 2px;
  transition: background 0.15s ease, border-color 0.15s ease;
}

.sp-nav-item:hover {
  background: var(--sp-surface-muted);
}

.sp-nav-item.is-active {
  background: var(--sp-surface);
  border-color: var(--sp-border);
  box-shadow: var(--sp-shadow);
}

.sp-nav-item.is-active .sp-nav-label {
  color: var(--sp-accent);
}

.sp-nav-item.is-danger .sp-nav-label {
  color: var(--sp-danger);
}

.sp-nav-label {
  font-size: 0.9375rem;
  font-weight: 600;
}

.sp-nav-sub {
  font-size: 0.75rem;
  color: var(--sp-muted);
}

.sp-main {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.sp-card {
  background: var(--sp-surface);
  border: 1px solid var(--sp-border);
  border-radius: 14px;
  padding: 24px;
  box-shadow: var(--sp-shadow);
  scroll-margin-top: 20px;
}

.sp-card-danger {
  border-color: rgba(220, 38, 38, 0.35);
}

.sp-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 20px;
}

.sp-section-title {
  margin: 0 0 4px;
  font-size: 1.125rem;
  font-weight: 650;
}

.sp-danger-title {
  color: var(--sp-danger);
}

.sp-subsection {
  margin-top: 20px;
}

.sp-subsection + .sp-subsection {
  padding-top: 20px;
  border-top: 1px solid var(--sp-border);
}

.sp-subsection-title {
  margin: 0 0 10px;
  font-size: 0.875rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--sp-muted);
}

.sp-muted {
  color: var(--sp-muted);
  margin: 0;
}

.sp-small {
  font-size: 0.8125rem;
}

.sp-pill {
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  background: var(--sp-accent-soft);
  color: var(--sp-accent);
  white-space: nowrap;
}

.sp-avatar-row {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.sp-avatar {
  width: 64px;
  height: 64px;
  border-radius: 999px;
  background: var(--sp-accent-soft);
  color: var(--sp-accent);
  font-weight: 700;
  font-size: 1.25rem;
  display: grid;
  place-items: center;
  overflow: hidden;
  border: 1px solid var(--sp-border);
  flex-shrink: 0;
}

.sp-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sp-avatar-actions {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.sp-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.sp-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 16px;
}

.sp-label-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}

.sp-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--sp-text);
}

.sp-input, .sp-select {
  width: 100%;
  padding: 9px 12px;
  font-size: 0.9375rem;
  border-radius: 8px;
  border: 1px solid var(--sp-border);
  background: var(--sp-bg);
  color: var(--sp-text);
  font-family: inherit;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.sp-input:focus, .sp-select:focus, .sp-btn:focus-visible, .sp-switch:focus-visible, .sp-theme-card:focus-visible, .sp-swatch:focus-visible, .sp-nav-item:focus-visible {
  outline: 2px solid var(--sp-accent);
  outline-offset: 2px;
}

.sp-input.is-error {
  border-color: var(--sp-danger);
}

.sp-textarea {
  resize: vertical;
  min-height: 82px;
}

.sp-input-prefix-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.sp-input-prefix {
  position: absolute;
  left: 12px;
  color: var(--sp-muted);
  font-size: 0.9375rem;
  pointer-events: none;
}

.sp-input-with-prefix {
  padding-left: 28px;
}

.sp-error-text {
  margin: 0;
  font-size: 0.8125rem;
  color: var(--sp-danger);
}

.sp-success-text {
  font-size: 0.8125rem;
  color: var(--sp-success);
  font-weight: 500;
}

.sp-card-footer {
  margin-top: 8px;
  padding-top: 16px;
  border-top: 1px solid var(--sp-border);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.sp-btn-group {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.sp-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-radius: 8px;
  padding: 8px 14px;
  font-size: 0.875rem;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  border: 1px solid transparent;
  transition: opacity 0.15s ease, background 0.15s ease, border-color 0.15s ease;
}

.sp-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.sp-btn-primary {
  background: var(--sp-accent);
  color: #ffffff;
}

.sp-btn-secondary {
  background: var(--sp-surface-muted);
  color: var(--sp-text);
  border-color: var(--sp-border);
}

.sp-btn-ghost {
  background: transparent;
  color: var(--sp-muted);
}

.sp-btn-ghost:hover:not(:disabled) {
  background: var(--sp-surface-muted);
  color: var(--sp-text);
}

.sp-btn-danger {
  background: var(--sp-danger);
  color: #ffffff;
}

.sp-divider-list > * + * {
  border-top: 1px solid var(--sp-border);
}

.sp-toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 0;
}

.sp-toggle-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sp-toggle-label {
  font-size: 0.9375rem;
  font-weight: 500;
  cursor: pointer;
}

.sp-switch {
  position: relative;
  width: 44px;
  height: 24px;
  border-radius: 999px;
  border: 1px solid var(--sp-border);
  background: var(--sp-surface-muted);
  padding: 2px;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.15s ease, border-color 0.15s ease;
}

.sp-switch.is-on {
  background: var(--sp-accent);
  border-color: var(--sp-accent);
}

.sp-switch-thumb {
  display: block;
  width: 18px;
  height: 18px;
  border-radius: 999px;
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  transform: translateX(0);
  transition: transform 0.15s ease;
}

.sp-switch.is-on .sp-switch-thumb {
  transform: translateX(20px);
}

.sp-inline-select-row {
  margin-top: 12px;
  padding-top: 16px;
  border-top: 1px solid var(--sp-border);
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 0;
}

.sp-inline-select-row .sp-select {
  width: auto;
  min-width: 190px;
}

.sp-theme-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-top: 10px;
}

.sp-theme-card {
  background: var(--sp-bg);
  border: 2px solid var(--sp-border);
  border-radius: 12px;
  padding: 10px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: var(--sp-text);
  text-align: left;
  transition: border-color 0.15s ease;
}

.sp-theme-card.is-selected {
  border-color: var(--sp-accent);
}

.sp-theme-preview {
  height: 62px;
  border-radius: 8px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  border: 1px solid rgba(148, 163, 184, 0.25);
}

.sp-theme-preview.is-light {
  background: #ffffff;
}

.sp-theme-preview.is-dark {
  background: #0f172a;
}

.sp-preview-bar {
  height: 8px;
  width: 45%;
  border-radius: 4px;
  background: rgba(148, 163, 184, 0.35);
}

.sp-preview-line {
  height: 6px;
  width: 90%;
  border-radius: 3px;
  background: rgba(148, 163, 184, 0.25);
}

.sp-preview-line.is-accent {
  width: 65%;
  background: var(--sp-accent);
}

.sp-preview-line.is-short {
  width: 55%;
}

.sp-theme-card-label {
  font-size: 0.8125rem;
  font-weight: 600;
}

.sp-swatch-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-top: 4px;
}

.sp-swatch {
  width: 30px;
  height: 30px;
  border-radius: 999px;
  border: 2px solid transparent;
  cursor: pointer;
  display: grid;
  place-items: center;
  transition: transform 0.12s ease;
}

.sp-swatch.is-selected {
  border-color: var(--sp-text);
  transform: scale(1.06);
}

.sp-note-preview {
  margin-top: 12px;
  padding: 16px;
  border-radius: 10px;
  background: var(--sp-bg);
  border: 1px solid var(--sp-border);
}

.sp-note-preview.font-sans {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}

.sp-note-preview.font-serif {
  font-family: Georgia, Cambria, "Times New Roman", serif;
}

.sp-note-preview.font-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.sp-note-preview-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}

.sp-note-tag {
  font-size: 0.75rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--sp-accent-soft);
  color: var(--sp-accent);
}

.sp-note-preview-title {
  margin: 0 0 4px;
  font-size: 1rem;
}

.sp-note-preview-body {
  margin: 0;
  font-size: 0.875rem;
  color: var(--sp-muted);
}

.sp-note-link {
  color: var(--sp-accent);
  text-decoration: underline;
}

.sp-danger-callout {
  padding: 12px 14px;
  border-radius: 10px;
  background: var(--sp-danger-soft);
  border: 1px solid rgba(220, 38, 38, 0.25);
  margin-bottom: 16px;
}

.sp-danger-callout p {
  margin: 0;
}

.sp-danger-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.sp-modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.6);
  display: grid;
  place-items: center;
  padding: 16px;
  z-index: 50;
}

.sp-modal {
  width: 100%;
  max-width: 460px;
  background: var(--sp-surface);
  color: var(--sp-text);
  border: 1px solid var(--sp-border);
  border-radius: 14px;
  padding: 24px;
  box-shadow: 0 20px 45px rgba(0, 0, 0, 0.25);
}

.sp-modal-form {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.sp-modal-form .sp-field {
  margin-bottom: 0;
}

.sp-checkbox-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  cursor: pointer;
}

.sp-checkbox-row input {
  margin-top: 3px;
  accent-color: var(--sp-danger);
}

.sp-modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 8px;
}

.sp-deleted-state {
  max-width: 460px;
  margin: 0 auto;
  padding: 96px 24px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

.sp-deleted-icon {
  width: 52px;
  height: 52px;
  border-radius: 999px;
  background: var(--sp-danger-soft);
  color: var(--sp-danger);
  display: grid;
  place-items: center;
}

.sp-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@media (max-width: 768px) {
  .sp-layout {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .sp-sidebar {
    position: static;
    flex-direction: row;
    overflow-x: auto;
    padding-bottom: 4px;
  }

  .sp-nav-item {
    width: auto;
    white-space: nowrap;
  }

  .sp-nav-sub {
    display: none;
  }

  .sp-grid-2, .sp-theme-grid {
    grid-template-columns: 1fr;
  }

  .sp-inline-select-row {
    flex-direction: column;
    align-items: flex-start;
  }
}
`;

export default SettingsPage;
