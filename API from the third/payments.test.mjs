import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { paymentSession, reconcilePayOS, verifyPayOS } from './payments.mjs';

// Public test vector published in payOS documentation, not a merchant credential.
const fixtureKey = '1a54716c8f0efb2744fb28b6e38b25da7f67a925d98bc1c18bd8faaecadd7675';
const config = { mode: 'payos', clientId: 'test', apiKey: 'test', checksumKey: fixtureKey, frontendUrl: 'http://localhost:5173' };
const fixture = {
    code: '00', desc: 'success', success: true,
    data: {
        orderCode: 123, amount: 3000, description: 'VQRIO123', accountNumber: '12345678',
        reference: 'TF230204212323', transactionDateTime: '2023-02-04 18:25:00', currency: 'VND',
        paymentLinkId: '124c33293c43417ab7879e14c8d9eb18', code: '00', desc: 'Thành công',
        counterAccountBankId: '', counterAccountBankName: '', counterAccountName: '',
        counterAccountNumber: '', virtualAccountName: '', virtualAccountNumber: '',
    },
    signature: '412e915d2871504ed31be63c8f62a149a4410d34c4c42affc9006ef9917eaa03',
};
function sign(data) {
    const fields = Object.keys(data).sort().map(key => {
        const value = Array.isArray(data[key]) ? JSON.stringify(data[key]) : data[key] ?? '';
        return `${key}=${value}`;
    });
    return createHmac('sha256', fixtureKey).update(fields.join('&')).digest('hex');
}
function order() {
    return { status: 'pending_payment', payment_code: 123456, total_amount: 52000, expires_at: new Date(Date.now() + 900000).toISOString() };
}
const apiResponse = data => Response.json({ code: '00', desc: 'success', data, signature: sign(data) });

test('mẫu xác thực webhook chính thức không ghi có', async () => {
    assert.equal(await verifyPayOS(fixture, config), null);
});

test('thông báo hợp lệ chỉ trả mã, số tiền và tham chiếu đã ký', async () => {
    const data = { ...fixture.data, orderCode: 123456, amount: 52000, reference: 'BANK-001' };
    const signed = { ...fixture, data, signature: sign(data) };
    assert.deepEqual(await verifyPayOS(signed, config), { code: 123456, amount: 52000, reference: 'BANK-001' });
    await assert.rejects(verifyPayOS({ ...signed, data: { ...data, amount: 1 } }, config));
    const failed = { ...data, code: '01' };
    assert.equal(await verifyPayOS({ ...signed, data: failed, signature: sign(failed) }, config), null);
    await assert.rejects(verifyPayOS(signed, { mode: 'demo' }));
});

test('đơn demo không chứa QR hay liên kết chuyển khoản', async () => {
    const session = await paymentSession(order(), { mode: 'demo' });
    assert.equal(session.amount, 52000);
    assert.equal(session.code, '123456');
    assert.equal(session.qrUrl, null);
    assert.equal(session.checkoutUrl, null);
    assert.equal(session.account, null);
});

test('chỉ cho thanh toán đơn còn hạn đã được chủ đồ duyệt', async () => {
    await assert.rejects(paymentSession({ ...order(), status: 'pending_owner' }, config), { status: 409 });
    await assert.rejects(paymentSession({ ...order(), expires_at: new Date(0).toISOString() }, config), { status: 409 });
});

test('SDK gửi giá và hạn từ đơn, trả ảnh QR từ dữ liệu ngân hàng đã ký', async t => {
    const row = order();
    t.mock.method(globalThis, 'fetch', async (_url, init) => {
        assert.equal(init.method.toUpperCase(), 'POST');
        const body = JSON.parse(init.body);
        assert.equal(body.amount, row.total_amount);
        assert.equal(body.returnUrl, 'http://localhost:5173/dashboard');
        assert.equal(body.expiredAt, Math.floor(Date.parse(row.expires_at) / 1000));
        return apiResponse({
            orderCode: row.payment_code, amount: row.total_amount, paymentLinkId: 'link123',
            status: 'PENDING', currency: 'VND', bin: '970422', accountNumber: '12345678',
            checkoutUrl: 'https://pay.payos.vn/web/link123', qrCode: 'FICTIONAL-QR-FOR-TEST',
        });
    });
    const session = await paymentSession(row, config);
    assert.match(session.qrUrl, /^data:image\/png;base64,/);
    assert.equal(session.checkoutUrl, 'https://pay.payos.vn/web/link123');
});

test('mở lại lấy đúng link cũ, không mời trả tiếp nếu đã thu hoặc sai số tiền', async t => {
    const row = order();
    const existing = { id: 'link123', orderCode: row.payment_code, amount: row.total_amount, status: 'PENDING', amountPaid: 0 };
    const calls = [];
    t.mock.method(globalThis, 'fetch', async (_url, init) => {
        calls.push(init.method.toUpperCase());
        if (init.method.toUpperCase() === 'POST') return Response.json({ code: '231', desc: 'Đơn đã tồn tại', data: null });
        return apiResponse(existing);
    });
    const session = await paymentSession(row, config);
    assert.deepEqual(calls, ['POST', 'GET']);
    assert.equal(session.checkoutUrl, 'https://pay.payos.vn/web/link123');
    assert.equal(session.qrUrl, null);
    existing.status = 'PAID';
    await assert.rejects(paymentSession(row, config), { status: 409 });
    existing.status = 'PENDING';
    existing.amount = 1;
    await assert.rejects(paymentSession(row, config), /không khớp/);
});

test('đối soát chủ động với payOS chỉ ghi nhận khi PAID đúng mã, đúng số tiền và có tham chiếu', async t => {
    const row = order();
    let remote = {
        id: 'link123', orderCode: row.payment_code, amount: row.total_amount,
        amountPaid: row.total_amount, amountRemaining: 0, status: 'PAID',
        transactions: [{ amount: row.total_amount, reference: 'FT263431P43N' }],
    };
    t.mock.method(globalThis, 'fetch', async () => apiResponse(remote));
    assert.deepEqual(await reconcilePayOS(row, config), { code: row.payment_code, amount: row.total_amount, reference: 'FT263431P43N' });
    remote = { ...remote, status: 'PENDING', amountPaid: 0, amountRemaining: row.total_amount };
    assert.equal(await reconcilePayOS(row, config), null);
    remote = { ...remote, status: 'PAID', amountPaid: row.total_amount - 1, amountRemaining: 1 };
    assert.equal(await reconcilePayOS(row, config), null);
});
