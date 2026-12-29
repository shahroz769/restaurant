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
            <p className="text-red-600 dark:text-primary font-semibold mb-2">- {sub} -</p>
            <h2
                className={`text-4xl md:text-5xl font-bold text-gray-900 dark:text-foreground ${pangaiaBold.className}`}
            >
                {children}
            </h2>
        </div>
    );
}
