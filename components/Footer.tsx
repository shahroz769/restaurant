import Link from 'next/link';
import { cacheLife } from 'next/cache';
import SectionLink from '@/components/SectionLink';
import { InstallApp } from '@/components/AppStatus';

async function getCurrentYear() {
    'use cache';
    cacheLife('days');
    return new Date().getFullYear();
}

export default async function Footer({ brand }: { brand: string }) {
    const year = await getCurrentYear();
    return (
        <footer className="bg-neutral-900 pt-8 pb-[calc(8rem+env(safe-area-inset-bottom))] text-white md:pb-8">
            <div className="container mx-auto px-4">
                <div className="grid gap-8 md:grid-cols-3">
                    <div className="space-y-4">
                        <h2 className="text-xl font-semibold">{brand}</h2>
                        <p className="text-sm">Home delivery · Cash on delivery</p>
                        <InstallApp />
                    </div>
                    <div>
                        <h3 className="mb-4 font-semibold">Contact</h3>
                        <a
                            href="mailto:baitalayawed@gmail.com"
                            className="inline-flex min-h-11 items-center break-all hover:underline md:min-h-0"
                        >
                            baitalayawed@gmail.com
                        </a>
                    </div>
                    <nav aria-label="Footer" className="flex flex-col items-start gap-1 md:gap-2">
                        <h3 className="mb-1 font-semibold md:mb-2">Orders</h3>
                        <SectionLink
                            href="#menu"
                            className="inline-flex min-h-11 items-center hover:underline md:min-h-0"
                        >
                            Menu
                        </SectionLink>
                        <Link
                            href="/track"
                            className="inline-flex min-h-11 items-center hover:underline md:min-h-0"
                        >
                            Track order
                        </Link>
                        <Link
                            href="/account"
                            className="inline-flex min-h-11 items-center hover:underline md:min-h-0"
                        >
                            My orders
                        </Link>
                        <Link
                            href="/privacy"
                            className="inline-flex min-h-11 items-center hover:underline md:min-h-0"
                        >
                            Privacy
                        </Link>
                    </nav>
                </div>
                <p className="mt-8 border-t border-gray-700 pt-8 text-sm">
                    © {year} {brand}
                </p>
            </div>
        </footer>
    );
}
