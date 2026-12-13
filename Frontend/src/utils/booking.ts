import { today } from './options';
import type { Listing } from '../types/api';
import type { ProtectionType } from '../types';

export const MAX_BOOKING_QUANTITY = 10;

export function getBooking(listing: Listing) {
    let saved: Partial<{ weeks: number; quantity: number; startDate: string; protectionType: ProtectionType; pickupPoint: string; pickupSlot: string }> = {};
    try { saved = JSON.parse(sessionStorage.getItem('booking:' + listing.id) || '{}') || {}; } catch { /* New booking */ }
    return {
        weeks: Number.isInteger(saved.weeks) && saved.weeks! >= 1 && saved.weeks! <= 16 ? saved.weeks! : 4,
        quantity: Number.isInteger(saved.quantity) && saved.quantity! >= 1 && saved.quantity! <= MAX_BOOKING_QUANTITY ? saved.quantity! : 1,
        startDate: saved.startDate && saved.startDate >= today() ? saved.startDate : today(),
        pickupPoint: saved.pickupPoint || listing.pickupPointDetail,
        pickupSlot: saved.pickupSlot || '17:30',
        protectionType: (listing.hasInsurance5k && saved.protectionType !== 'escrow_deposit' ? 'insurance_5k' : 'escrow_deposit') as ProtectionType,
    };
}
export function saveBooking(id: string, value: ReturnType<typeof getBooking>) {
    sessionStorage.setItem('booking:' + id, JSON.stringify(value));
}

