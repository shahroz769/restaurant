import { Suspense } from 'react';
import Link from 'next/link';
import PreviewImage from '@/components/PreviewImage';
import { desc, eq, count } from 'drizzle-orm';
import {
    ClipboardList,
    PlusCircle,
    Utensils,
    Shapes,
    Tags,
    Users,
    Settings,
    Store as Shop,
} from 'lucide-react';
import { staff } from '@/lib/auth';
import { db } from '@/db';
import { orders, members, roles, user } from '@/db/schema';
import { catalog, storefront } from '@/db/store';
import { money, statuses, type Permission, type Store } from '@/features/order/options';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button, buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FieldGroup, Field, FieldLabel } from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Refresh } from '@/components/Refresh';
import { Check, Pick, Entry, Save } from './controls';
import { saveDish, saveGroup, assign, createRole, saveSettings, updateStatus } from './actions';
import { badgeColors, dishBadges } from '@/features/dining/badges';
import { DealManager } from './deals';
import { CreateOrder } from './create';
import { Login } from '../account/login';

const navigation = [
    ['orders', 'Orders', 'orders', ClipboardList],
    ['create', 'Add order', 'create', PlusCircle],
    ['categories', 'Categories', 'menu', Shapes],
    ['menu', 'Menu items', 'menu', Utensils],
    ['deals', 'Deals', 'menu', Tags],
    ['staff', 'Users & roles', 'staff', Users],
    ['settings', 'Settings', 'settings', Settings],
] as const;
type Params = {
    tab?: string;
    edit?: string;
    error?: string;
    saved?: string;
    page?: string;
    status?: string;
};

export const metadata = { title: 'Admin' };

export default function Dashboard({ searchParams }: { searchParams: Promise<Params> }) {
    return (
        <Suspense fallback={<AdminSkeleton />}>
            <DashboardContent searchParams={searchParams} />
        </Suspense>
    );
}

export function AdminSkeleton() {
    return (
        <div className="min-h-screen bg-muted text-foreground md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
            <aside className="flex flex-col gap-4 border-r bg-background p-5">
                <div className="h-6 w-32 rounded bg-muted animate-pulse" />
                <div className="grid gap-2">
                    {[0, 1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-9 rounded-lg bg-muted animate-pulse" />
                    ))}
                </div>
            </aside>
            <div className="p-6">
                <div className="mb-6 h-8 w-40 rounded bg-background animate-pulse" />
                <div className="h-64 rounded-2xl bg-background animate-pulse" />
            </div>
        </div>
    );
}

async function DashboardContent({ searchParams }: { searchParams: Promise<Params> }) {
    const actor = await staff();
    const params = await searchParams;
    const tabs = navigation.filter(([, , permission]) => actor.permissions.includes(permission));
    const [tab, title] = tabs.find(([id]) => id === params.tab) ?? tabs[0];
    const store = await catalog();
    return (
        <div className="min-h-screen bg-muted text-foreground md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
            <aside className="flex flex-col gap-6 border-r bg-background p-5">
                <Link href="/" className="flex items-center gap-2 font-semibold">
                    <Shop />
                    {store.config.brand}
                </Link>
                <nav aria-label="Dashboard" className="flex gap-1 overflow-auto md:flex-col">
                    {tabs.map(([id, label, , Icon]) => (
                        <Link
                            key={id}
                            href={`/admin?tab=${id}`}
                            aria-current={id === tab ? 'page' : undefined}
                            className={buttonVariants({
                                variant: tab === id ? 'secondary' : 'ghost',
                                className: 'justify-start',
                            })}
                        >
                            <Icon data-icon="inline-start" />
                            {label}
                        </Link>
                    ))}
                </nav>
                <div className="flex flex-wrap items-center gap-2 md:mt-auto">
                    <span className="wrap-anywhere text-sm">{actor.email}</span>
                    <Login signedIn />
                </div>
            </aside>
            <section className="mx-auto w-full min-w-0 max-w-7xl p-4 md:p-8">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
                    <Badge variant="outline">
                        {store.config.accepting ? 'Accepting orders' : 'Ordering closed'}
                    </Badge>
                </div>
                {params.error && (
                    <p role="alert" className="mb-4 text-destructive">
                        {params.error}
                    </p>
                )}
                {params.saved && (
                    <p role="status" className="mb-4">
                        Changes saved.
                    </p>
                )}
                {tab === 'orders' && <OrderList params={params} />}
                {tab === 'create' && <CreateOrder store={await storefront()} />}
                {tab === 'menu' && <Menu store={store} edit={params.edit} />}
                {tab === 'deals' && <DealManager store={store} edit={params.edit} />}
                {tab === 'categories' && <Categories store={store} edit={params.edit} />}
                {tab === 'settings' && <SettingsForm store={store} />}
                {tab === 'staff' && <Access />}
            </section>
        </div>
    );
}

