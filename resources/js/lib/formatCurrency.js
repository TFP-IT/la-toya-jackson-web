/**
 * Format a numeric USD base price using the active Inertia currency object.
 */
export function formatCurrency(amount, currency, options = {}) {
    const rate = Number(currency?.rate || 1);
    const symbol = currency?.symbol || '$';
    const value = Number(amount || 0) * rate;
    const minDigits = options.decimals ?? 2;
    const maxDigits = options.decimals ?? 2;

    return `${symbol}${value.toLocaleString(undefined, {
        minimumFractionDigits: minDigits,
        maximumFractionDigits: maxDigits,
    })}`;
}
