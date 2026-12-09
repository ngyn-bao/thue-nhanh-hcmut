import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { readConfig } from '../src/config.mjs';
import { client, HttpError, settleTransfer } from '../src/db.mjs';

const config = readConfig();
const url = process.env.TEST_API_URL || `http://localhost:${config.port}/api`;
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGNgAAAAAgABSK+kcQAAAABJRU5ErkJggg==', 'base64');
const university = 'ĐH Bách Khoa';

async function signIn(role) {
    const db = client(config);
    const { error, data } = await db.auth.signInWithPassword({
        email: process.env[`DEMO_${role}_EMAIL`],
        password: process.env[`DEMO_${role}_PASSWORD`],
    });
    assert.ifError(error);
    return { db, id: data.user.id, token: data.session.access_token };
}

async function request(route, { actor, body, status = 200 } = {}) {
    const response = await fetch(`${url}${route}`, {
        method: body ? 'POST' : 'GET',
        headers: {
            ...(actor ? { Authorization: `Bearer ${actor.token}` } : {}),
            ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const payload = await response.json();
    assert.equal(response.status, status, `${route} ${JSON.stringify(payload)}`);
    return payload;
}

async function upload(actor, bucket) {
    const path = `${actor.id}/${randomUUID()}.png`;
    const { error } = await actor.db.storage.from(bucket).upload(path, png, { contentType: 'image/png' });
    assert.ifError(error);
    return path;
}

function account(actor) {
    return request('/account', { actor });
}

async function findOrder(actor, id) {
    return (await account(actor)).orders.find((row) => row.id === id);
}

function addDays(days) {
    return new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
}

function act(actor, id, action, expectedStatus = 200, extra = {}) {
    return request(`/orders/${id}/actions`, { actor, body: { action, ...extra }, status: expectedStatus });
}

test('Thuê nhanh BTL lưu đơn, chặn sai quyền, đối soát và hoàn cọc qua Supabase', { timeout: 120_000 }, async (t) => {
    assert.equal(config.payment.mode, 'demo', 'Chạy kiểm thử với PAYMENT_MODE=demo.');
    const [renter, lender, admin] = await Promise.all(['RENTER', 'LENDER', 'ADMIN'].map(signIn));
    const [renterBefore, lenderBefore] = await Promise.all([account(renter), account(lender)]);
    assert.equal(renterBefore.user.ekycStep2Verified, true);
    assert.equal(lenderBefore.user.ekycStep2Verified, true);
    await request('/admin', { actor: renter, status: 403 });
    await request('/account', { status: 401 });
    const paths = await Promise.all([upload(lender, 'listings'), upload(lender, 'listings')]);
    const catalogBefore = await request('/catalog');
    await request('/admin/settings', { actor: admin, body: { seasonalMultiplier: 1 } });
    t.after(() => request('/admin/settings', { actor: admin, body: { seasonalMultiplier: catalogBefore.seasonalMultiplier } }));
    const listing = {
        title: `Arduino kiểm thử ${randomUUID().slice(0, 8)}`,
        courseCode: 'EE2001',
        courseName: 'Thực hành Vi điều khiển',
        description: 'Kit BTL kiểm thử API.',
        category: 'Mạch điện & Kit',
        university,
        pickupZone: 'KTX Khu B',
        pickupPointDetail: 'Sảnh BA4 KTX Khu B',
        pricePerWeek: 15000,
        priceFourWeeks: 47000,
        retailPrice: 220000,
        conditionPercent: 95,
        accessories: 'Cáp USB',
        hasInsurance5k: true,
        depositAmount: 220000,
        copyrightOriginal: true,
        images: paths.map((path) => lender.db.storage.from('listings').getPublicUrl(path).data.publicUrl),
    };
    await request('/listings', { actor: lender, body: { ...listing, images: listing.images.slice(0, 1) }, status: 422 });
    const { id: productId } = await request('/listings', { actor: lender, body: listing, status: 201 });
    assert.equal((await request('/catalog')).products.some((row) => row.id === productId), false);
    await request('/admin/moderation', { actor: admin, body: { id: productId, kind: 'listing', decision: 'approved' } });
    assert.equal((await request('/catalog')).products.some((row) => row.id === productId), true);
    await request(`/favorites/${productId}`, { actor: renter, body: { saved: true } });
    assert.ok((await account(renter)).favorites.includes(productId));
    await request(`/favorites/${productId}`, { actor: renter, body: { saved: false } });

    const { amount: rent } = await request(`/listings/${productId}/quote?weeks=4`);
    assert.ok(Number.isInteger(rent) && rent >= 15000 && rent <= listing.retailPrice * 0.25);
    const input = {
        productId, startDate: addDays(14), weeks: 4, pickupPoint: listing.pickupPointDetail,
        pickupSlot: '17:00 – 18:00', protectionType: 'escrow_deposit', requestId: randomUUID(),
    };
    const { id } = await request('/orders', { actor: renter, body: input, status: 201 });
    const repeated = await request('/orders', { actor: renter, body: input, status: 201 });
    assert.equal(repeated.id, id);
    assert.equal((await findOrder(renter, id)).rawStatus, 'pending_owner');
    const denial = await fetch(`${url}/orders/${id}/messages`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${renter.token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: 'Chưa thanh toán' }),
    });
    assert.equal(denial.status, 403);
    await act(lender, id, 'approve');
    await request('/orders', {
        actor: renter, body: { ...input, requestId: randomUUID() }, status: 409,
    });
    const payment = await request(`/orders/${id}/payment`, { actor: renter });
    assert.equal(payment.amount, rent + 220000);
    assert.equal(payment.mode, 'demo');
    assert.equal(payment.qrUrl, null);

    const code = Number(payment.code);
    const db = client(config);
    const reference = `demo:${code}`;
    await assert.rejects(settleTransfer(db, config, { code, amount: payment.amount - 1, reference }), HttpError);
    await settleTransfer(db, config, { code, amount: payment.amount, reference });
    await settleTransfer(db, config, { code, amount: payment.amount, reference });
    assert.equal((await findOrder(renter, id)).rawStatus, 'paid');
    await request(`/orders/${id}/messages`, { actor: renter, body: { body: 'Gặp tại sảnh BA4 nhé.' }, status: 201 });
    assert.equal((await request(`/orders/${id}/messages`, { actor: lender })).messages.length, 1);

    const handover = await upload(renter, 'evidence');
    await act(renter, id, 'pickup', 200, { note: 'Nhận đủ linh kiện.', evidencePath: handover });
    const returned = await upload(renter, 'evidence');
    await act(renter, id, 'return', 200, { note: 'Đã trả nguyên vẹn.', evidencePath: returned });
    await act(lender, id, 'complete');
    assert.equal((await findOrder(renter, id)).rawStatus, 'completed');
    assert.equal((await account(renter)).walletAvailable - renterBefore.walletAvailable, 220000);
    const ownerNet = rent - Math.round(rent * 0.125);
    assert.equal((await account(lender)).walletAvailable - lenderBefore.walletAvailable, ownerNet);
    await request(`/orders/${id}/reviews`, { actor: renter, body: { rating: 5, comment: 'Đủ linh kiện.' } });
    assert.equal((await findOrder(renter, id)).reviewed, true);
    const payout = await request('/withdrawals', {
        actor: lender, body: { amount: ownerNet, target: 'Tài khoản BTL', requestId: randomUUID() }, status: 201,
    });
    await request('/admin/withdrawals', { actor: admin, body: { id: payout.id, decision: 'rejected' } });
    assert.equal((await account(lender)).walletAvailable - lenderBefore.walletAvailable, ownerNet);
});

test('Hồ sơ e-KYC và ảnh thẻ chỉ hiển thị với người nộp và quản trị viên', { timeout: 60_000 }, async () => {
    const [student, lender, admin] = await Promise.all(['STUDENT', 'LENDER', 'ADMIN'].map(signIn));
    const proofPath = await upload(student, 'verification');
    const before = await account(student);
    assert.equal(before.user.ekycStep1Verified, true);
    assert.equal(before.user.ekycStep2Verified, false);
    await request('/verification', {
        actor: student, body: { university, proofPath, mssv: '2310000' },
    });
    const { data: proofForLender } = await lender.db.storage.from('verification').createSignedUrl(proofPath, 60);
    assert.equal(proofForLender, null);
    const queue = await request('/admin', { actor: admin });
    const record = queue.moderationQueue.find((row) => row.id === student.id);
    assert.equal(record.status, 'pending');
    assert.ok(record.proofUrl);
    await request('/admin/moderation', {
        actor: admin, body: { id: student.id, kind: 'verification', decision: 'rejected', note: 'Hồ sơ minh họa.' },
    });
    assert.equal((await account(student)).user.verificationStatus, 'rejected');
});