async function OrderList({ params }: { params: Params }) {
    const page = Math.max(1, Math.min(100000, parseInt(params.page ?? '1', 10) || 1));
    const status = statuses.find((s) => s === params.status);
    const totals = await db
        .select({ status: orders.status, n: count() })
        .from(orders)
        .groupBy(orders.status);
    const list = await db
        .select()
        .from(orders)
        .where(status ? eq(orders.status, status) : undefined)
        .orderBy(desc(orders.createdAt))
        .limit(21)
        .offset((page - 1) * 20);
    const url = `/admin?tab=orders&status=${encodeURIComponent(status ?? '')}&page=`;
    return (
        <div className="flex flex-col gap-4">
            <Refresh />
            <div className="flex flex-wrap gap-2">
                {['All', ...statuses].map((s) => (
                    <Link
                        key={s}
                        className={buttonVariants({
                            variant: (status ?? 'All') === s ? 'default' : 'outline',
                            size: 'sm',
                        })}
                        href={`/admin?tab=orders&status=${encodeURIComponent(s)}`}
                    >
                        {s}{' '}
                        {totals.reduce(
                            (sum, t) => sum + (s === 'All' || s === t.status ? t.n : 0),
                            0,
                        )}
                    </Link>
                ))}
            </div>
            {!list.length && <p>No orders here yet.</p>}
            {list.slice(0, 20).map((order) => {
                const next = statuses.findIndex((s) => s === order.status) + 1;
                return (
                    <Card key={order.number}>
                        <CardHeader>
                            <CardTitle className="flex flex-wrap items-center justify-between gap-2">
                                {order.name}
                                <Badge>{order.status}</Badge>
                            </CardTitle>
                            <CardDescription className="wrap-anywhere">
                                {order.number} ·{' '}
                                {order.createdAt.toLocaleString('en-PK', {
                                    timeZone: 'Asia/Karachi',
                                })}{' '}
                                PKT · {order.createdBy ? 'Staff' : 'Website'}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-3">
                            <p className="wrap-anywhere">
                                {order.phone} · {order.address}
                            </p>
                            <ul>
                                {order.lines.map((l) => (
                                    <li key={l.key} className="wrap-anywhere py-1 text-sm">
                                        <strong>
                                            {l.quantity} × {l.name}
                                        </strong>{' '}
                                        ·{' '}
                                        {[
                                            l.contents,
                                            l.size,
                                            l.preference,
                                            l.cheese ? 'Extra cheese' : '',
                                            l.notes,
                                        ]
                                            .filter(Boolean)
                                            .join(' · ')}
                                    </li>
                                ))}
                            </ul>
                            <p className="font-semibold">
                                {money(order.total, order.currency)} · Cash on delivery
                            </p>
                            {next > 0 && next < 4 && (
                                <form action={updateStatus} className="flex flex-wrap gap-2">
                                    <input type="hidden" name="number" value={order.number} />
                                    <input type="hidden" name="before" value={order.status} />
                                    <Button type="submit" name="status" value={statuses[next]}>
                                        Mark {statuses[next]}
                                    </Button>
                                    <Button
                                        type="submit"
                                        name="status"
                                        value="Cancelled"
                                        variant="outline"
                                    >
                                        Cancel order
                                    </Button>
                                </form>
                            )}
                        </CardContent>
                    </Card>
                );
            })}
            <div className="flex gap-2">
                {page > 1 && (
                    <Link className={buttonVariants()} href={url + (page - 1)}>
                        Previous
                    </Link>
                )}
                {list.length > 20 && (
                    <Link className={buttonVariants()} href={url + (page + 1)}>
                        Next
                    </Link>
                )}
            </div>
        </div>
    );
}

