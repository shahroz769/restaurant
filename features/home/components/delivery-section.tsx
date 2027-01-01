import { ThumbHashImage } from '@/components/PreviewImage';
import assets from '@/lib/asset-previews.json';
import type { Store } from '@/features/order/options';
import SectionLink from '@/components/SectionLink';
import pangaiaBold from '@/app/fonts/pangaiaBold';
import pangaiaMedium from '@/app/fonts/pangaiaMedium';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';

export default function DeliverySection({ photo }: { photo: Store['config']['deliveryPhoto'] }) {
    const hash = photo?.thumbhash ?? assets['/images/bg.avif'];
    return (
        <section
            id="contact-section"
            className="relative isolate flex min-h-[600px] items-center justify-center px-4 py-12"
        >
            {photo?.image ? (
                <img
                    src={photo.image}
                    alt=""
                    width={1280}
                    height={720}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 -z-20 h-full w-full object-cover"
                />
            ) : (
                <picture className="contents">
                    <source
                        type="image/avif"
                        srcSet="/images/bg-640.avif 640w, /images/bg-1280.avif 1280w, /images/bg.avif 1920w"
                        sizes="100vw"
                    />
                    <source
                        type="image/webp"
                        srcSet="/images/bg-640.webp 640w, /images/bg-1280.webp 1280w"
                        sizes="100vw"
                    />
                    <img
                        src="/images/bg-1280.webp"
                        alt=""
                        width={1920}
                        height={1200}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 -z-20 h-full w-full object-cover"
                    />
                </picture>
            )}
            <div className="absolute inset-0 -z-10 bg-black/50" />
            <div className="relative isolate grid w-full max-w-4xl overflow-hidden rounded-3xl bg-black shadow-2xl md:grid-cols-2">
                {/* Match the section's crop, including its py-12 padding, without a live filter. */}
                <div className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[calc(100%+6rem)] min-h-[600px] w-screen -translate-1/2">
                    <ThumbHashImage hash={hash} />
                </div>
                <div className="self-center p-8 text-white">
                    <h2
                        className={`mb-4 text-balance text-4xl leading-[1.1] font-bold tracking-[-0.02em] md:text-5xl ${pangaiaBold.className}`}
                    >
                        Home delivery
                    </h2>
                    <p className="mb-6 text-xl text-pretty">
                        Choose your dishes and enter your delivery address at checkout. Pay in cash
                        when your order arrives.
                    </p>
                    <SectionLink
                        href="#menu"
                        className="font-semibold underline underline-offset-4"
                    >
                        Browse the menu
                    </SectionLink>
                </div>
                <form
                    action="/track"
                    className="flex flex-col justify-center gap-5 rounded-t-3xl bg-card p-6 md:rounded-l-3xl md:rounded-tr-none"
                >
                    <h3
                        className={`text-center text-balance text-2xl font-bold text-gray-800 dark:text-foreground ${pangaiaMedium.className}`}
                    >
                        Track your order
                    </h3>
                    <p className="text-sm text-gray-600 text-pretty dark:text-muted-foreground">
                        Enter the order number from your confirmation. No sign-in needed.
                    </p>
                    <Field>
                        <FieldLabel htmlFor="delivery-number">Order number</FieldLabel>
                        <Input
                            id="delivery-number"
                            name="number"
                            required
                            maxLength={24}
                            pattern="[0-9A-Fa-f]{24}"
                            autoCapitalize="characters"
                            autoCorrect="off"
                            spellCheck={false}
                            enterKeyHint="search"
                            aria-describedby="delivery-number-hint"
                            className="h-12 rounded-xl px-4 font-mono uppercase"
                        />
                        <FieldDescription id="delivery-number-hint" className="text-xs">
                            24-character hex code from your confirmation.
                        </FieldDescription>
                    </Field>
                    <Button type="submit" className="h-11">
                        Check status
                    </Button>
                </form>
            </div>
        </section>
    );
}
