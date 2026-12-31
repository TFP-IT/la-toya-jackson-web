import { router } from '@inertiajs/react';
import { useState } from 'react';

/** Adds one piece to the bag in place and remembers which button to mark as done. */
export function useQuickAdd() {
    const [addedId, setAddedId] = useState(null);
    const [pendingId, setPendingId] = useState(null);

    const add = (productId) => {
        setPendingId(productId);
        router.post(
            '/cart',
            { product_id: productId, quantity: 1 },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setAddedId(productId);
                    setTimeout(() => setAddedId((current) => (current === productId ? null : current)), 1600);
                },
                onFinish: () => setPendingId(null),
            }
        );
    };

    return { add, addedId, pendingId };
}
