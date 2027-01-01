import { Suspense } from 'react';
import { identity } from '@/lib/auth';
import { db } from '@/db';
import { factors, grants } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { generateSecret, generateURI, verifySync } from 'otplib';
import { symmetricEncrypt, symmetricDecrypt } from 'better-auth/crypto';
import QRCode from 'qrcode';
import Image from 'next/image';
import { redirect } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import pangaiaBold from '@/app/fonts/pangaiaBold';

export const metadata = { title: 'Verify login' };

async function pending() {
    const actor = await identity();
    if (!actor?.permissions.length) redirect('/account');
    if (actor.verified) redirect('/admin');
    return actor;
}
async function check(form: FormData) {
    'use server';
    const actor = await pending();
    const token = form.get('code');
    if (typeof token !== 'string') redirect('/verify?invalid=1');
    const ok = await db.transaction(async (tx) => {
        const [factor] = await tx
            .select()
            .from(factors)
            .where(eq(factors.userId, actor.id))
            .for('update');
        if (!factor) return false;
        const reset = Date.now() - factor.since.getTime() > 300000;
        if (!reset && factor.attempts >= 5) return false;
        const secret = await symmetricDecrypt({
            key: process.env.BETTER_AUTH_SECRET!,
            data: factor.secret,
        });
        const epoch = Math.floor(Date.now() / 1000);
        const step = Math.floor(epoch / 30);
        const result = /^\d{6}$/.test(token) ? verifySync({ secret, token, epoch }) : null;
        if (!result?.valid || step <= factor.step) {
            await tx
                .update(factors)
                .set({
                    attempts: reset ? 1 : factor.attempts + 1,
                    since: reset ? new Date() : factor.since,
                })
                .where(eq(factors.userId, actor.id));
            return false;
        }
        await tx
            .update(factors)
            .set({ enabled: true, attempts: 0, step })
            .where(eq(factors.userId, actor.id));
        await tx
            .insert(grants)
            .values({ sessionId: actor.sessionId })
            .onConflictDoUpdate({ target: grants.sessionId, set: { verifiedAt: new Date() } });
        return true;
    });
    redirect(ok ? '/admin' : '/verify?invalid=1');
}

type VerifySearchParams = Promise<{ invalid?: string }>;

export default function Verify({ searchParams }: { searchParams: VerifySearchParams }) {
    return (
        <Suspense fallback={<VerifySkeleton />}>
            <VerifyContent searchParams={searchParams} />
        </Suspense>
    );
}

export function VerifySkeleton() {
    return (
        <section className="mx-auto flex min-h-[78svh] max-w-md items-center px-4 py-12">
            <div className="w-full rounded-3xl bg-card p-7 shadow-sm ring-1 ring-border/60 md:p-9">
                <div className="mx-auto mb-4 size-14 rounded-full bg-muted animate-pulse" />
                <div className="mx-auto h-8 w-48 rounded bg-muted animate-pulse" />
                <div className="mt-6 h-12 w-full rounded-xl bg-muted animate-pulse" />
                <div className="mt-4 h-12 w-full rounded-full bg-muted animate-pulse" />
            </div>
        </section>
    );
}

async function VerifyContent({ searchParams }: { searchParams: VerifySearchParams }) {
    const actor = await pending();
    const key = process.env.BETTER_AUTH_SECRET!;
    const find = async () =>
        (await db.select().from(factors).where(eq(factors.userId, actor.id)))[0];
    let factor = await find();
    if (!factor) {
        await db
            .insert(factors)
            .values({
                userId: actor.id,
                secret: await symmetricEncrypt({ key, data: generateSecret() }),
            })
            .onConflictDoNothing();
        factor = await find();
    }
    const uri = factor.enabled
        ? null
        : generateURI({
              issuer: 'Restaurant admin',
              label: actor.email,
              secret: await symmetricDecrypt({ key, data: factor.secret }),
          });
    const invalid = Boolean((await searchParams).invalid);
    return (
        <section className="mx-auto flex min-h-[78svh] max-w-md items-center px-4 py-12">
            <div className="w-full rounded-3xl bg-card p-7 shadow-sm ring-1 ring-border/60 md:p-9">
                <div className="mb-6 text-center">
                    <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-palace-yellow text-[#230101] shadow-xs">
                        <ShieldCheck className="size-7" />
                    </span>
                    <p className="mb-2 text-xs font-semibold tracking-wider text-primary uppercase">
                        - ADMIN SECURITY -
                    </p>
                    <h1
                        className={`text-balance text-3xl leading-[1.1] font-bold tracking-[-0.02em] ${pangaiaBold.className}`}
                    >
                        {uri ? 'Set up 2FA' : 'Verify your login'}
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground text-pretty">
                        {uri
                            ? 'Scan this code with your authenticator app, then enter the six digits.'
                            : 'Enter the latest 6-digit code from your authenticator app.'}
                    </p>
                </div>
                {uri && (
                    <div className="mx-auto mb-6 w-fit rounded-2xl bg-white p-3.5 shadow-xs ring-1 ring-border/60">
                        <Image
                            className="block"
                            unoptimized
                            src={await QRCode.toDataURL(uri, { width: 220, margin: 1 })}
                            width={220}
                            height={220}
                            alt="Authenticator setup QR code"
                        />
                    </div>
                )}
                <form action={check} className="flex flex-col gap-5">
                    <Field>
                        <FieldLabel htmlFor="code" className="text-sm font-semibold">
                            Authenticator code
                        </FieldLabel>
                        <Input
                            id="code"
                            name="code"
                            inputMode="numeric"
                            pattern="[0-9]{6}"
                            maxLength={6}
                            enterKeyHint="done"
                            placeholder="000000"
                            autoComplete="one-time-code"
                            aria-invalid={invalid || undefined}
                            aria-describedby={invalid ? 'code-error' : undefined}
                            required
                            className="h-12 rounded-xl text-center font-mono text-xl tracking-[0.4em]"
                        />
                    </Field>
                    {invalid && (
                        <p
                            id="code-error"
                            role="alert"
                            className="rounded-xl bg-destructive/10 px-4 py-3 text-center text-xs font-medium text-destructive"
                        >
                            Use a fresh code. After five failed attempts, wait five minutes.
                        </p>
                    )}
                    <Button
                        type="submit"
                        size="lg"
                        className="h-12 w-full rounded-full bg-action font-semibold text-action-foreground hover:bg-action/90"
                    >
                        Verify and open dashboard
                    </Button>
                </form>
            </div>
        </section>
    );
}
