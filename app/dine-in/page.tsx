'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function LegacyMenu() {
    useEffect(() => {
        window.location.replace('/' + (window.location.hash || '#menu'));
    }, []);

    return <Link href="/#menu">View menu</Link>;
}
