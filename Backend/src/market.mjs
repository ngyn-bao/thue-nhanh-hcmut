import { Router } from 'express';
import { HttpError, data, signImage } from './db.mjs';
import { body, bool, date, int, keys, oneOf, str, uuid } from './input.mjs';
import { byId, order, product, profile, review, walletEntry } from './presentation.mjs';

const hiddenEscrowEnd = new Set(['paid', 'active', 'return_pending', 'disputed']);
const userOrders = (db, userId) => db.from('orders')
    .select('*').or(`renter_id.eq.${userId},owner_id.eq.${userId}`).order('created_at', { ascending: false });

function groupReviews(reviews, profiles) {
    const grouped = new Map();
    for (const row of reviews) {
        const group = grouped.get(row.listing_id) || [];
        group.push(review(row, profiles.get(row.author_id)));
        grouped.set(row.listing_id, group);
    }
    return grouped;
}

async function people(db, ids) {
    const uniqueIds = [...new Set(ids.filter(Boolean))];
    if (!uniqueIds.length) return new Map();
    return byId(await data(db.from('public_profiles').select('*').in('id', uniqueIds)));
}

export function publicMarket(db) {
    const routes = Router();
    routes.get('/catalog', async (_req, res) => {
        const [listings, pricing] = await Promise.all([
            data(db.from('listings').select('*').eq('status', 'approved').order('created_at', { ascending: false })),
            data(db.from('pricing_settings').select('multiplier').single()),
        ]);
        const reviews = listings.length
            ? await data(db.from('reviews').select('*').in('listing_id', listings.map((row) => row.id)).order('created_at', { ascending: false }))
            : [];
        const profiles = await people(db, [...listings.map((row) => row.owner_id), ...reviews.map((row) => row.author_id)]);
        const grouped = groupReviews(reviews, profiles);
        res.json({
            seasonalMultiplier: Number(pricing.multiplier),
            products: listings.map((row) => product(row, profiles.get(row.owner_id), grouped.get(row.id) || [])),
        });
    });
    routes.get('/listings/:id/quote', async (req, res) => {
        const amount = await data(db.rpc('quote_listing', {
            p_listing_id: uuid(req.params.id),
            p_weeks: int(Number(req.query.weeks), 'Số tuần', 1, 16),
        }));
        res.json({ amount });
    });
    return routes;
}