function Categories({ store, edit }: { store: Store; edit?: string }) {
    const group = store.categories.find((c) => c.id === edit);
    return (
        <div className="grid items-start gap-5 lg:grid-cols-[20rem_1fr]">
            <Card key={edit}>
                <CardHeader>
                    <CardTitle>{group ? 'Edit category' : 'New category'}</CardTitle>
                </CardHeader>
                <CardContent>
                    <form action={saveGroup}>
                        <FieldGroup>
                            <input type="hidden" name="id" value={group?.id ?? ''} />
                            <Entry
                                label="Category name"
                                name="name"
                                defaultValue={group?.name}
                                maxLength={45}
                            />
                            <Entry
                                label="Display position"
                                name="position"
                                type="number"
                                min={0}
                                max={10000}
                                defaultValue={group?.position ?? store.categories.length}
                            />
                            <Check
                                name="active"
                                label="Show on menu"
                                checked={group?.active ?? true}
                            />
                            <Save />
                            {group && <Link href="/admin?tab=categories">New category</Link>}
                        </FieldGroup>
                    </form>
                </CardContent>
            </Card>
            <Card>
                <CardContent>
                    {store.categories.map((c) => (
                        <div
                            key={c.id}
                            className="flex items-center justify-between gap-3 border-b py-2 text-sm"
                        >
                            {c.name} · {store.items.filter((i) => i.category === c.id).length} items{' '}
                            {!c.active && ' · Hidden'}
                            <Link
                                className={buttonVariants({ variant: 'ghost' })}
                                href={`/admin?tab=categories&edit=${encodeURIComponent(c.id)}`}
                            >
                                Edit
                            </Link>
                        </div>
                    ))}
                </CardContent>
            </Card>
        </div>
    );
}

