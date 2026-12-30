import {
    pgTable,
    pgEnum,
    text,
    timestamp,
    boolean,
    integer,
    jsonb,
    uniqueIndex,
    index,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { dishBadges } from '../features/dining/badges';
import type { Line, Permission } from '../features/order/options';

const id = () => text().primaryKey();
const createdAt = () => timestamp({ withTimezone: true }).defaultNow().notNull();
export const user = pgTable('users', {
    id: id(),
    name: text().notNull(),
    email: text().notNull().unique(),
    emailVerified: boolean().default(false).notNull(),
    image: text(),
    createdAt: createdAt(),
    updatedAt: createdAt(),
});
const userId = () =>
    text()
        .notNull()
        .references(() => user.id, { onDelete: 'cascade' });
export const session = pgTable('sessions', {
    id: id(),
    token: text().unique().notNull(),
    userId: userId(),
    expiresAt: timestamp().notNull(),
    ipAddress: text(),
    userAgent: text(),
    createdAt: createdAt(),
    updatedAt: createdAt(),
});
export const account = pgTable(
    'accounts',
    {
        id: id(),
        providerId: text().notNull(),
        accountId: text().notNull(),
        userId: userId(),
        accessToken: text(),
        refreshToken: text(),
        idToken: text(),
        accessTokenExpiresAt: timestamp(),
        refreshTokenExpiresAt: timestamp(),
        scope: text(),
        password: text(),
        createdAt: createdAt(),
        updatedAt: createdAt(),
    },
    (t) => [uniqueIndex().on(t.providerId, t.accountId)],
);
export const verification = pgTable('verification', {
    id: id(),
    identifier: text().notNull(),
    value: text().notNull(),
    expiresAt: timestamp().notNull(),
    createdAt: createdAt(),
    updatedAt: createdAt(),
});
export const roles = pgTable('roles', {
    id: id(),
    name: text().unique().notNull(),
    permissions: jsonb().$type<Permission[]>().notNull(),
});
export const members = pgTable(
    'members',
    {
        email: id(),
        role: text()
            .notNull()
            .references(() => roles.id),
    },
    (t) => [
        uniqueIndex('one_owner')
            .on(t.role)
            .where(sql`${t.role}='owner'`),
    ],
);
export const factors = pgTable('factors', {
    userId: userId().primaryKey(),
    secret: text().notNull(),
    enabled: boolean().default(false).notNull(),
    step: integer().default(0).notNull(),
    attempts: integer().default(0).notNull(),
    since: createdAt(),
});
export const grants = pgTable('grants', {
    sessionId: text()
        .primaryKey()
        .references(() => session.id, { onDelete: 'cascade' }),
    verifiedAt: createdAt(),
});
export const settings = pgTable('store', {
    id: id(),
    deliveryPhoto: jsonb().$type<{ image: string; thumbhash: string }>(),
    brand: text().notNull(),
    currency: text().notNull(),
    delivery: integer().notNull(),
    accepting: boolean().notNull(),
});
export const groups = pgTable('categories', {
    id: id(),
    name: text().unique().notNull(),
    active: boolean().default(true).notNull(),
    position: integer().notNull(),
});
export const dishBadge = pgEnum('dish_badge', dishBadges);
export const dishes = pgTable('dishes', {
    productId: id(),
    badge: dishBadge(),
    engName: text().notNull(),
    description: text().notNull(),
    image: text().notNull(),
    thumbhash: text(),
    category: text()
        .references(() => groups.id)
        .notNull(),
    price: integer(),
    sizes: boolean().notNull(),
    spicy: boolean().notNull(),
    cheese: integer(),
    active: boolean().notNull(),
    createdAt: createdAt(),
});
export const deals = pgTable('deals', {
    id: id(),
    title: text().notNull(),
    ids: text().array().notNull(),
    price: integer(),
    active: boolean().notNull(),
    position: integer().notNull(),
});
export const carts = pgTable('carts', {
    userId: userId().primaryKey(),
    lines: jsonb().$type<Line[]>().notNull(),
    version: integer().default(0).notNull(),
});
export const orders = pgTable(
    'orders',
    {
        number: id(),
        requestId: text().unique().notNull(),
        customer: text().references(() => user.id),
        createdBy: text().references(() => user.id),
        name: text().notNull(),
        phone: text().notNull(),
        address: text().notNull(),
        lines: jsonb().$type<Line[]>().notNull(),
        total: integer().notNull(),
        currency: text().notNull(),
        delivery: integer().notNull(),
        status: text().notNull(),
        createdAt: createdAt(),
        updatedAt: createdAt(),
    },
    (t) => [index().on(t.customer, t.createdAt), index().on(t.createdAt)],
);
export const orderAlerts = pgTable(
    'order_alerts',
    {
        id: id(),
        orderNumber: text()
            .notNull()
            .references(() => orders.number, { onDelete: 'cascade' }),
        subscription: jsonb().$type<import('web-push').PushSubscription>().notNull(),
    },
    (t) => [index().on(t.orderNumber)],
);