export function memberMarket(config, paymentSession, reconcileOrder = async () => null) {
    const routes = Router();
    routes.get('/account', async (req, res) => {
        const { db, user } = req.member;
        await data(db.rpc('refresh_orders'));
        let [account, verification, orders, entries, favorites, listings, withdrawals, reviews] = await Promise.all([
            data(db.from('profiles').select('*').eq('id', user.id).single()),
            data(db.from('verifications').select('*').eq('user_id', user.id).maybeSingle()),
            data(userOrders(db, user.id)),
            data(db.from('wallet_entries').select('*').eq('user_id', user.id).order('created_at', { ascending: false })),
            data(db.from('favorites').select('listing_id').eq('user_id', user.id)),
            data(db.from('listings').select('*').eq('owner_id', user.id).order('created_at', { ascending: false })),
            data(db.from('withdrawals').select('id,amount,status,created_at').eq('user_id', user.id).order('created_at', { ascending: false })),
            data(db.from('reviews').select('order_id').eq('author_id', user.id)),
        ]);
        const pendingPay = orders.filter((row) => row.status === 'pending_payment' && Date.parse(row.expires_at) > Date.now());
        if (pendingPay.length) {
            const settled = await Promise.all(pendingPay.map((row) => reconcileOrder(row).catch(() => null)));
            if (settled.some(Boolean)) {
                orders = await data(userOrders(db, user.id));
            }
        }
        const ids = [...new Set(orders.map((row) => row.listing_id))];
        const [orderListings, counterparts] = await Promise.all([
            ids.length ? data(db.from('listings').select('id,title,images,university').in('id', ids)) : [],
            people(db, orders.map((row) => row.renter_id === user.id ? row.owner_id : row.renter_id)),
        ]);
        const listingMap = byId(orderListings);
        const reviewed = new Set(reviews.map((row) => row.order_id));
        const orderViews = await Promise.all(orders.map(async (row) => {
            const [handoverImage, returnImage] = await Promise.all([
                signImage(db, 'evidence', row.handover_path),
                signImage(db, 'evidence', row.return_path),
            ]);
            return {
                ...order(row, listingMap.get(row.listing_id), counterparts.get(row.renter_id === user.id ? row.owner_id : row.renter_id), user.id),
                handoverImage,
                returnImage,
                reviewed: reviewed.has(row.id),
            };
        }));
        res.json({
            user: profile(account, verification, user, orders),
            orders: orderViews,
            walletAvailable: entries.reduce((total, entry) => total + entry.amount, 0),
            walletEscrow: orders.filter((row) => hiddenEscrowEnd.has(row.status)).reduce((total, row) => {
                if (row.owner_id === user.id) return total + row.rental_fee - row.platform_fee;
                return total + (row.protection_type === 'escrow_deposit' ? row.protection_amount : 0);
            }, 0),
            walletTransactions: entries.map(walletEntry),
            withdrawals,
            favorites: favorites.map((row) => row.listing_id),
            myListings: listings.map((row) => product(row, account, [], user.id)),
        });
    });

    routes.post('/profile', async (req, res) => {
        const { db, user } = req.member;
        const input = body(req);
        const changes = {};
        for (const [name, column, limit] of [
            ['name', 'display_name', 120],
            ['faculty', 'faculty', 120],
            ['defaultCampus', 'default_campus', 120],
            ['refundAccount', 'refund_account', 150],
        ]) {
            if (Object.hasOwn(input, name)) {
                changes[column] = str(input[name], name, { max: limit, optional: name !== 'name' });
            }
        }
        if (Object.hasOwn(input, 'preferredPickupPoints')) {
            changes.preferred_pickup_points = keys(input.preferredPickupPoints, 12, 'Điểm nhận đồ').map(
                (value) => str(value, 'Điểm nhận đồ', { max: 120 }),
            );
        }
        if (Object.keys(changes).length) await data(db.from('profiles').update(changes).eq('id', user.id));
        res.json({ id: user.id });
    });

    routes.post('/verification', async (req, res) => {
        const input = body(req);
        await data(req.member.db.rpc('submit_verification', {
            p_mssv: str(input.mssv, 'MSSV', { max: 32 }),
            p_university: str(input.university, 'Trường', { max: 80 }),
            p_proof_path: str(input.proofPath, 'Ảnh thẻ sinh viên', { max: 400 }),
        }));
        res.json({ id: req.member.user.id });
    });

    routes.post('/listings', async (req, res) => {
        const { db, user } = req.member;
        const input = body(req);
        const images = keys(input.images, 4, 'Ảnh thiết bị');
        const prefix = `${config.supabaseUrl}/storage/v1/object/public/listings/${user.id}/`;
        if (images.length < 2 || images.some((url) => !url.startsWith(prefix))) {
            throw new HttpError(422, 'Hãy tải lên từ 2 đến 4 ảnh thiết bị.');
        }
        const result = await data(db.from('listings').insert({
            title: str(input.title, 'Tên thiết bị', { max: 120 }),
            course_code: str(input.courseCode, 'Mã môn học', { max: 24 }),
            course_name: str(input.courseName, 'Tên môn học', { max: 120 }),
            category: str(input.category, 'Danh mục', { max: 64 }),
            university: str(input.university, 'Trường', { max: 80 }),
            pickup_zone: str(input.pickupZone, 'Khu vực', { max: 80 }),
            pickup_detail: str(input.pickupPointDetail, 'Điểm giao nhận', { max: 200 }),
            price_week: int(input.pricePerWeek, 'Giá tuần', 1, 10_000_000),
            price_four_weeks: int(input.priceFourWeeks, 'Giá 4 tuần', 1, 10_000_000),
            retail_price: int(input.retailPrice, 'Giá mua mới', 60_000, 40_000_000),
            condition_percent: int(input.conditionPercent, 'Tình trạng', 1, 100),
            accessories: str(input.accessories, 'Phụ kiện', { max: 1200, optional: true }),
            insurance_enabled: bool(input.hasInsurance5k, 'Gói bảo vệ'),
            deposit_amount: int(input.depositAmount, 'Tiền cọc', 0, 40_000_000),
            copyright_original: bool(input.copyrightOriginal, 'Xác nhận bản quyền'),
            images,
        }).select('id').single());
        res.status(201).json(result);
    });

    routes.post('/favorites/:id', async (req, res) => {
        const { db, user } = req.member;
        const id = uuid(req.params.id);
        if (bool(body(req).saved, 'Trạng thái lưu')) {
            await data(db.from('favorites').upsert({ user_id: user.id, listing_id: id }, { ignoreDuplicates: true }));
        } else {
            await data(db.from('favorites').delete().eq('user_id', user.id).eq('listing_id', id));
        }
        res.json({ id });
    });

    routes.post('/orders', async (req, res) => {
        const input = body(req);
        const row = await data(req.member.db.rpc('create_order', {
            p_listing_id: uuid(input.productId, 'Mã thiết bị'),
            p_start_date: date(input.startDate),
            p_weeks: int(input.weeks, 'Số tuần', 1, 16),
            p_pickup_point: str(input.pickupPoint, 'Điểm hẹn', { max: 200 }),
            p_pickup_slot: str(input.pickupSlot, 'Giờ hẹn', { max: 80 }),
            p_protection_type: oneOf(input.protectionType, ['insurance_5k', 'escrow_deposit'], 'Gói bảo vệ'),
            p_request_id: uuid(input.requestId, 'Mã yêu cầu'),
        }));
        res.status(201).json({ id: row.id });
    });

    routes.post('/orders/:id/actions', async (req, res) => {
        const id = uuid(req.params.id);
        const input = body(req);
        await data(req.member.db.rpc('advance_order', {
            p_order_id: id,
            p_action: oneOf(input.action, ['approve', 'reject', 'cancel', 'pickup', 'return', 'complete', 'dispute'], 'Thao tác'),
            p_note: str(input.note, 'Ghi chú', { max: 1200, optional: true }),
            p_evidence_path: str(input.evidencePath, 'Ảnh bằng chứng', { max: 400, optional: true }),
        }));
        res.json({ id });
    });

    routes.get('/orders/:id/payment', async (req, res) => {
        const { db, user } = req.member;
        const row = await data(db.from('orders').select('*').eq('id', uuid(req.params.id)).eq('renter_id', user.id).single());
        const settled = await reconcileOrder(row).catch(() => null);
        if (settled) {
            return res.json({
                amount: row.total_amount, code: String(row.payment_code), mode: config.payment.mode, status: 'paid',
                qrUrl: null, checkoutUrl: null, bank: null, account: null,
            });
        }
        res.json(await paymentSession(row, config.payment));
    });

    routes.get('/orders/:id/messages', async (req, res) => {
        const { db } = req.member;
        const id = uuid(req.params.id);
        const rows = await data(db.from('order_messages').select('*').eq('order_id', id)
            .order('created_at', { ascending: false }).limit(100));
        res.json({
            messages: rows.reverse().map((row) => ({
                id: row.id, authorId: row.author_id, body: row.body, createdAt: row.created_at,
            })),
        });
    });

    routes.post('/orders/:id/messages', async (req, res) => {
        const id = uuid(req.params.id);
        const row = await data(req.member.db.from('order_messages').insert({
            order_id: id,
            body: str(body(req).body, 'Tin nhắn', { max: 2000 }),
        }).select('id').single());
        res.status(201).json(row);
    });

    routes.post('/orders/:id/reviews', async (req, res) => {
        const id = uuid(req.params.id);
        const input = body(req);
        await data(req.member.db.rpc('submit_review', {
            p_order_id: id,
            p_rating: int(input.rating, 'Số sao', 1, 5),
            p_comment: str(input.comment, 'Nhận xét', { max: 1200, optional: true }),
        }));
        res.json({ id });
    });

    routes.post('/withdrawals', async (req, res) => {
        const input = body(req);
        const row = await data(req.member.db.rpc('request_withdrawal', {
            p_amount: int(input.amount, 'Số tiền', 1, 100_000_000),
            p_destination: str(input.target, 'Tài khoản nhận tiền', { max: 150 }),
            p_request_id: uuid(input.requestId, 'Mã yêu cầu'),
        }));
        res.status(201).json({ id: row.id });
    });
    return routes;
}
