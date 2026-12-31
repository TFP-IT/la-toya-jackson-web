/** "Shoe Size 42 · Color Black" for a cart or order line. */
export function variantSummary(snapshot) {
    return (snapshot?.options || []).map((option) => `${option.name} ${option.value}`).join(' · ');
}
