import { menuDishes } from '../menus';
import SectionHeader from '@/components/SectionHeader';
import MenuPicker from './menu-picker';
import pangaiaMedium from '@/app/fonts/pangaiaMedium';

function description(text: string) {
    if (text.length <= 75) return text;
    const space = text.lastIndexOf(' ', 75);
    return text.slice(0, space > 0 ? space : 75) + '…';
}

export default function CateringMenu() {
    return (
        <section className="w-full bg-white">
            <div className="container max-w-6xl mx-auto px-4 py-6">
                <div className="mb-8">
                    <SectionHeader sub="CHOOSE DELICIOUS">Catering Menu</SectionHeader>
                </div>
                <MenuPicker>
                    {Object.entries(menuDishes).map(([id, menu]) => (
                        <div key={id}>
                            {Object.entries(menu).map(([category, dishes]) => (
                                <div key={category} className="mb-8">
                                    <h3
                                        className={`text-3xl font-bold text-gray-900 mb-8 capitalize text-center ${pangaiaMedium.className}`}
                                    >
                                        {category}
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                        {dishes.map((dish) => (
                                            <article
                                                key={dish.engName}
                                                className="bg-slate-50 p-4 rounded-lg shadow-xs"
                                            >
                                                <div className="flex items-center gap-2 mb-2">
                                                    <h4 className="text-lg font-semibold text-gray-900">
                                                        {dish.engName}
                                                    </h4>
                                                    <div className="grow border-t border-dashed border-gray-400 mx-2" />
                                                </div>
                                                <p className="text-sm text-gray-600">
                                                    {description(dish.description)}
                                                </p>
                                            </article>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ))}
                </MenuPicker>
            </div>
        </section>
    );
}
