import { betterAuth } from 'better-auth';
import { drizzleAdapter } from '@better-auth/drizzle-adapter/relations-v2';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { eq } from 'drizzle-orm';
import { headers } from 'next/headers';
import { cache } from 'react';
import type { Permission } from '@/features/order/options';
import { redirect } from 'next/navigation';

export function configured() {
    return Boolean(
        process.env.DATABASE_URL &&
        process.env.BETTER_AUTH_URL &&
        process.env.BETTER_AUTH_SECRET &&
        process.env.GOOGLE_CLIENT_ID &&
        process.env.GOOGLE_CLIENT_SECRET,
    );
}
function createAuth() {
    return betterAuth({
        baseURL: process.env.BETTER_AUTH_URL,
        database: drizzleAdapter(db, { provider: 'pg', schema, transaction: true }),
        socialProviders: {
            google: {
                clientId: process.env.GOOGLE_CLIENT_ID!,
                clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            },
        },
        account: { accountLinking: { enabled: false } },
        session: { expiresIn: 60 * 60 * 24 * 7 },
    });
}
let instance: ReturnType<typeof createAuth> | undefined;
export function auth() {
    if (!configured()) throw Error('Sign-in unavailable');
    return (instance ??= createAuth());
}
export const identity = cache(async () => {
    if (!configured()) return null;
    const login = await auth().api.getSession({ headers: await headers() });
    if (!login || !login.user.emailVerified) return null;
    const [role] = await db
        .select({
            id: schema.roles.id,
            name: schema.roles.name,
            permissions: schema.roles.permissions,
        })
        .from(schema.members)
        .innerJoin(schema.roles, eq(schema.roles.id, schema.members.role))
        .where(eq(schema.members.email, login.user.email.toLowerCase()));
    const permissions = role?.permissions ?? [];
    const [grant] = permissions.length
        ? await db.select().from(schema.grants).where(eq(schema.grants.sessionId, login.session.id))
        : [];
    return {
        id: login.user.id,
        email: login.user.email,
        name: login.user.name,
        sessionId: login.session.id,
        role: role?.id ?? 'customer',
        permissions,
        verified: !!grant && grant.verifiedAt.getTime() > Date.now() - 12 * 3600000,
    };
});
export async function staff(permission?: Permission) {
    const actor = await identity();
    if (!actor?.permissions.length) redirect('/account');
    if (!actor.verified) redirect('/verify');
    if (
        permission &&
        (!actor.permissions.includes(permission) ||
            (permission === 'staff' && actor.role !== 'owner'))
    )
        redirect('/admin');
    return actor;
}
