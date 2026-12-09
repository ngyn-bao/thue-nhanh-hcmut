const emptyImage = '/images/placeholder.webp';

const orderLabels = {
    pending_owner: 'Chờ chủ đồ duyệt',
    pending_payment: 'Chờ thanh toán',
    paid: 'Chờ nhận đồ',
    active: 'Đang thuê',
    return_pending: 'Chờ xác nhận trả',
    completed: 'Đã hoàn tất',
    disputed: 'Đang khiếu nại',
    cancelled: 'Đã hủy',
};

const entryLabels = {
    escrow_release: 'Tiền thuê về số dư',
    deposit_refund: 'Hoàn tiền cọc',
    refund: 'Hoàn tiền thuê',
    insurance_compensation: 'Bồi hoàn gói bảo vệ',
    deposit_compensation: 'Bồi hoàn từ tiền cọc',
    withdrawal: 'Yêu cầu rút tiền',
    withdrawal_reversal: 'Hoàn yêu cầu rút tiền',
};

export const byId = (rows, key = 'id') => new Map(rows.map((row) => [row[key], row]));

export function product(row, owner, reviews, userId) {
    const ratings = reviews.map((review) => review.rating);
    const rating = ratings.length ? ratings.reduce((total, value) => total + value, 0) / ratings.length : 0;
    return {
        id: row.id,
        title: row.title,
        courseCode: row.course_code,
        courseName: row.course_name,
        category: row.category,
        university: row.university,
        pickupZone: row.pickup_zone,
        pickupPointDetail: row.pickup_detail,
        pricePerWeek: row.price_week,
        priceFourWeeks: row.price_four_weeks,
        retailPrice: row.retail_price,
        conditionPercent: row.condition_percent,
        accessories: row.accessories,
        hasInsurance5k: row.insurance_enabled && row.retail_price < 300_000,
        depositAmount: row.deposit_amount,
        images: row.images?.length ? row.images : [emptyImage],
        owner: {
            id: row.owner_id,
            name: owner?.display_name || 'Chủ thiết bị',
            university: owner?.university || row.university,
            avatar: owner?.avatar_url || '',
            rating: Number(rating.toFixed(1)),
            rentalCount: reviews.length,
            responseTime: '',
            verified: Boolean(owner?.verified),
        },
        reviews,
        popularityScore: reviews.length,
        distanceKm: 0,
        isMyListing: row.owner_id === userId,
        status: row.status,
        moderationNote: row.note || '',
    };
}

export function review(row, author) {
    return {
        id: row.order_id,
        author: author?.display_name || 'Người thuê',
        university: author?.university || '',
        rating: row.rating,
        comment: row.comment,
        date: row.created_at,
    };
}

export function profile(row, verification, user, orders) {
    const completed = orders.filter((order) => order.status === 'completed');
    return {
        id: row.id,
        name: row.display_name,
        mssv: verification?.mssv || '',
        email: user.email || '',
        faculty: row.faculty || '',
        university: row.university || verification?.university || '',
        avatar: row.avatar_url || user.user_metadata?.avatar_url || '',
        rating: 0,
        transactionsCount: completed.length,
        onTimeRate: completed.length
            ? Math.round(100 * completed.filter((order) => order.completed_at && order.completed_at.slice(0, 10) <= order.end_date).length / completed.length)
            : 0,
        disputesCount: orders.filter((order) => order.status === 'disputed').length,
        ekycStep1Verified: row.student_email_verified ?? (
            Boolean(user.email_confirmed_at) && /@(?:hcmut|hcmus|uit|hcmussh|uel|vnuhcm)\.edu\.vn$/i.test(user.email || '')
        ),
        ekycStep2Verified: Boolean(row.verified),
        verificationStatus: row.verified ? 'approved' : verification?.status || 'unsubmitted',
        verificationNote: verification?.note || '',
        isAdmin: Boolean(row.is_admin),
        defaultCampus: row.default_campus || '',
        refundAccount: row.refund_account || '',
        preferredPickupPoints: row.preferred_pickup_points || [],
    };
}

export function order(row, listing, counterpart, userId) {
    return {
        id: row.id,
        role: row.renter_id === userId ? 'renter' : 'lender',
        productId: row.listing_id,
        productTitle: listing?.title || 'Thiết bị',
        productImage: listing?.images?.[0] || emptyImage,
        counterpartyName: counterpart?.display_name || 'Thành viên Thuê nhanh',
        counterpartyUniversity: counterpart?.university || listing?.university || '',
        pickupPoint: row.pickup_point,
        pickupSlot: row.pickup_slot,
        startDate: row.start_date,
        endDate: row.end_date,
        weeks: row.weeks,
        rentalFee: row.rental_fee,
        protectionType: row.protection_type,
        protectionAmount: row.protection_amount,
        totalPaid: row.total_amount,
        platformFee: row.platform_fee,
        paymentMethod: 'vietqr',
        paymentCode: String(row.payment_code),
        status: orderLabels[row.status] || row.status,
        rawStatus: row.status,
        expiresAt: row.expires_at,
        createdAt: row.created_at,
    };
}

export function walletEntry(row) {
    return {
        id: row.id,
        title: entryLabels[row.kind] || row.kind,
        description: row.order_id ? `Đơn ${row.order_id.slice(0, 8)}` : 'Số dư Thuê nhanh BTL',
        amount: row.amount,
        type: row.kind,
        date: row.created_at,
        status: 'Thành công',
    };
}
