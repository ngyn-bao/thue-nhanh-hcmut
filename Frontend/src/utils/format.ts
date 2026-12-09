export function formatVnd(amount: number): string {
  const abs = Math.abs(Math.round(amount));
  const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return amount < 0 ? `-${formatted}đ` : `${formatted}đ`;
}

export function parseVndInput(value: string): number {
  const digits = value.replace(/[^\d]/g, '');
  return digits ? parseInt(digits, 10) : 0;
}

export function calculatePlatformFee(rentalAmount: number, rate = 0.125): number {
  return Math.round(rentalAmount * rate);
}

export function calculateNetEarnings(rentalAmount: number, rate = 0.125): number {
  return rentalAmount - calculatePlatformFee(rentalAmount, rate);
}

export function calculateSavingsPercent(rentalFourWeeks: number, retailPrice: number): number {
  if (retailPrice <= 0) return 0;
  return Math.max(0, Math.round(((retailPrice - rentalFourWeeks) / retailPrice) * 100));
}
