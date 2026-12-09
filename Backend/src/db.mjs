import { createClient } from '@supabase/supabase-js';

export class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

export function client(config, token) {
    return createClient(config.supabaseUrl, config.publishableKey, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
        global: { headers: token ? { Authorization: `Bearer ${token}` } : {} },
    });
}

export async function data(query) {
    const { data: result, error, status } = await query;
    if (!error) return result;
    if (error.code === '23P01') throw new HttpError(409, 'Thiết bị đã có lịch thuê trùng khoảng ngày này.');
    if (error.code === '23505') throw new HttpError(409, 'Dữ liệu này đã tồn tại.');
    if (error.code === '42501') throw new HttpError(403, 'Bạn chưa có quyền thực hiện thao tác này.');
    if (['PGRST116', 'P0002'].includes(error.code)) {
        throw new HttpError(404, 'Dữ liệu không tồn tại hoặc bạn chưa được cấp quyền.');
    }
    if (['P0001', '22023'].includes(error.code)) throw new HttpError(422, error.message);
    if (status >= 400 && status < 500 && error.code?.startsWith('22')) {
        throw new HttpError(422, 'Thông tin gửi lên chưa đúng định dạng.');
    }
    if (status >= 400 && status < 500 && error.code?.startsWith('23')) {
        throw new HttpError(422, 'Thông tin gửi lên chưa đáp ứng điều kiện của dữ liệu.');
    }
    if (status === 401) throw new HttpError(401, 'Phiên đăng nhập đã hết hạn.');
    console.error('Supabase request failed', error.code, error.message);
    throw new HttpError(502, 'Lỗi kết nối dữ liệu. Vui lòng thử lại.');
}

export async function loadUser(config, authorization) {
    const token = authorization?.match(/^Bearer (\S+)$/i)?.[1];
    if (!token) throw new HttpError(401, 'Vui lòng đăng nhập.');
    const db = client(config, token);
    const { data: identity, error } = await db.auth.getUser(token);
    if (error || !identity.user) throw new HttpError(401, 'Phiên đăng nhập đã hết hạn.');
    return { db, user: identity.user };
}

export async function signImage(db, bucket, path) {
    if (!path) return '';
    const { data: signed, error } = await db.storage.from(bucket).createSignedUrl(path, 300);
    if (error) return '';
    return signed.signedUrl;
}

export async function settleTransfer(db, config, { code, amount, reference }) {
    return data(db.rpc('settle_transfer', {
        p_secret: config.settlementSecret,
        p_payment_code: code,
        p_amount: amount,
        p_provider_ref: reference,
    }));
}
