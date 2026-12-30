import Image from '@/components/PreviewImage';
import SectionLink from '@/components/SectionLink';
import pangaiaBold from '@/app/fonts/pangaiaBold';
import pangaiaMedium from '@/app/fonts/pangaiaMedium';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field, FieldLabel } from '@/components/ui/field';

export default function DeliverySection() {
    return (
        <section
            id="contact-section"
            className="relative isolate flex min-h-[600px] items-center justify-center px-4 py-12"
        >
            <Image
                src="/images/bg.avif"
                asset="/images/bg.avif"
                alt=""
                fill
                sizes="100vw"
                className="-z-20 object-cover"
            />
            <div className="absolute inset-0 -z-10 bg-black/50" />
            <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl bg-black/40 shadow-2xl backdrop-blur-lg md:grid-cols-2">
                <div className="self-center p-8 text-white">
                    <h2 className={`mb-4 text-4xl font-bold md:text-5xl ${pangaiaBold.className}`}>
                        Home delivery
                    </h2>
                    <p className="mb-6 text-xl">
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
                        className={`text-center text-2xl font-bold text-gray-800 dark:text-foreground ${pangaiaMedium.className}`}
                    >
                        Track your order
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-muted-foreground">
                        Enter the order number from your confirmation. No sign-in needed.
                    </p>
                    <Field>
                        <FieldLabel htmlFor="delivery-number">Order number</FieldLabel>
                        <Input
                            id="delivery-number"
                            name="number"
                            required
                            maxLength={24}
                            className="h-11"
                        />
                    </Field>
                    <Button type="submit" className="h-11">
                        Check status
                    </Button>
                </form>
            </div>
        </section>
    );
}
