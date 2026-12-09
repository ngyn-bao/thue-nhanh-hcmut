import { Router } from 'express';
import { HttpError, data, signImage } from './db.mjs';
import { body, oneOf, str, uuid } from './input.mjs';
import { byId } from './presentation.mjs';

const outcomes = {
    refunded_100: 'refund',
    insurance_compensated: 'compensate',
};

export function adminMarket() {
    const routes = Router();
    routes.use(async (req, _res, next) => {
        const { db, user } = req.member;
        const actor = await data(db.from('profiles').select('is_admin').eq('id', user.id).single());
        if (!actor.is_admin) throw new HttpError(403, 'Khu vực này dành cho quản trị viên.');
        next();
    });

    routes.get('/', async (req, res) => {
        const { db } = req.member;
        const [profiles, verifications, listings, orders, disputes, withdrawals] = await Promise.all([
            data(db.from('profiles').select('id,display_name,email,university')),
            data(db.from('verifications').select('*').order('created_at', { ascending: false })),
            data(db.from('listings').select('*').order('created_at', { ascending: false })),
            data(db.from('orders').select('*').order('created_at', { ascending: false })),
            data(db.from('disputes').select('*').order('created_at', { ascending: false })),
            data(db.from('withdrawals').select('*').order('created_at', { ascending: false })),
        ]);
        const people = byId(profiles);
        const listingsById = byId(listings);
        const ordersById = byId(orders);

        const verificationQueue = await Promise.all(verifications.map(async (row) => {
            const applicant = people.get(row.user_id);
            return {
                id: row.user_id,
                kind: 'verification',
                title: applicant?.display_name || 'Hồ sơ sinh viên',
                email: applicant?.email || '',
                mssv: row.mssv,
                university: row.university,
                ekycNote: row.note || '',
                isFlagged: false,
                status: row.status,
                proofUrl: await signImage(db, 'verification', row.proof_path),
            };
        }));
        const listingQueue = listings.map((row) => ({
            id: row.id,
            kind: 'listing',
            title: row.title,
            email: people.get(row.owner_id)?.email || '',
            mssv: '',
            university: row.university,
            listingTitle: row.title,
            copyrightStatus: row.copyright_original ? 'Bản gốc hợp pháp' : 'Cờ kiểm tra bản photo',
            ekycNote: row.note || '',
            isFlagged: !row.copyright_original,
            status: row.status,
            images: row.images,
        }));
        const cases = await Promise.all(disputes.map(async (row) => {
            const order = ordersById.get(row.order_id);
            const [handoverImage, returnImage, evidenceUrl] = await Promise.all([
                signImage(db, 'evidence', order?.handover_path),
                signImage(db, 'evidence', order?.return_path),
                signImage(db, 'evidence', row.evidence_path),
            ]);
            return {
                id: row.order_id,
                orderId: row.order_id,
                itemTitle: listingsById.get(order?.listing_id)?.title || 'Thiết bị',
                pickupPoint: order?.pickup_point || '',
                description: row.reason,
                frozenAmount: order?.total_amount || 0,
                handoverImage,
                returnImage,
                handoverNote: order?.handover_note || '',
                returnNote: order?.return_note || '',
                evidenceUrl,
                status: row.status === 'refund' ? 'refunded_100'
                    : row.status === 'compensate' ? 'insurance_compensated' : row.status,
            };
        }));
        const completed = orders.filter((row) => row.status === 'completed');
        res.json({
            moderationQueue: [...verificationQueue, ...listingQueue],
            disputes: cases,
            withdrawals: withdrawals.map((row) => ({
                id: row.id,
                userId: row.user_id,
                name: people.get(row.user_id)?.display_name || 'Thành viên',
                amount: row.amount,
                target: row.destination,
                status: row.status,
                createdAt: row.created_at,
            })),
            metrics: {
                users: profiles.length,
                listings: listings.filter((row) => row.status === 'approved').length,
                orders: orders.length,
                completedOrders: completed.length,
                openDisputes: cases.filter((row) => row.status === 'open').length,
                gmv: completed.reduce((total, row) => total + row.rental_fee, 0),
            },
        });
    });

    routes.post('/moderation', async (req, res) => {
        const input = body(req);
        const id = uuid(input.id);
        const kind = oneOf(input.kind, ['listing', 'verification'], 'Loại kiểm duyệt');
        const approve = oneOf(input.decision, ['approved', 'rejected'], 'Kết quả duyệt') === 'approved';
        await data(req.member.db.rpc(kind === 'listing' ? 'moderate_listing' : 'moderate_verification', {
            [kind === 'listing' ? 'p_listing_id' : 'p_user_id']: id,
            p_approve: approve,
            p_note: str(input.note, 'Ghi chú', { max: 1200, optional: true }),
        }));
        res.json({ id });
    });

    routes.post('/disputes', async (req, res) => {
        const input = body(req);
        const id = uuid(input.id);
        const decision = oneOf(input.decision, Object.keys(outcomes), 'Kết quả tranh chấp');
        await data(req.member.db.rpc('resolve_dispute', {
            p_order_id: id,
            p_outcome: outcomes[decision],
        }));
        res.json({ id });
    });

    routes.post('/withdrawals', async (req, res) => {
        const input = body(req);
        const id = uuid(input.id);
        await data(req.member.db.rpc('moderate_withdrawal', {
            p_id: id,
            p_approve: oneOf(input.decision, ['approved', 'rejected'], 'Kết quả duyệt') === 'approved',
            p_note: str(input.note, 'Ghi chú', { max: 1200, optional: true }),
        }));
        res.json({ id });
    });

    routes.post('/settings', async (req, res) => {
        const { seasonalMultiplier } = body(req);
        if (typeof seasonalMultiplier !== 'number' || seasonalMultiplier < 0.8 || seasonalMultiplier > 1.3) {
            throw new HttpError(422, 'Hệ số mùa phải trong khoảng 0,8–1,3.');
        }
        const value = await data(req.member.db.rpc('set_season', { p_multiplier: seasonalMultiplier }));
        res.json({ seasonalMultiplier: value });
    });
    return routes;
}
