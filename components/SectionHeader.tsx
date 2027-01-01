import pangaiaBold from '@/app/fonts/pangaiaBold';

export default function SectionHeader({
    sub,
    children,
}: {
    sub: string;
    children: React.ReactNode;
}) {
    return (
        <div className="text-center">
            <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-primary uppercase">
                - {sub} -
            </p>
            <h2
                className={`text-balance text-4xl leading-[1.1] font-bold tracking-[-0.02em] text-gray-900 md:text-5xl dark:text-foreground ${pangaiaBold.className}`}
            >
                {children}
            </h2>
        </div>
    );
}
