import Image from '@/components/PreviewImage';
import first from '@/assets/images/testimonials/testimonial1.jpg';
import second from '@/assets/images/testimonials/testimonial2.jpg';
import pangaiaMedium from '@/app/fonts/pangaiaMedium';
import SectionHeader from '@/components/SectionHeader';
import { Card } from '@/components/ui/card';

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
        <section id="testimonials" className="pb-16">
            <SectionHeader sub="Testimonials">What Our Customers Say</SectionHeader>
            <div className="category-pictures mt-12 overflow-hidden motion-reduce:overflow-x-auto">
                <div data-marquee="" className="flex w-max motion-safe:animate-[marquee_48s_linear_infinite] hover:[animation-play-state:paused] active:[animation-play-state:paused]">
                    {[...reviews, ...reviews].map(([title, body], index) => {
                        const repeated = index >= reviews.length;
                        const author = index % 2 ? 'Muhammad Usman' : 'Mehmood Khan';
                        return (
                            <Card
                                key={index}
                                aria-hidden={repeated}
                                className={`mx-4 w-[min(82vw,400px)] rounded-lg bg-gray-50 dark:bg-card p-6 ring-0 ${repeated ? 'motion-reduce:hidden' : ''}`}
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
                                        asset={
                                            index % 2
                                                ? 'testimonials/testimonial2.jpg'
                                                : 'testimonials/testimonial1.jpg'
                                        }
                                        alt=""
                                        width={64}
                                        height={64}
                                        className="size-16 rounded-full object-cover"
                                    />
                                    {author}
                                </div>
                            </Card>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
