import express from 'express';
import { paymentSession, reconcilePayOS, verifyPayOS } from '../../API from the third/payments.mjs';
import { readConfig } from './config.mjs';
import { HttpError, client, data, loadUser, settleTransfer } from './db.mjs';
import { memberMarket, publicMarket } from './market.mjs';
import { adminMarket } from './admin.mjs';

const config = readConfig();
const app = express();
const anonymousDb = client(config);
app.disable('x-powered-by');

app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.set('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()');
    res.set('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
    if (req.secure || req.get('X-Forwarded-Proto') === 'https') {
        res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    res.set('Cache-Control', 'no-store');
    res.vary('Origin');
    const origin = req.get('Origin');
    if (origin === config.payment.frontendUrl) {
        res.set('Access-Control-Allow-Origin', origin);
        res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        res.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    }
    if (req.method === 'OPTIONS') return res.sendStatus(origin === config.payment.frontendUrl ? 204 : 403);
    next();
});
app.use(express.json({ limit: '32kb' }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', paymentMode: config.payment.mode }));

app.get('/robots.txt', (_req, res) => {
    res.type('text/plain').send([
        'User-agent: *',
        'Disallow: /dashboard',
        'Disallow: /admin',
        'Disallow: /checkout',
        'Disallow: /ekyc',
        'Disallow: /login',
        'Disallow: /create-listing',
        `Sitemap: ${config.payment.frontendUrl}/sitemap.xml`,
        '',
    ].join('\n'));
});

app.get('/sitemap.xml', async (_req, res) => {
    const listings = await data(anonymousDb.from('listings')
        .select('id,course_code,university').eq('status', 'approved'));
    const routes = new Set(['/', '/marketplace']);
    for (const listing of listings) {
        routes.add(`/product/${listing.id}`);
        routes.add(`/marketplace?q=${encodeURIComponent(listing.course_code)}`);
        routes.add(`/marketplace?q=${encodeURIComponent(listing.university)}`);
    }
    const entries = [...routes].map((path) => `  <url><loc>${config.payment.frontendUrl}${path}</loc></url>`);
    res.type('application/xml').send([
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...entries,
        '</urlset>',
    ].join('\n'));
});

app.post('/api/webhooks/payos', async (req, res) => {
    if (config.payment.mode !== 'payos') throw new HttpError(404, 'Đường dẫn không khả dụng ở chế độ BTL.');
    let transfer;
    try {
        transfer = await verifyPayOS(req.body, config.payment);
    } catch {
        throw new HttpError(401, 'Webhook payOS chưa qua xác thực.');
    }
    if (transfer) {
        await settleTransfer(anonymousDb, config, {
            ...transfer,
            reference: `payos:${transfer.reference}`,
        });
    }
    res.json({ success: true });
});

app.use('/api', publicMarket(anonymousDb));
app.use('/api', async (req, _res, next) => {
    req.member = await loadUser(config, req.get('Authorization'));
    next();
});
app.use('/api/admin', adminMarket());
async function reconcileOrder(row) {
    if (config.payment.mode !== 'payos' || row.status !== 'pending_payment') return null;
    const transfer = await reconcilePayOS(row, config.payment);
    if (!transfer) return null;
    return settleTransfer(anonymousDb, config, {
        ...transfer,
        reference: `payos:${transfer.reference}`,
    });
}
app.use('/api', memberMarket(config, async (row, paymentConfig) => {
    try {
        return await paymentSession(row, paymentConfig);
    } catch (error) {
        if (error.status >= 400 && error.status < 500) throw error;
        console.error('payOS payment session failed', error.code || error.name);
        throw new HttpError(502, 'Cổng thanh toán đang bận. Vui lòng thử lại.');
    }
}, reconcileOrder));
app.use((_req, _res, next) => next(new HttpError(404, 'Đường dẫn không tồn tại.')));
app.use((error, _req, res, _next) => {
    const status = error.status >= 400 && error.status <= 599 ? error.status : 500;
    if (status === 500) console.error(error);
    const message = error instanceof HttpError || (status < 500 && !error.type)
        ? error.message
        : status < 500 ? 'Dữ liệu yêu cầu chưa hợp lệ.' : 'Máy chủ gặp lỗi. Vui lòng thử lại.';
    res.status(status).json({ error: message, message });
});

app.listen(config.port, config.host, (error) => {
    if (error) {
        console.error(`Không mở được cổng ${config.port}: ${error.message}`);
        process.exitCode = 1;
        return;
    }
    console.log(`Thuê nhanh API http://${config.host}:${config.port}/api (${config.payment.mode})`);
});
