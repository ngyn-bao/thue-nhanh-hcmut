import { HttpError } from './db.mjs';

export function body(req) {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
        throw new HttpError(400, 'Yêu cầu phải có nội dung JSON.');
    }
    return req.body;
}

export function str(value, label, { max = 200, optional = false } = {}) {
    if (optional && value == null) return '';
    if (typeof value !== 'string' || value.length > max || (!optional && !value.trim())) {
        throw new HttpError(422, `${label} chưa hợp lệ.`);
    }
    return value.trim();
}

export function uuid(value, label = 'Mã dữ liệu') {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value ?? '')) {
        throw new HttpError(422, `${label} chưa hợp lệ.`);
    }
    return value;
}

export function int(value, label, min, max) {
    if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < min || value > max) {
        throw new HttpError(422, `${label} phải là số nguyên từ ${min} tới ${max}.`);
    }
    return value;
}

export function oneOf(value, choices, label) {
    if (!choices.includes(value)) throw new HttpError(422, `${label} chưa hợp lệ.`);
    return value;
}

export function bool(value, label) {
    if (typeof value !== 'boolean') throw new HttpError(422, `${label} chưa hợp lệ.`);
    return value;
}

export function date(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        throw new HttpError(422, 'Ngày bắt đầu phải theo định dạng YYYY-MM-DD.');
    }
    return value;
}

export function keys(value, max, label) {
    if (!Array.isArray(value) || value.length > max || value.some((item) => typeof item !== 'string')) {
        throw new HttpError(422, `${label} chưa hợp lệ.`);
    }
    return value;
}
