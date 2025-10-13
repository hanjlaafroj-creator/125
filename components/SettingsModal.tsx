import React, { useState, useEffect } from 'react';
import { useTheme } from '../src/contexts/ThemeContext.tsx';
import { CloseIcon, PaletteIcon, SunIcon, MoonIcon, FacebookIcon, KeyIcon, EyeIcon, EyeSlashIcon } from './IconComponents.tsx';
import CustomColorPicker from './CustomColorPicker.tsx';
import { AppThemeSettings, GlobalFontOptions, SelectedGlobalFontFamily, DEFAULT_THEME_SETTINGS, darkenColor, getContrastingTextColor, isValidHexColor } from '../types.ts';
import { useFacebookPage } from '../src/contexts/FacebookPageContext.tsx';
import Spinner from './Spinner.tsx';
import { useGeminiApiKey } from '../src/contexts/GeminiApiKeyContext.tsx';

// --- THEME SETTINGS COMPONENT ---
const FormRow: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
    <div className="grid grid-cols-12 gap-2 items-center mb-3 last:mb-0">
        <label className="col-span-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
            {label}
        </label>
        <div className="col-span-8">{children}</div>
    </div>
);

const ThemeSettings: React.FC = () => {
    const [themeSettings, setThemeSettings] = useState<AppThemeSettings>(() => {
        const saved = localStorage.getItem('aiContentCardThemeSettings_v1');
        return saved ? JSON.parse(saved) : DEFAULT_THEME_SETTINGS;
    });
    const [activeColorPicker, setActiveColorPicker] = useState<string | null>(null);

    const handleThemeSettingChange = <K extends keyof AppThemeSettings>(key: K, value: AppThemeSettings[K]) => {
        setThemeSettings(prev => ({ ...prev, [key]: value }));
    };
    
    const getSafeColor = (color: string, defaultColor: string): string => isValidHexColor(color) ? color : defaultColor;

    useEffect(() => {
        const { globalFontFamily, primaryColor, backgroundType, backgroundSolidColor, backgroundGradientStart, backgroundGradientEnd, backgroundGradientDirection } = themeSettings;
        const safePrimaryColor = getSafeColor(primaryColor, DEFAULT_THEME_SETTINGS.primaryColor);
        document.documentElement.style.setProperty('--app-font-family', globalFontFamily);
        document.documentElement.style.setProperty('--app-primary-color', safePrimaryColor);
        document.documentElement.style.setProperty('--app-primary-color-hover', darkenColor(safePrimaryColor, 10));
        document.documentElement.style.setProperty('--app-primary-color-text', getContrastingTextColor(safePrimaryColor));
        document.body.style.background = backgroundType === 'solid'
            ? getSafeColor(backgroundSolidColor, DEFAULT_THEME_SETTINGS.backgroundSolidColor)
            : `linear-gradient(${backgroundGradientDirection}, ${getSafeColor(backgroundGradientStart, DEFAULT_THEME_SETTINGS.backgroundGradientStart)}, ${getSafeColor(backgroundGradientEnd, DEFAULT_THEME_SETTINGS.backgroundGradientEnd)})`;
        localStorage.setItem('aiContentCardThemeSettings_v1', JSON.stringify(themeSettings));
    }, [themeSettings]);

    return (
        <div className="p-6 space-y-6">
            <FormRow label="Primary Color"><CustomColorPicker label="Primary theme color" value={themeSettings.primaryColor} onChange={(c) => handleThemeSettingChange('primaryColor', c)} isOpen={activeColorPicker === 'themePrimary'} onToggle={() => setActiveColorPicker(p => p === 'themePrimary' ? null : 'themePrimary')} /></FormRow>
            <FormRow label="Global Font"><select value={themeSettings.globalFontFamily} onChange={e => handleThemeSettingChange('globalFontFamily', e.target.value as SelectedGlobalFontFamily)} className="w-full p-2 border rounded-md bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200">{Object.entries(GlobalFontOptions).map(([val, name]) => <option key={val} value={val}>{name}</option>)}</select></FormRow>
        </div>
    );
};

