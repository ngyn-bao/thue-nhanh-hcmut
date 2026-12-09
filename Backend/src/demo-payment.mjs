import { readConfig } from './config.mjs';
import { client, settleTransfer } from './db.mjs';

try {
    const config = readConfig();
    if (config.payment.mode !== 'demo') throw new Error('Lệnh này chỉ dùng trong PAYMENT_MODE=demo.');
    const code = Number(process.argv[2]);
    const amount = Number(process.argv[3]);
    if (!Number.isSafeInteger(code) || code <= 0 || !Number.isSafeInteger(amount) || amount <= 0) {
        throw new Error('Cách dùng: npm run demo:pay -- <mã thanh toán> <số tiền VND>');
    }
    const row = await settleTransfer(client(config), config, { code, amount, reference: `demo:${code}` });
    console.log(`Đã ghi nhận giao dịch mô phỏng ${code}, đơn ${row.id}, trạng thái ${row.status}.`);
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
}
