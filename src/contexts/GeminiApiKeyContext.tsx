import React, { createContext, useContext, useMemo, useState, useCallback, ReactNode, useEffect } from 'react';
import { clearGeminiApiKey, getStoredGeminiApiKey, saveGeminiApiKey } from '../utils/geminiApiKeyStorage.ts';

interface GeminiApiKeyContextType {
    apiKey: string;
    hasApiKey: boolean;
    setApiKey: (apiKey: string) => void;
    clearApiKey: () => void;
}

const GeminiApiKeyContext = createContext<GeminiApiKeyContextType | undefined>(undefined);

export const useGeminiApiKey = (): GeminiApiKeyContextType => {
    const context = useContext(GeminiApiKeyContext);
    if (!context) {
        throw new Error('useGeminiApiKey must be used within a GeminiApiKeyProvider');
    }
    return context;
};

export const GeminiApiKeyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [apiKey, setApiKeyState] = useState<string>('');

    useEffect(() => {
        setApiKeyState(getStoredGeminiApiKey());
    }, []);

    const setApiKey = useCallback((nextKey: string) => {
        const trimmed = nextKey.trim();
        setApiKeyState(trimmed);

        if (trimmed) {
            saveGeminiApiKey(trimmed);
        } else {
            clearGeminiApiKey();
        }
    }, []);

    const clearApiKeyHandler = useCallback(() => {
        setApiKeyState('');
        clearGeminiApiKey();
    }, []);

    const value = useMemo<GeminiApiKeyContextType>(() => ({
        apiKey,
        hasApiKey: apiKey.length > 0,
        setApiKey,
        clearApiKey: clearApiKeyHandler,
    }), [apiKey, setApiKey, clearApiKeyHandler]);

    return (
        <GeminiApiKeyContext.Provider value={value}>
            {children}
        </GeminiApiKeyContext.Provider>
    );
};