// --- FACEBOOK SETTINGS COMPONENT ---
const FacebookSettings: React.FC = () => {
    const { isAuthenticated, activePage, login, logout, isLoading, loginError } = useFacebookPage();
    const [token, setToken] = useState('');

    const handleLogin = () => {
        if (token.trim()) {
            login(token).then(() => {
                // Clear token from input after successful login attempt
                setToken('');
            });
        }
    };

    return (
        <div className="p-6 space-y-6">
            {isAuthenticated && activePage ? (
                <div className="rounded-xl border border-green-200/60 bg-green-50/60 p-4 shadow-sm dark:border-green-500/40 dark:bg-green-900/20">
                    <p className="text-sm font-semibold uppercase tracking-wide text-green-600 dark:text-green-300">Connected</p>
                    <p className="mt-1 text-sm text-green-700 dark:text-green-200">Active Page: <strong>{activePage.name}</strong></p>
                </div>
            ) : (
                <div className="rounded-xl border border-yellow-200/60 bg-yellow-50/70 p-4 shadow-sm dark:border-yellow-400/40 dark:bg-yellow-900/30">
                    <p className="text-sm font-semibold uppercase tracking-wide text-yellow-700 dark:text-yellow-300">Not Connected</p>
                    <p className="mt-1 text-sm text-yellow-800 dark:text-yellow-100">Connect your Facebook account to use page-related features.</p>
                </div>
            )}

            <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Facebook User Access Token</label>
                <input
                    type="password"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="Paste your token here"
                    className="w-full mt-2 rounded-lg border border-gray-200 bg-white p-3 text-sm text-gray-900 shadow-sm focus:border-primary focus:ring-2 focus:ring-primary/40 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
                />
                 <a href="https://developers.facebook.com/tools/explorer/" target="_blank" rel="noopener noreferrer" className="text-xs text-primary/80 hover:text-primary hover:underline mt-1 block">
                    How to get a User Access Token?
                </a>
                {loginError && <p className="text-xs text-red-500 mt-1">{loginError}</p>}
            </div>

            <div className="flex justify-end gap-3 pt-6">
                {isAuthenticated && (
                    <button onClick={logout} className="px-4 py-2 text-sm rounded-md bg-red-600 text-white hover:bg-red-700">
                        Logout
                    </button>
                )}
                <button
                    onClick={handleLogin}
                    disabled={isLoading || !token.trim()}
                    className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2 text-sm font-semibold text-primary-text shadow-sm transition disabled:cursor-not-allowed disabled:opacity-50 hover:bg-primary-hover"
                >
                    {isLoading ? <Spinner size="sm" /> : (isAuthenticated ? 'Reconnect' : 'Connect')}
                </button>
            </div>
        </div>
    );
};


