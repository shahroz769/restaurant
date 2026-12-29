import { identity } from '@/lib/auth';
import { db } from '@/db';
import { factors, grants } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { generateSecret, generateURI, verifySync } from 'otplib';
import { symmetricEncrypt, symmetricDecrypt } from 'better-auth/crypto';
import QRCode from 'qrcode';
import Image from 'next/image';
import { redirect } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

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
export default async function Verify({
    searchParams,
}: {
    searchParams: Promise<{ invalid?: string }>;
}) {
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
    return (
        <Card className="mx-auto my-12 max-w-sm">
            <CardHeader>
                <CardTitle>
                    {uri ? 'Set up two-factor authentication' : 'Verify your login'}
                </CardTitle>
                <CardDescription>
                    {uri
                        ? 'Scan this code with your authenticator app, then enter the six digits.'
                        : 'Enter the latest code from your authenticator app.'}
                </CardDescription>
            </CardHeader>
            <CardContent>
                {uri && (
                    <Image
                        className="mx-auto"
                        unoptimized
                        src={await QRCode.toDataURL(uri, { width: 220 })}
                        width={220}
                        height={220}
                        alt="Authenticator setup QR code"
                    />
                )}
                <form action={check} className="flex flex-col gap-4">
                    <Field>
                        <FieldLabel htmlFor="code">Authenticator code</FieldLabel>
                        <Input
                            id="code"
                            name="code"
                            inputMode="numeric"
                            pattern="[0-9]{6}"
                            maxLength={6}
                            autoComplete="one-time-code"
                            required
                        />
                    </Field>
                    {(await searchParams).invalid && (
                        <p role="alert">
                            Use a fresh code. After five failed attempts, wait five minutes.
                        </p>
                    )}
                    <Button type="submit">Verify and open dashboard</Button>
                </form>
            </CardContent>
        </Card>
    );
}
