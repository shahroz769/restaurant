'use client';
import { useState } from 'react';
import { CartProvider, useCart } from '@/features/order/cart';
import type { Store } from '@/features/order/options';
import Checkout from '@/features/order/checkout';
import AddDish, { DishProvider } from '@/features/order/add-dish';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

function Picker() {
    const { store, lines } = useCart();
    const [search, setSearch] = useState('');
    return (
        <>
            <Card>
                <CardHeader>
                    <CardTitle>Add items for home delivery</CardTitle>
                    <Input
                        placeholder="Search dishes"
                        aria-label="Search dishes"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </CardHeader>
                <CardContent className="max-h-72 overflow-y-auto">
                    {store.items
                        .filter(
                            (d) =>
                                d.price !== null &&
                                d.engName.toLowerCase().includes(search.toLowerCase()),
                        )
                        .map((d) => (
                            <div
                                key={d.productId}
                                className="flex items-center justify-between gap-3 py-1"
                            >
                                {d.engName}
                                <AddDish dish={d} />
                            </div>
                        ))}
                </CardContent>
            </Card>
            {!!lines.length && (
                <p role="status" className="mt-3">
                    {lines.length} selections in this order
                </p>
            )}
            <Checkout />
        </>
    );
}
export function CreateOrder({ store }: { store: Store }) {
    return (
        <CartProvider manual store={store}>
            <DishProvider>
                <Picker />
            </DishProvider>
        </CartProvider>
    );
}
