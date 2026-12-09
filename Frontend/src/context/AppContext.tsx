import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { api, supabase } from '../api';
import type { Account, Catalog } from '../types/api';

function useAppState() {
    const [session, setSession] = useState<Session | null>(null);
    const [authReady, setAuthReady] = useState(!supabase);
    const [catalog, setCatalog] = useState<Catalog>({ products: [], seasonalMultiplier: 1 });
    const [catalogLoading, setCatalogLoading] = useState(true);
    const [catalogError, setCatalogError] = useState('');
    const [account, setAccount] = useState<Account | null>(null);
    const [accountError, setAccountError] = useState('');
    const [selectedCampus, setSelectedCampus] = useState('Toàn khu ĐHQG-HCM');
    const [toast, setToast] = useState('');
    const timer = useRef<number>();
    const generation = useRef(0);
    const request = useRef(0);
    const sessionRef = useRef<string>();
    const showToast = useCallback((message: string) => {
        clearTimeout(timer.current);
        setToast(message);
        timer.current = window.setTimeout(() => setToast(''), 4500);
    }, []);

    useEffect(() => {
        if (!supabase) return;
        const subscription = supabase.auth.onAuthStateChange((_event, value) => {
            if (sessionRef.current !== value?.user.id) {
                sessionRef.current = value?.user.id;
                generation.current++;
                setAccount(null);
                setAccountError('');
            }
            setSession(value);
            setAuthReady(true);
        }).data.subscription;
        return () => { subscription.unsubscribe(); clearTimeout(timer.current); };
    }, []);

    const refreshCatalog = useCallback(async () => {
        const version = ++request.current;
        try {
            const value = await api<Catalog>('/catalog');
            if (version === request.current) { setCatalog(value); setCatalogError(''); }
        } catch (error) {
            if (version === request.current) setCatalogError(error instanceof Error ? error.message : 'Không tải được danh sách thiết bị.');
        } finally {
            if (version === request.current) setCatalogLoading(false);
        }
    }, []);
    const refreshAccount = useCallback(async () => {
        if (!sessionRef.current) return;
        const version = generation.current;
        try {
            const value = await api<Account>('/account');
            if (version === generation.current) { setAccount(value); setAccountError(''); }
        } catch (error) {
            if (version === generation.current) setAccountError(error instanceof Error ? error.message : 'Không tải được tài khoản.');
        }
    }, []);
    useEffect(() => { if (authReady) void refreshCatalog(); }, [authReady, refreshCatalog]);
    useEffect(() => { if (session?.user.id) void refreshAccount(); }, [session?.user.id, refreshAccount]);
    const mutate = async <T = { id?: string }>(path: string, body: object) => {
        const result = await api<T>(path, body);
        await Promise.all([refreshAccount(), refreshCatalog()]);
        return result;
    };
    return { session, authReady, account, accountError, refreshAccount, ...catalog, catalogLoading, catalogError, refreshCatalog,
        selectedCampus, setSelectedCampus, toast, showToast, mutate };
}

const AppContext = createContext<ReturnType<typeof useAppState> | null>(null);
export function AppProvider({ children }: { children: ReactNode }) {
    const value = useAppState();
    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useApp() {
    const context = useContext(AppContext);
    if (!context) throw new Error('Thiếu AppProvider.');
    return context;
}

