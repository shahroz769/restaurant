import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { storefront } from '@/db/store';
import pangaiaBold from '@/app/fonts/pangaiaBold';
import pangaiaMedium from '@/app/fonts/pangaiaMedium';

export const metadata: Metadata = { title: 'Privacy' };

export default async function PrivacyPage() {
    const { config } = await storefront();
    return (
        <section className="mx-auto max-w-2xl px-4 pt-3 pb-32 md:pt-12">
            <Link
                href="/#menu"
                className="mb-6 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-card ps-3 pe-4 text-xs font-semibold text-muted-foreground shadow-xs ring-1 ring-border/60 transition-colors hover:text-foreground"
            >
                <ArrowLeft className="size-3.5" />
                Back to menu
            </Link>
            <article className="rounded-3xl bg-card p-6 shadow-sm ring-1 ring-border/60 md:p-8">
                <div className="mb-6 flex items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-palace-yellow text-[#230101]">
                        <ShieldCheck className="size-5" aria-hidden />
                    </span>
                    <div>
                        <p className="text-xs font-semibold tracking-wider text-primary uppercase">
                            {config.brand}
                        </p>
                        <h1
                            className={`text-balance text-3xl leading-[1.1] font-bold tracking-[-0.02em] md:text-4xl ${pangaiaBold.className}`}
                        >
                            Privacy notice
                        </h1>
                    </div>
                </div>
                <div className="max-w-[65ch] space-y-6 text-[15px] leading-relaxed text-muted-foreground text-pretty">
                    <section className="space-y-2">
                        <h2
                            className={`text-balance text-xl font-bold text-foreground ${pangaiaMedium.className}`}
                        >
                            What we collect
                        </h2>
                        <ul className="list-disc space-y-1.5 pl-5">
                            <li>
                                <strong className="text-foreground">Orders:</strong> your name,
                                phone number, delivery address, and ordered items so we can prepare
                                and deliver your food.
                            </li>
                            <li>
                                <strong className="text-foreground">Optional account:</strong> if
                                you sign in with Google, we store your name, email address, and
                                session to sync your cart and order history.
                            </li>
                            <li>
                                <strong className="text-foreground">
                                    Optional order alerts:
                                </strong>{' '}
                                if you enable notifications on the tracking page, we store your
                                browser push subscription only to send status updates for that
                                order.
                            </li>
                            <li>
                                <strong className="text-foreground">On your device:</strong> your
                                cart is saved in <code>localStorage</code> and your theme choice is
                                saved in a first-party cookie. Public menu data may be cached for
                                offline viewing.
                            </li>
                        </ul>
                    </section>
                    <section className="space-y-2">
                        <h2
                            className={`text-balance text-xl font-bold text-foreground ${pangaiaMedium.className}`}
                        >
                            Tracking & third parties
                        </h2>
                        <p>
                            We do not run third-party advertising or analytics trackers. Menu photos
                            are served from Cloudinary.
                        </p>
                    </section>
                    <section className="space-y-2">
                        <h2
                            className={`text-balance text-xl font-bold text-foreground ${pangaiaMedium.className}`}
                        >
                            Data removal & contact
                        </h2>
                        <p>
                            To request deletion of your account or order records, email{' '}
                            <a
                                href="mailto:baitalayawed@gmail.com"
                                className="font-medium text-foreground underline underline-offset-4"
                            >
                                baitalayawed@gmail.com
                            </a>
                            .
                        </p>
                    </section>
                </div>
            </article>
        </section>
    );
}
