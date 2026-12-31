'use client';
import { createAuthClient } from 'better-auth/react';
import { LogOut } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

const client = createAuthClient();

function GoogleMark() {
    return (
        <svg aria-hidden viewBox="0 0 24 24" className="size-4 shrink-0">
            <path
                fill="#4285F4"
                d="M23.5 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.83Z"
            />
            <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
            />
            <path
                fill="#FBBC05"
                d="M5.29 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.28a12 12 0 0 0 0 10.8l4.01-3.1Z"
            />
            <path
                fill="#EA4335"
                d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4.01 3.1C6.23 6.86 8.88 4.75 12 4.75Z"
            />
        </svg>
    );
}

export function Login({ signedIn, className }: { signedIn: boolean; className?: string }) {
    const [error, setError] = useState(false);
    const [busy, setBusy] = useState(false);
    async function run() {
        setBusy(true);
        setError(false);
        try {
            if (signedIn) {
                const result = await client.signOut();
                if (result.error) throw Error();
                window.location.assign('/');
            } else {
                const result = await client.signIn.social({
                    provider: 'google',
                    callbackURL: '/account?login=1',
                });
                if (result.error) throw Error();
            }
        } catch {
            setBusy(false);
            setError(true);
        }
    }
    return (
        <div className={className}>
            <Button
                disabled={busy}
                onClick={run}
                size="lg"
                variant={signedIn ? 'outline' : 'default'}
                className={
                    signedIn
                        ? 'h-11 rounded-full px-6'
                        : 'h-12 w-full rounded-full bg-white text-[#251e19] shadow-sm ring-1 ring-border hover:bg-secondary/70 dark:bg-card dark:text-foreground dark:hover:bg-muted'
                }
            >
                {signedIn ? <LogOut className="size-4" /> : <GoogleMark />}
                {busy
                    ? signedIn
                        ? 'Signing out…'
                        : 'Opening Google…'
                    : signedIn
                      ? 'Sign out'
                      : 'Continue with Google'}
            </Button>
            {error && (
                <p
                    role="alert"
                    className="mt-3 rounded-xl bg-destructive/10 px-4 py-2.5 text-center text-xs font-medium text-destructive"
                >
                    Could not complete sign-in or sign-out. Try again.
                </p>
            )}
        </div>
    );
}
