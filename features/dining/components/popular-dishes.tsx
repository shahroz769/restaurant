import SectionHeader from '@/components/SectionHeader';
import { Carousel, CarouselViewport } from '@/components/carousel';
import Image from 'next/image';
import AddDish from '@/features/order/add-dish';
const dishes = [
    {
        id: '29',
        name: 'Mixed Grill',
        image: 'https://res.cloudinary.com/doigzeztt/image/upload/v1736789034/Caltec_Customers/29.jpg',
        ingredients: ['Malai Boti', 'Sheesh Tawouk', 'Kabab'],
        price: '4.0 AED',
    },
    {
        id: '35',
        name: 'Chicken Shashlik with Rice',
        image: 'https://res.cloudinary.com/doigzeztt/image/upload/v1736789042/Caltec_Customers/35.jpg',
        ingredients: ['Chicken Shashlik', 'Rice'],
        price: '2.0 AED',
    },
    {
        id: '46',
        name: 'Lamb Chops',
        image: 'https://res.cloudinary.com/doigzeztt/image/upload/v1736789055/Caltec_Customers/46.jpg',
        ingredients: ['Lamb Meat', 'Spices', 'Sauce'],
        price: '6.5 AED',
    },
    {
        id: '57',
        name: 'Garlic Prawn with Rice',
        image: 'https://res.cloudinary.com/doigzeztt/image/upload/v1736789066/Caltec_Customers/57.jpg',
        ingredients: ['Garlic', 'Prawn', 'Rice'],
        price: '3.2 AED',
    },
    {
        id: '67',
        name: 'Mixed Chowmein',
        image: 'https://res.cloudinary.com/doigzeztt/image/upload/v1736789076/Caltec_Customers/67.jpg',
        ingredients: ['Chicken', 'Vegetables'],
        price: '1.8 AED',
    },
    {
        id: '74',
        name: 'Mutton Kadahi',
        image: 'https://res.cloudinary.com/doigzeztt/image/upload/v1736789083/Caltec_Customers/74.jpg',
        ingredients: ['Mutton', 'Tomatoes', 'Spices'],
        price: '2.5 AED',
    },
    {
        id: '84',
        name: 'Chicken Oriental Masala',
        image: 'https://res.cloudinary.com/doigzeztt/image/upload/v1736789093/Caltec_Customers/84.jpg',
        ingredients: ['Chicken', 'Spices'],
        price: '2.2 AED',
    },
    {
        id: '95',
        name: 'Mutton Dum Pukht Biryani',
        image: 'https://res.cloudinary.com/doigzeztt/image/upload/v1736789105/Caltec_Customers/95.jpg',
        ingredients: ['Mutton', 'Rice'],
        price: '6.0 AED',
    },
    {
        id: '101',
        name: 'Chicken Mandi',
        image: 'https://res.cloudinary.com/doigzeztt/image/upload/v1736788977/Caltec_Customers/101.jpg',
        ingredients: ['Chicken', 'Rice'],
        price: '5.8 AED',
    },
    {
        id: '116',
        name: 'Lamb Burger',
        image: 'https://res.cloudinary.com/doigzeztt/image/upload/v1736788996/Caltec_Customers/116.jpg',
        ingredients: ['Lamb', 'Bun', 'Fries', 'Sauce', 'Cheese', 'Vegetables'],
        price: '1.5 AED',
    },
    {
        id: '121',
        name: 'Sheesh Tawouk Sandwich',
        image: 'https://res.cloudinary.com/doigzeztt/image/upload/v1736789002/Caltec_Customers/121.jpg',
        ingredients: ['Chicken', 'Bread', 'Vegetables'],
        price: '0.8 AED',
    },
    {
        id: '133',
        name: 'Um Ali',
        image: 'https://res.cloudinary.com/doigzeztt/image/upload/v1736789016/Caltec_Customers/133.jpg',
        ingredients: ['Puff', 'Milk', 'Nuts'],
        price: '0.8 AED',
    },
];

export default function PopularDishes() {
    return (
        <section className="mx-auto py-12">
            <div className="mb-8">
                <SectionHeader sub="HOUSE FAVORITES">Popular Dishes</SectionHeader>
            </div>
            <div className="feather-shadow-sm md:feather-shadow-md lg:feather-shadow-lg">
                <Carousel options={{ loop: true, align: 'center' }}>
                    <CarouselViewport>
                        {dishes.map((dish) => (
                            <div
                                key={dish.name}
                                className="flex-[0_0_100%] min-w-0 sm:flex-[0_0_50%] md:flex-[0_0_33.33%] lg:flex-[0_0_25%] pl-4"
                            >
                                <div className="overflow-hidden group">
                                    <div className="relative h-52 sm:h-72 mb-4 overflow-hidden">
                                        <Image
                                            src={dish.image}
                                            alt={dish.name}
                                            fill
                                            className="object-cover rounded-md transition-all duration-300 group-hover:scale-110 group-hover:brightness-50"
                                            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, (min-width: 640px) 50vw, 100vw"
                                        />
                                        <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                            <div className="w-24 h-24 flex flex-col items-center justify-center bg-white rounded-full shadow-lg transform scale-0 transition-transform duration-300 group-hover:scale-100">
                                                <p className="text-gray-900 text-sm font-bold">
                                                    JUST
                                                </p>
                                                <p className="text-gray-900 text-lg font-bold">
                                                    {dish.price}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-center gap-2">
                                        <h3 className="text-[#383632] text-xl text-center font-semibold mb-2">
                                            {dish.name}
                                        </h3>
                                        <AddDish id={dish.id} />
                                    </div>
                                    <p className="text-[#8D8987] text-center text-base font-semibold mb-2">
                                        {dish.ingredients.join(' • ')}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </CarouselViewport>
                </Carousel>
            </div>
        </section>
    );
}
