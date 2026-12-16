import { PayOS } from '@payos/node';
import QRCode from 'qrcode';

function conflict(message) {
    return Object.assign(new Error(message), { status: 409 });
}

function merchant(config) {
    const { mode, clientId, apiKey, checksumKey } = config;
    if (mode !== 'payos' || !clientId || !apiKey || !checksumKey) {
        throw new Error('Kênh payOS chưa được cấu hình.');
    }
    return new PayOS({ clientId, apiKey, checksumKey, timeout: 8000, maxRetries: 1 });
}

async function openOrRecoverLink(requests, details) {
    try {
        return await requests.create(details);
    } catch (error) {
        // A previous click or a POST whose response was lost may already own this code.
        try {
            return await requests.get(details.orderCode);
        } catch {
            throw new Error('Chưa lấy được phiên thanh toán từ payOS.', { cause: error });
        }
    }
}

export async function paymentSession(order, config) {
    if (order.status !== 'pending_payment') {
        throw conflict('Chỉ đơn đã được chủ đồ duyệt và đang chờ thanh toán mới mở được phiên thanh toán.');
    }
    const expires = Date.parse(order.expires_at);
    if (!Number.isFinite(expires) || expires <= Date.now()) {
        throw conflict('Đã hết thời hạn thanh toán. Vui lòng làm mới danh sách đơn.');
    }
    const amount = order.total_amount;
    const orderCode = Number(order.payment_code);
    if (!Number.isSafeInteger(amount) || amount <= 0 || !Number.isSafeInteger(orderCode) || orderCode <= 0) {
        throw new Error('Số tiền hoặc mã thanh toán trong đơn không hợp lệ.');
    }
    const session = {
        amount, code: String(orderCode), mode: config.mode, status: order.status,
        qrUrl: null, checkoutUrl: null, bank: null, account: null,
    };
    if (config.mode === 'demo') return session;

    const dashboard = new URL('/dashboard', config.frontendUrl).href;
    const link = await openOrRecoverLink(merchant(config).paymentRequests, {
        orderCode,
        amount,
        description: ('TN' + orderCode.toString(36).toUpperCase()).slice(-9),
        cancelUrl: dashboard,
        returnUrl: dashboard,
        expiredAt: Math.floor(expires / 1000),
    });
    if (link.orderCode !== orderCode || link.amount !== amount || (link.currency && link.currency !== 'VND')) {
        throw new Error('Thông tin đơn tại payOS không khớp.');
    }
    if (link.status !== 'PENDING' || (link.amountPaid ?? 0) !== 0 || Date.now() >= expires) {
        throw conflict('Phiên thanh toán đã đóng hoặc đang đối soát. Vui lòng làm mới danh sách đơn.');
    }
    // GET returns an id and status but omits the bank QR payload and checkoutUrl.
    const linkId = link.paymentLinkId ?? link.id;
    if (typeof linkId !== 'string' || !/^[a-zA-Z0-9-]+$/.test(linkId)) {
        throw new Error('Thiếu mã liên kết payOS.');
    }
    const checkout = new URL(link.checkoutUrl ?? `https://pay.payos.vn/web/${linkId}`);
    if (checkout.protocol !== 'https:' || !checkout.hostname.endsWith('.payos.vn') || checkout.username || checkout.password) {
        throw new Error('Đường dẫn thanh toán payOS không hợp lệ.');
    }
    session.checkoutUrl = checkout.href;
    if (link.qrCode) session.qrUrl = await QRCode.toDataURL(link.qrCode, { width: 320, margin: 4 });
    session.bank = link.bin ?? null;
    session.account = link.accountNumber ?? null;
    return session;
}

export async function verifyPayOS(payload, config) {
    const data = await merchant(config).webhooks.verify(payload);
    if (typeof payload.success !== 'boolean' || typeof payload.code !== 'string') {
        throw new Error('Thông báo thiếu kết quả thanh toán.');
    }
    if (data.code !== '00' || !payload.success || payload.code !== '00') return null;

    // payOS sends its signed documentation example to register the webhook URL.
    if (data.orderCode === 123 && data.reference === 'TF230204212323'
        && data.paymentLinkId === '124c33293c43417ab7879e14c8d9eb18') return null;
    if (data.currency !== 'VND' || !Number.isSafeInteger(data.amount) || data.amount <= 0
        || !Number.isSafeInteger(data.orderCode) || data.orderCode <= 0 || !data.reference.trim()) {
        throw new Error('Thông tin giao dịch ghi có không hợp lệ.');
    }
    return { code: data.orderCode, amount: data.amount, reference: data.reference };
}

export async function reconcilePayOS(order, config) {
    if (config.mode !== 'payos' || order.status !== 'pending_payment') return null;
    const expires = Date.parse(order.expires_at);
    if (!Number.isFinite(expires) || expires <= Date.now()) return null;
    const amount = order.total_amount;
    const orderCode = Number(order.payment_code);
    if (!Number.isSafeInteger(amount) || amount <= 0 || !Number.isSafeInteger(orderCode) || orderCode <= 0) return null;
    let link;
    try {
        link = await merchant(config).paymentRequests.get(orderCode);
    } catch {
        return null;
    }
    if (!link || link.status !== 'PAID' || link.orderCode !== orderCode || link.amount !== amount
        || (link.amountPaid ?? 0) !== amount || (link.amountRemaining ?? 0) !== 0) {
        return null;
    }
    const txRef = Array.isArray(link.transactions)
        ? link.transactions.find((t) => typeof t?.reference === 'string' && t.reference.trim())?.reference.trim()
        : '';
    const reference = txRef || (typeof link.id === 'string' ? link.id.trim() : '');
    if (!reference) return null;
    return { code: orderCode, amount, reference };
}
