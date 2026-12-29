'use client';
import { useState, type ReactNode } from 'react';

export default function MenuPicker({ children }: { children: ReactNode[] }) {
    const [active, setActive] = useState(0);
    return (
        <>
            <div
                role="group"
                aria-label="Catering menu"
                className="flex flex-wrap justify-center gap-2 md:gap-4 mb-8"
            >
                {children.map((_, index) => (
                    <button
                        type="button"
                        key={index}
                        aria-pressed={active === index}
                        onClick={() => setActive(index)}
                        className="px-4 py-2 rounded-full text-sm md:text-base font-semibold transition-colors duration-300 active:scale-95 bg-gray-100 text-gray-800 hover:bg-gray-200 aria-pressed:bg-slate-800 aria-pressed:text-white"
                    >
                        Menu {index + 1}
                    </button>
                ))}
            </div>
            <div
                key={active}
                className="motion-safe:animate-in fade-in slide-in-from-bottom-4 duration-300"
            >
                {children[active]}
            </div>
        </>
    );
}
