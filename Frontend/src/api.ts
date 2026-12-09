import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;
export const supabase = url && key ? createClient(url, key, {
    auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
}) : null;

export function authClient() {
    if (!supabase) throw new Error('Thiếu cấu hình Supabase. Hãy kiểm tra Frontend/.env và khởi động lại Vite.');
    return supabase;
}

const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace(/\/$/, '');

export async function api<T>(path: string, body?: object, signal?: AbortSignal): Promise<T> {
    const session = supabase ? (await supabase.auth.getSession()).data.session : null;
    const headers = new Headers({ Accept: 'application/json' });
    if (session) headers.set('Authorization', 'Bearer ' + session.access_token);
    if (body !== undefined) headers.set('Content-Type', 'application/json');
    let response: Response;
    try {
        response = await fetch(apiBase + path, {
            method: body === undefined ? 'GET' : 'POST', headers, signal,
            body: body === undefined ? undefined : JSON.stringify(body)
        });
    } catch (error) {
        if (signal?.aborted) throw error;
        throw new Error('Chưa kết nối được máy chủ. Hãy kiểm tra dịch vụ Backend và thử lại.');
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(typeof data.error === 'string' ? data.error : data.error?.message || data.message || 'Yêu cầu thất bại (' + response.status + ').');
    return data as T;
}

export const imageTypes = 'image/jpeg,image/png,image/webp';
export function checkImage(file: File) {
    if (!imageTypes.split(',').includes(file.type) || file.size <= 0 || file.size > 5 * 1024 * 1024) {
        throw new Error('Vui lòng chọn ảnh JPG, PNG hoặc WEBP có dung lượng tối đa 5 MB.');
    }
}

export async function uploadPhoto(bucket: 'verification' | 'listings' | 'evidence', userId: string, file: File) {
    checkImage(file);
    const storage = authClient().storage.from(bucket);
    const suffix = file.type === 'image/jpeg' ? 'jpg' : file.type.slice(6);
    const path = userId + '/' + crypto.randomUUID() + '.' + suffix;
    const { error } = await storage.upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw error;
    return bucket === 'listings' ? storage.getPublicUrl(path).data.publicUrl : path;
}

