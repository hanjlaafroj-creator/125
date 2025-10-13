const STORAGE_KEY = 'hanjlaHarryGeminiApiKey_v1';

const isBrowser = (): boolean => typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

export const getStoredGeminiApiKey = (): string => {
    if (!isBrowser()) {
        return '';
    }

    try {
        return window.localStorage.getItem(STORAGE_KEY) ?? '';
    } catch (error) {
        console.warn('Unable to read Gemini API key from storage', error);
        return '';
    }
};

export const saveGeminiApiKey = (apiKey: string): void => {
    if (!isBrowser()) {
        return;
    }

    try {
        window.localStorage.setItem(STORAGE_KEY, apiKey);
    } catch (error) {
        console.error('Unable to persist Gemini API key', error);
    }
};

export const clearGeminiApiKey = (): void => {
    if (!isBrowser()) {
        return;
    }

    try {
        window.localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
        console.error('Unable to clear Gemini API key', error);
    }
};
