export default function AmbientBackdrop() {
    return (
        <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
            {/* Soft daylight studio top wash for frosted glass refraction */}
            <div
                className="absolute -top-48 left-1/2 -translate-x-1/2 w-[1100px] h-[540px] rounded-full blur-3xl opacity-75"
                style={{
                    background:
                        'radial-gradient(ellipse at center, rgba(225, 216, 200, 0.55) 0%, rgba(237, 234, 226, 0.25) 55%, transparent 78%)',
                }}
            />

            {/* Soft cool limestone reflection on lower right */}
            <div
                className="absolute -bottom-32 -right-32 w-[680px] h-[520px] rounded-full blur-3xl opacity-65"
                style={{
                    background:
                        'radial-gradient(circle, rgba(223, 228, 234, 0.45) 0%, rgba(237, 234, 226, 0.15) 58%, transparent 78%)',
                }}
            />
        </div>
    );
}
