'use client';
import { createAuthClient } from 'better-auth/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
const client = createAuthClient();
export function Login({ signedIn }: { signedIn: boolean }) {
    const [error, setError] = useState(false);
    const [busy, setBusy] = useState(false);
    async function run() {
        setBusy(true);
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
        <>
            <Button disabled={busy} onClick={run}>
                {signedIn ? 'Sign out' : 'Continue with Google'}
            </Button>
            {error && <p role="alert">Could not complete sign-in or sign-out. Try again.</p>}
        </>
    );
}
