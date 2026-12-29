import SectionHeader from '@/components/SectionHeader';
import { Carousel, CarouselViewport } from '@/components/carousel';
import Image from 'next/image';
import image1 from '@/assets/images/event_buffet/1.jpg';
import image2 from '@/assets/images/event_buffet/2.jpg';
import image3 from '@/assets/images/event_buffet/3.jpg';
import image4 from '@/assets/images/event_buffet/4.jpg';
import image5 from '@/assets/images/event_buffet/5.jpg';
import image6 from '@/assets/images/event_buffet/6.jpg';
import image7 from '@/assets/images/event_buffet/7.jpg';
import image8 from '@/assets/images/event_buffet/8.jpg';
import image9 from '@/assets/images/event_buffet/9.jpg';
import image10 from '@/assets/images/event_buffet/10.jpg';
import image11 from '@/assets/images/event_buffet/11.jpg';
import image12 from '@/assets/images/event_buffet/12.jpg';
import image13 from '@/assets/images/event_buffet/13.jpg';
import image14 from '@/assets/images/event_buffet/14.jpg';
import image15 from '@/assets/images/event_buffet/15.jpg';
import image16 from '@/assets/images/event_buffet/16.jpg';
import image17 from '@/assets/images/event_buffet/17.jpg';
import image18 from '@/assets/images/event_buffet/18.jpg';
import image19 from '@/assets/images/event_buffet/19.jpg';

const buffetImages = [
    image1,
    image2,
    image3,
    image4,
    image5,
    image6,
    image7,
    image8,
    image9,
    image10,
    image11,
    image12,
    image13,
    image14,
    image15,
    image16,
    image17,
    image18,
    image19,
];

export default function PopularCatering() {
    return (
        <section className="mx-auto py-12">
            <div className="mb-8">
                <SectionHeader sub="EVENTS - BUFFET">Catering</SectionHeader>
            </div>
            <div className="feather-shadow-sm md:feather-shadow-md lg:feather-shadow-lg">
                <Carousel options={{ loop: true, align: 'center' }}>
                    <CarouselViewport>
                        {buffetImages.map((image) => (
                            <div
                                key={image.src}
                                className="flex-[0_0_100%] min-w-0 sm:flex-[0_0_50%] md:flex-[0_0_33.33%] lg:flex-[0_0_25%] pl-4"
                            >
                                <div className="overflow-hidden group">
                                    <div className="relative h-52 sm:h-72 mb-4 overflow-hidden">
                                        <Image
                                            src={image}
                                            alt="Catering buffet"
                                            fill
                                            className="object-cover rounded-md transition-all duration-300 group-hover:scale-110 group-hover:brightness-50"
                                            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, (min-width: 640px) 50vw, 100vw"
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </CarouselViewport>
                </Carousel>
            </div>
        </section>
    );
}
