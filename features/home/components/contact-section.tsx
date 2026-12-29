import Image from 'next/image';
import ReservationForm from './reservation-form';
import pangaiaBold from '@/app/fonts/pangaiaBold';
import pangaiaMedium from '@/app/fonts/pangaiaMedium';

export default function ContactSection() {
    return (
        <div
            id="contact-section"
            className="min-h-[600px] relative flex items-center justify-center overflow-hidden py-12 px-4"
        >
            <div className="absolute inset-0 z-0">
                <Image
                    src="/images/bg.avif"
                    alt="Restaurant background"
                    fill
                    style={{ objectFit: 'cover' }}
                    sizes="100vw"
                />
                <div className="absolute inset-0 bg-black/50"></div>
            </div>

            <div className="relative z-10 w-full max-w-4xl mx-auto">
                <div className="bg-white/20 backdrop-blur-lg rounded-3xl shadow-2xl overflow-hidden">
                    <div className="flex flex-col md:flex-row">
                        <div className="md:w-1/2 p-8 text-white">
                            <h2
                                className={`text-4xl md:text-5xl font-bold text-white mb-4 ${pangaiaBold.className}`}
                            >
                                Crispy Every Bite
                            </h2>
                            <h3 className="text-2xl md:text-3xl font-normal mb-6">
                                Need Booking?
                                <br />
                                Reserve your table
                            </h3>
                            <div className="mb-8">
                                <h4 className="text-xl font-semibold">Contact</h4>
                                <p className="text-2xl font-bold">
                                    Muhammad Iqbal
                                    <br />
                                    <a href="tel:+97333220068">+973 33220068</a>
                                </p>
                            </div>
                        </div>

                        <div className="md:w-1/2 p-6 bg-white rounded-t-3xl md:rounded-l-3xl md:rounded-tr-none">
                            <h3
                                className={`text-2xl font-bold mb-6 text-center text-gray-800 ${pangaiaMedium.className}`}
                            >
                                Make a Reservation
                            </h3>
                            <ReservationForm />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
