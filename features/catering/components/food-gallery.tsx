import Image from 'next/image';
import SectionHeader from '@/components/SectionHeader';
import { Carousel, CarouselViewport, CarouselDots } from '@/components/carousel';
import Gallery from './gallery';
import 'photoswipe/dist/photoswipe.css';
import image1 from '@/assets/images/catering_food/1.jpg';
import image2 from '@/assets/images/catering_food/2.jpg';
import image3 from '@/assets/images/catering_food/3.jpg';
import image4 from '@/assets/images/catering_food/4.jpg';
import image5 from '@/assets/images/catering_food/5.jpg';
import image6 from '@/assets/images/catering_food/6.jpg';
import image7 from '@/assets/images/catering_food/7.jpg';
import image8 from '@/assets/images/catering_food/8.jpg';
import image9 from '@/assets/images/catering_food/9.jpg';
import image10 from '@/assets/images/catering_food/10.jpg';
import image11 from '@/assets/images/catering_food/11.jpg';
import image12 from '@/assets/images/catering_food/12.jpg';
import image13 from '@/assets/images/catering_food/13.jpg';
import image14 from '@/assets/images/catering_food/14.jpg';
import image15 from '@/assets/images/catering_food/15.jpg';
import image16 from '@/assets/images/catering_food/16.jpg';
import image17 from '@/assets/images/catering_food/17.jpg';
import image18 from '@/assets/images/catering_food/18.jpg';
import image19 from '@/assets/images/catering_food/19.jpg';
import image20 from '@/assets/images/catering_food/20.jpg';
import image21 from '@/assets/images/catering_food/21.jpg';
import image22 from '@/assets/images/catering_food/22.jpg';
import image23 from '@/assets/images/catering_food/23.jpg';
import image24 from '@/assets/images/catering_food/24.jpg';
import image25 from '@/assets/images/catering_food/25.jpg';
import image26 from '@/assets/images/catering_food/26.jpg';
import image27 from '@/assets/images/catering_food/27.jpg';
import image28 from '@/assets/images/catering_food/28.jpg';
import image29 from '@/assets/images/catering_food/29.jpg';
import image30 from '@/assets/images/catering_food/30.jpg';
import image31 from '@/assets/images/catering_food/31.jpg';
import image32 from '@/assets/images/catering_food/32.jpg';
import image33 from '@/assets/images/catering_food/33.jpg';
import image34 from '@/assets/images/catering_food/34.jpg';
import image35 from '@/assets/images/catering_food/35.jpg';

const images = [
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
    image20,
    image21,
    image22,
    image23,
    image24,
    image25,
    image26,
    image27,
    image28,
    image29,
    image30,
    image31,
    image32,
    image33,
    image34,
    image35,
];

const pages = [images.slice(0, 18), images.slice(18)];
export default function FoodGallery() {
    return (
        <section className="feather-shadow-sm md:feather-shadow-md lg:feather-shadow-lg w-full px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 flex flex-col items-center gap-8">
            <SectionHeader sub="POPULAR DISHES">Catering</SectionHeader>
            <Gallery>
                <Carousel options={{ loop: false }} delay={4000}>
                    <CarouselViewport>
                        {pages.map((page, index) => (
                            <div key={index} className="flex-[0_0_100%] min-w-0">
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6 md:gap-7">
                                    {page.map((image, i) => (
                                        <a
                                            key={image.src}
                                            href={image.src}
                                            data-pswp-width={image.width}
                                            data-pswp-height={image.height}
                                            className="bg-white rounded-lg overflow-hidden shadow-xs group"
                                        >
                                            <Image
                                                className="w-full h-full object-cover brightness-90 transition-all duration-500 group-hover:scale-110 group-hover:opacity-90 group-hover:rotate-3"
                                                src={image}
                                                sizes="(min-width: 1280px) 16vw, (min-width: 768px) 25vw, 50vw"
                                                alt={`Catering dish ${index * 18 + i + 1}`}
                                                placeholder="blur"
                                            />
                                        </a>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </CarouselViewport>
                    <CarouselDots count={pages.length} />
                </Carousel>
            </Gallery>
        </section>
    );
}
