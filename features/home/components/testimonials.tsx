import Image from 'next/image';
import first from '@/assets/images/testimonials/testimonial1.jpg';
import second from '@/assets/images/testimonials/testimonial2.jpg';
import pangaiaMedium from '@/app/fonts/pangaiaMedium';
import SectionHeader from '@/components/SectionHeader';

const reviews = [
    [
        'The best restaurant',
        'From the moment we stepped in, we were enveloped in an inviting atmosphere and greeted with warm smiles.',
    ],
    ['Simply delicious', 'Each dish was prepared and beautifully presented.'],
    ['One of a kind restaurant', 'The food was the highlight of our evening. Highly recommended.'],
    [
        'Exceptional dining experience',
        "The menu is diverse, the flavors are bold, and the presentation is always Instagram-worthy. It's become our go-to spot for special occasions.",
    ],
    [
        'A culinary journey',
        "From appetizers to desserts, each dish tells a story. The chef's creativity shines through in every bite.",
    ],
    [
        'Hidden gem',
        "I stumbled upon this place by chance, and it's now my favorite restaurant in the city. The fusion of flavors is unlike anything I've tasted before. A must-visit for food enthusiasts!",
    ],
];

export default function Testimonials() {
    return (
        <section id="testimonials" className="py-8 md:py-10">
            <SectionHeader sub="Testimonials">What Our Customers Say</SectionHeader>
            <div className="category-pictures mt-12 overflow-hidden motion-reduce:overflow-x-auto">
                <div data-marquee="" className="flex w-max motion-safe:animate-[marquee_48s_linear_infinite] hover:[animation-play-state:paused] active:[animation-play-state:paused]">
                    {[...reviews, ...reviews].map(([title, body], index) => {
                        const repeated = index >= reviews.length;
                        const author = index % 2 ? 'Muhammad Usman' : 'Mehmood Khan';
                        return (
                            <article
                                key={index}
                                aria-hidden={repeated}
                                className={`mx-4 flex w-[min(82vw,400px)] flex-col gap-4 rounded-2xl bg-gray-50 p-6 text-sm text-card-foreground dark:bg-card ${repeated ? 'motion-reduce:hidden' : ''}`}
                            >
                                <blockquote className="grow text-gray-600 dark:text-muted-foreground">
                                    <h3
                                        className={`mb-4 text-center text-xl font-semibold text-gray-800 dark:text-foreground ${pangaiaMedium.className}`}
                                    >
                                        “{title}”
                                    </h3>
                                    {body}
                                </blockquote>
                                <div className="flex items-center gap-4 border-t border-gray-200 dark:border-border pt-6 font-semibold text-gray-800 dark:text-foreground">
                                    <Image
                                        src={index % 2 ? second : first}
                                        alt=""
                                        width={64}
                                        height={64}
                                        loading="lazy"
                                        decoding="async"
                                        className="size-16 rounded-full object-cover"
                                    />
                                    {author}
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
