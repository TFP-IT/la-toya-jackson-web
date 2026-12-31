import { Check, Plus } from 'lucide-react';

/** The "Add" pill used on every product tile. */
export default function AddButton({ product, quickAdd, compact = true, className = '' }) {
    const isAdded = quickAdd.addedId === product.id;

    return (
        <button
            type="button"
            onClick={() => quickAdd.add(product.id)}
            disabled={quickAdd.pendingId === product.id || product.stock_qty === 0}
            aria-label={`Add ${product.name} to bag`}
            className={`ltj-btn-primary inline-flex items-center justify-center gap-1.5 pl-3.5 pr-4.5 h-11 text-base font-medium cursor-pointer disabled:opacity-60 ${compact && product.stock_qty !== 0 ? 'max-sm:w-11 max-sm:px-0' : ''} ${className}`}
        >
            {isAdded ? <Check className="w-4 h-4" aria-hidden="true" /> : <Plus className="w-4 h-4" aria-hidden="true" />}
            <span className={compact && product.stock_qty !== 0 ? 'max-sm:hidden' : ''}>
                {product.stock_qty === 0 ? 'Sold out' : isAdded ? 'Added' : 'Add'}
            </span>
        </button>
    );
}
