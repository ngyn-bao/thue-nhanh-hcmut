function required(name) {
    const value = process.env[name]?.trim();
    if (!value) throw new Error(`Thiếu ${name} trong Backend/.env`);
    return value;
}

export function readConfig() {
    const mode = process.env.PAYMENT_MODE || 'demo';
    if (!['demo', 'payos'].includes(mode)) throw new Error('PAYMENT_MODE phải là demo hoặc payos.');
    const settlementSecret = required('PAYMENT_SETTLEMENT_SECRET');
    if (settlementSecret.length < 32) throw new Error('PAYMENT_SETTLEMENT_SECRET cần tối thiểu 32 ký tự.');
    const frontendUrl = new URL(process.env.FRONTEND_URL || 'http://localhost:5173').origin;
    return {
        host: process.env.HOST || '127.0.0.1',
        port: Number(process.env.PORT || '4000'),
        supabaseUrl: new URL(required('SUPABASE_URL')).origin,
        publishableKey: required('SUPABASE_PUBLISHABLE_KEY'),
        settlementSecret,
        payment: {
            mode,
            frontendUrl,
            ...(mode === 'payos' ? {
                clientId: required('PAYOS_CLIENT_ID'),
                apiKey: required('PAYOS_API_KEY'),
                checksumKey: required('PAYOS_CHECKSUM_KEY'),
            } : {}),
        },
    };
}
