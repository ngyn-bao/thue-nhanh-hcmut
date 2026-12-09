import { useEffect, useState } from 'react';
import { api } from '../api';

export function useQuote(id: string | undefined, weeks: number, season: number) {
    const [quote, setQuote] = useState({ key: '', amount: 0, error: '' });
    const key = [id, weeks, season].join(':');
    useEffect(() => {
        if (!id) return;
        const controller = new AbortController();
        void api<{ amount: number }>('/listings/' + id + '/quote?weeks=' + weeks, undefined, controller.signal)
            .then(value => { if (!controller.signal.aborted) setQuote({ key, amount: value.amount, error: '' }); })
            .catch(error => { if (!controller.signal.aborted) setQuote({ key, amount: 0, error: error.message }); });
        return () => controller.abort();
    }, [id, weeks, key]);
    return key === quote.key ? quote : { amount: 0, error: '' };
}