function Menu({ store, edit }: { store: Store; edit?: string }) {
    const item = store.items.find((i) => i.productId === edit);
    const currency = store.config.currency;
    if (edit)
        return (
            <Card className="max-w-xl" key={edit}>
                <CardHeader>
                    <CardTitle>{item ? 'Edit item' : 'New item'}</CardTitle>
                    <CardDescription>
                        Prices in {currency}. Leave cheese blank to disable it.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form action={saveDish}>
                        <FieldGroup>
                            <input type="hidden" name="id" value={item?.productId ?? ''} />
                            <Entry
                                label="Item name"
                                name="name"
                                defaultValue={item?.engName}
                                maxLength={100}
                            />
                            <Pick
                                label="Category"
                                name="category"
                                initial={item?.category}
                                options={store.categories.map((c) => ({
                                    value: c.id,
                                    label: c.name,
                                }))}
                            />
                            <Pick
                                label="Dish badge"
                                name="badge"
                                initial={item?.badge ?? 'None'}
                                options={['None', ...dishBadges].map((value) => ({
                                    value,
                                    label: value,
                                }))}
                            />
                            <Field>
                                <FieldLabel htmlFor="description">Description</FieldLabel>
                                <Textarea
                                    name="description"
                                    id="description"
                                    defaultValue={item?.description}
                                    maxLength={600}
                                />
                            </Field>
                            <Entry
                                label="Regular price"
                                name="price"
                                type="number"
                                min="0.01"
                                step="0.01"
                                defaultValue={item?.price ? item.price / 100 : ''}
                            />
                            <Entry
                                label="Extra cheese price"
                                name="cheese"
                                type="number"
                                required={false}
                                min="0"
                                step="0.01"
                                defaultValue={item?.cheese != null ? item.cheese / 100 : ''}
                            />
                            <Entry
                                label="Replace photo · up to 3 MB"
                                type="file"
                                name="image"
                                accept="image/jpeg,image/webp,image/png"
                                required={false}
                            />
                            <Check
                                name="sizes"
                                label="Small (75%), regular and large (150%)"
                                checked={item?.sizes ?? true}
                            />
                            <Check name="spicy" label="Offer spice levels" checked={item?.spicy} />
                            <Check
                                name="active"
                                label="Show on menu"
                                checked={item?.active ?? true}
                            />
                            <Save />
                            <Link href="/admin?tab=menu">Cancel</Link>
                        </FieldGroup>
                    </form>
                </CardContent>
            </Card>
        );
    return (
        <Card>
            <CardHeader>
                <CardTitle>{store.items.length} items</CardTitle>
                <Link
                    className={buttonVariants({ className: 'w-fit' })}
                    href="/admin?tab=menu&edit=new"
                >
                    Add item
                </Link>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            {['Dish', 'Category', 'Price', 'Visibility', ''].map((h) => (
                                <TableHead key={h}>{h}</TableHead>
                            ))}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {store.items.map((i) => (
                            <TableRow key={i.productId}>
                                <TableCell>
                                    {i.engName}
                                    {i.badge && (
                                        <Badge className={`ml-2 ${badgeColors[i.badge]}`}>
                                            {i.badge}
                                        </Badge>
                                    )}
                                </TableCell>
                                <TableCell>
                                    {store.categories.find((c) => c.id === i.category)?.name}
                                </TableCell>
                                <TableCell>{money(i.price, currency)}</TableCell>
                                <TableCell>{i.active ? 'Listed' : 'Hidden'}</TableCell>
                                <TableCell>
                                    <Link
                                        className={buttonVariants({
                                            variant: 'outline',
                                            size: 'sm',
                                        })}
                                        href={`/admin?tab=menu&edit=${i.productId}`}
                                    >
                                        Edit
                                    </Link>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}

function SettingsForm({ store: { config } }: { store: Store }) {
    return (
        <Card className="max-w-lg">
            <CardHeader>
                <CardTitle>Storefront</CardTitle>
                <CardDescription>
                    Review sample prices before opening. Changing currency does not convert prices.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form action={saveSettings}>
                    <FieldGroup>
                        <Entry
                            label="Brand name"
                            name="brand"
                            defaultValue={config.brand}
                            maxLength={70}
                        />
                        <Entry
                            label="Currency code"
                            name="currency"
                            defaultValue={config.currency}
                            maxLength={3}
                        />
                        <Entry
                            label="Home delivery fee"
                            name="delivery"
                            type="number"
                            step="0.01"
                            min={0}
                            defaultValue={config.delivery / 100}
                        />
                        <Check
                            label="Accept cash-on-delivery orders"
                            name="accepting"
                            checked={config.accepting}
                        />
                        <fieldset className="space-y-3">
                            <legend className="text-sm font-medium">
                                Home delivery background
                            </legend>
                            <div className="relative aspect-video overflow-hidden rounded-xl">
                                <PreviewImage
                                    src={config.deliveryPhoto?.image ?? '/images/bg.avif'}
                                    thumbhash={config.deliveryPhoto?.thumbhash}
                                    asset="/images/bg.avif"
                                    previewSize={32}
                                    alt="Current home delivery background"
                                    fill
                                    sizes="(max-width: 512px) 100vw, 480px"
                                    className="object-cover"
                                />
                            </div>
                            <Entry
                                label="Replace photo · JPG, PNG or WebP up to 3 MB"
                                type="file"
                                name="deliveryPhoto"
                                accept="image/jpeg,image/webp,image/png"
                                required={false}
                            />
                            <p className="text-sm text-muted-foreground">
                                The blurred panel is generated automatically when you save.
                            </p>
                            {config.deliveryPhoto && (
                                <Check
                                    name="resetDeliveryPhoto"
                                    label="Restore default photo"
                                    checked={false}
                                />
                            )}
                        </fieldset>
                        <Save />
                    </FieldGroup>
                </form>
            </CardContent>
        </Card>
    );
}

async function Access() {
    await staff('staff');
    const [available, assigned, registered] = await Promise.all([
        db.select().from(roles),
        db.select().from(members),
        db.select({ email: user.email }).from(user),
    ]);
    const labels: Record<Permission, string> = {
        orders: 'View and update orders',
        create: 'Create orders',
        menu: 'Edit categories and dishes',
        settings: 'Store settings',
        staff: 'Manage staff',
    };
    return (
        <div className="grid gap-5 lg:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle>Assign access</CardTitle>
                    <CardDescription>
                        Use their Google email. Select Customer to remove dashboard access.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form action={assign}>
                        <FieldGroup>
                            <Entry label="Google email" name="email" type="email" />
                            <Pick
                                name="role"
                                label="Role"
                                initial="customer"
                                options={available
                                    .filter((r) => r.id !== 'owner')
                                    .map((r) => ({ label: r.name, value: r.id }))}
                            />
                            <Save label="Assign role" />
                        </FieldGroup>
                    </form>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Custom role</CardTitle>
                </CardHeader>
                <CardContent>
                    <form action={createRole}>
                        <FieldGroup>
                            <Entry label="Role name" name="name" maxLength={50} />
                            {Object.entries(labels)
                                .filter(([id]) => id !== 'staff')
                                .map(([id, label]) => (
                                    <Check key={id} name={id} label={label} />
                                ))}
                            <Save label="Create role" />
                        </FieldGroup>
                    </form>
                </CardContent>
            </Card>
            <Card className="lg:col-span-2">
                <CardHeader>
                    <CardTitle>Users</CardTitle>
                </CardHeader>
                <CardContent>
                    {[
                        ...new Set([...assigned, ...registered].map((u) => u.email.toLowerCase())),
                    ].map((email) => (
                        <div
                            key={email}
                            className="flex flex-wrap justify-between gap-2 py-2 text-sm"
                        >
                            {email}
                            <Badge variant="secondary">
                                {available.find(
                                    (r) => r.id === assigned.find((u) => u.email === email)?.role,
                                )?.name ?? 'Customer'}
                            </Badge>
                        </div>
                    ))}
                </CardContent>
            </Card>
        </div>
    );
}
