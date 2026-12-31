'use client';

import { useEffect, useState } from 'react';
import { Bell, BellOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { orderAlert } from './alerts';

export default function OrderAlerts({ number, publicKey }: { number: string; publicKey: string }) {
    const [registration, setRegistration] = useState<ServiceWorkerRegistration>();
    const [enabled, setEnabled] = useState(false);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState('');
    useEffect(() => {
        if (
            !('serviceWorker' in navigator) ||
            !('PushManager' in window) ||
            !('Notification' in window)
        )
            return;
        let active = true;
        navigator.serviceWorker.ready
            .then(async (worker) => {
                const sub = await worker.pushManager.getSubscription();
                const current = sub && (await orderAlert(number, sub.toJSON(), 'check'));
                if (active) {
                    setEnabled(Boolean(current));
                    setRegistration(worker);
                }
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, [number]);
    if (!registration) return null;
    async function toggle(worker: ServiceWorkerRegistration) {
        setBusy(true);
        setMessage('');
        try {
            if (!enabled && (await Notification.requestPermission()) !== 'granted') {
                setMessage('Allow notifications in your browser settings to get order updates.');
                return;
            }
            let sub = await worker.pushManager.getSubscription();
            if (!enabled && !sub) {
                sub = await worker.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: publicKey,
                });
            }
            const result = sub
                ? await orderAlert(number, sub.toJSON(), enabled ? 'disable' : 'enable')
                : false;
            if (result === null) {
                setMessage(
                    'Alerts are unavailable for this order. You can still check its status here.',
                );
                return;
            }
            setEnabled(result);
            setMessage(
                result
                    ? 'Notifications are on for this order.'
                    : 'Notifications are off for this order.',
            );
        } catch {
            setMessage('Couldn’t update notifications. Check your connection and try again.');
        } finally {
            setBusy(false);
        }
    }
    return (
        <div className="space-y-2 text-center">
            <Button
                variant="outline"
                className="min-h-11 w-full rounded-full"
                disabled={busy}
                onClick={() => void toggle(registration)}
            >
                {enabled ? <BellOff /> : <Bell />}
                {enabled ? 'Turn off order alerts' : 'Notify me about this order'}
            </Button>
            {message && (
                <p role="status" className="text-xs text-muted-foreground">
                    {message}
                </p>
            )}
        </div>
    );
}