// --- GEMINI API SETTINGS COMPONENT ---
const GeminiApiSettings: React.FC = () => {
    const { apiKey, setApiKey, clearApiKey, hasApiKey } = useGeminiApiKey();
    const [draftKey, setDraftKey] = useState(apiKey);
    const [showKey, setShowKey] = useState(false);
    const [statusMessage, setStatusMessage] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        setDraftKey(apiKey);
    }, [apiKey]);

    useEffect(() => {
        if (!statusMessage || typeof window === 'undefined') {
            return;
        }

        const timeout = window.setTimeout(() => setStatusMessage(null), 3000);
        return () => window.clearTimeout(timeout);
    }, [statusMessage]);

    const handleSave = () => {
        setApiKey(draftKey);
        setStatusMessage('Gemini API key saved to this browser.');
    };

    const handleClear = () => {
        clearApiKey();
        setDraftKey('');
        setStatusMessage('Gemini API key removed.');
    };

    const handleCopy = async () => {
        if (!draftKey.trim() || typeof navigator === 'undefined' || !navigator.clipboard) {
            return;
        }

        try {
            await navigator.clipboard.writeText(draftKey.trim());
            setCopied(true);
            setStatusMessage('Key copied to clipboard.');
        } catch (error) {
            console.error('Failed to copy Gemini API key', error);
            setStatusMessage('Unable to copy the key. Try manually instead.');
        }
    };

    const isDirty = draftKey.trim() !== apiKey;

    return (
        <div className="p-6 space-y-8">
            <div className="overflow-hidden rounded-2xl border border-primary/10 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent shadow-sm dark:border-primary/20 dark:from-primary/15 dark:via-primary/5">
                <div className="bg-primary/90 px-6 py-4 text-primary-text">
                    <p className="text-sm font-semibold uppercase tracking-wider opacity-80">Gemini workspace</p>
                    <h3 className="text-lg font-bold">Bring Google AI Studio into your toolkit</h3>
                </div>
                <div className="space-y-3 px-6 py-5 text-sm text-gray-700 dark:text-gray-200">
                    <p>Store your Gemini API key privately in this browser to enable AI assistance across writing, planning, and publishing flows.</p>
                    <ul className="space-y-2 text-xs text-gray-500 dark:text-gray-400">
                        <li className="flex items-center gap-2"><span className="inline-flex h-2 w-2 rounded-full bg-primary" aria-hidden="true" />Key never leaves your device</li>
                        <li className="flex items-center gap-2"><span className="inline-flex h-2 w-2 rounded-full bg-primary" aria-hidden="true" />Switch tabs to update instantly</li>
                        <li className="flex items-center gap-2"><span className="inline-flex h-2 w-2 rounded-full bg-primary" aria-hidden="true" />Remove the key anytime</li>
                    </ul>
                </div>
            </div>

            <div className="space-y-3">
                <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400" htmlFor="gemini-api-key">Gemini API key</label>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                    <div className="flex w-full flex-1 items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 shadow-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30 dark:border-gray-600 dark:bg-gray-700">
                        <input
                            id="gemini-api-key"
                            type={showKey ? 'text' : 'password'}
                            value={draftKey}
                            onChange={event => {
                                setDraftKey(event.target.value);
                                setCopied(false);
                            }}
                            placeholder="AI Studio key starting with AI..."
                            className="w-full bg-transparent py-1 text-sm text-gray-900 outline-none placeholder:text-gray-400 dark:text-gray-100 dark:placeholder:text-gray-400"
                        />
                        <button
                            type="button"
                            onClick={() => setShowKey(prev => !prev)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-600"
                            aria-label={showKey ? 'Hide API key' : 'Show API key'}
                        >
                            {showKey ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                        </button>
                    </div>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={handleCopy}
                            disabled={!draftKey.trim()}
                            className="inline-flex items-center justify-center rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-600 dark:text-gray-200 dark:hover:border-primary/80 dark:hover:text-primary/80"
                        >
                            {copied ? 'Copied' : 'Copy'}
                        </button>
                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={!draftKey.trim() || !isDirty}
                            className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-primary-text shadow-sm transition disabled:cursor-not-allowed disabled:opacity-50 hover:bg-primary-hover"
                        >
                            Save
                        </button>
                    </div>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Need a key? Create one in <a href="https://aistudio.google.com/app/apikey" className="text-primary hover:underline" target="_blank" rel="noreferrer">Google AI Studio</a>.</p>
            </div>

            <div className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-gray-50/60 p-5 text-sm text-gray-600 shadow-inner dark:border-gray-700 dark:bg-gray-800/80 dark:text-gray-300 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Status</p>
                    <p className="mt-1 text-sm font-medium text-gray-700 dark:text-gray-100">
                        {statusMessage ? statusMessage : hasApiKey ? 'API key detected and ready to use.' : 'No API key saved yet.'}
                    </p>
                </div>
                <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
                    <span className={`inline-flex items-center justify-center rounded-full px-3 py-1 text-xs font-semibold ${hasApiKey ? 'bg-green-500/15 text-green-600 dark:bg-green-500/20 dark:text-green-200' : 'bg-red-500/10 text-red-500 dark:bg-red-500/20 dark:text-red-200'}`}>
                        {hasApiKey ? 'Connected' : 'Not connected'}
                    </span>
                    {hasApiKey && (
                        <button
                            type="button"
                            onClick={handleClear}
                            className="inline-flex items-center justify-center rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-500/40 dark:text-red-200 dark:hover:bg-red-500/20"
                        >
                            Remove key
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- MAIN SETTINGS MODAL ---
interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}
type Tab = 'appearance' | 'facebook' | 'ai';

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
    const { theme, toggleTheme } = useTheme();
    const [activeTab, setActiveTab] = useState<Tab>('appearance');

    if (!isOpen) return null;

    const TabButton: React.FC<{ tabId: Tab; icon: React.ReactNode; label: string; description: string }> = ({ tabId, icon, label, description }) => {
        const isActive = activeTab === tabId;
        return (
            <button
                onClick={() => setActiveTab(tabId)}
                className={`flex flex-1 items-center gap-3 rounded-2xl border px-4 py-3 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    isActive
                        ? 'border-transparent bg-primary text-primary-text shadow-lg shadow-primary/20'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-primary/40 hover:text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:border-primary/40'
                }`}
            >
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl text-lg ${isActive ? 'bg-white/20 text-primary-text' : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-200'}`}>
                    {icon}
                </span>
                <span>
                    <span className={`block text-sm font-semibold ${isActive ? 'text-primary-text' : 'text-inherit'}`}>{label}</span>
                    <span className={`mt-0.5 block text-xs ${isActive ? 'text-primary-text/80' : 'text-gray-500 dark:text-gray-400'}`}>{description}</span>
                </span>
            </button>
        );
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur" onClick={onClose}>
            <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-gray-200 bg-gradient-to-br from-gray-50 via-white to-gray-100 shadow-2xl dark:border-gray-700 dark:from-gray-900 dark:via-gray-900 dark:to-gray-900" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between gap-4 border-b border-gray-200 bg-white/70 px-6 py-5 dark:border-gray-700 dark:bg-gray-900/60">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Control Center</p>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Settings</h2>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Customize how the workspace looks, connects, and collaborates with AI.</p>
                    </div>
                    <button onClick={onClose} className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700" aria-label="Close settings">
                        <CloseIcon />
                    </button>
                </div>

                <div className="grid gap-4 border-b border-gray-200 px-6 py-4 text-sm dark:border-gray-700 md:grid-cols-3">
                    <TabButton tabId="appearance" icon={<PaletteIcon className="h-5 w-5" />} label="Appearance" description="Colors, fonts, and mood" />
                    <TabButton tabId="facebook" icon={<FacebookIcon className="h-5 w-5" />} label="Facebook" description="Connect and manage pages" />
                    <TabButton tabId="ai" icon={<KeyIcon className="h-5 w-5" />} label="Gemini API" description="Securely manage your key" />
                </div>

                <div className="flex-grow overflow-y-auto px-2 pb-2">
                    {activeTab === 'appearance' && <ThemeSettings />}
                    {activeTab === 'facebook' && <FacebookSettings />}
                    {activeTab === 'ai' && <GeminiApiSettings />}
                </div>

                <div className="flex flex-col gap-4 border-t border-gray-200 bg-white/80 px-6 py-4 text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-900/70 dark:text-gray-400 md:flex-row md:items-center md:justify-between">
                    <span>Manage your application settings.</span>
                    <button onClick={toggleTheme} className="inline-flex items-center gap-2 rounded-xl bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700" aria-label="Toggle theme">
                        {theme === 'light' ? <MoonIcon className="w-5 h-5"/> : <SunIcon className="w-5 h-5"/>}
                        <span>{theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SettingsModal;
