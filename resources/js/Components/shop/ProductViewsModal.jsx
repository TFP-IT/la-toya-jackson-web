import GlassModal from '@/Components/ui/GlassModal';
import ProductViews from '@/Components/shop/ProductViews';

export default function ProductViewsModal({ open, onClose, item }) {
    if (!open || !item) {
        return null;
    }

    return (
        <GlassModal open={open} onClose={onClose} title={item.title} subtitle={item.subtitle} maxWidth="max-w-2xl">
            <div className="mt-5">
                <ProductViews product={item.product} heightClass="h-[52svh]" />
            </div>
            {item.specs?.length > 0 && (
                <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3">
                    {item.specs.map(([label, value]) => (
                        <div key={label}>
                            <dt className="text-sm ltj-muted">{label}</dt>
                            <dd className="text-base font-medium">{value}</dd>
                        </div>
                    ))}
                </dl>
            )}
        </GlassModal>
    );
}
