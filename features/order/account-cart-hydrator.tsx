'use client';

import { useEffect, useRef } from 'react';
import { useCartHydrate } from './cart';
import type { Line } from './options';

export function AccountCartHydrator({
    uid,
    existing,
}: {
    uid: string;
    existing?: { lines: Line[]; version: number };
}) {
    const hydrate = useCartHydrate();
    const applied = useRef<string | null>(null);
    useEffect(() => {
        if (applied.current === uid) return;
        applied.current = uid;
        hydrate(uid, existing);
    }, [uid, existing, hydrate]);
    return null;
}
