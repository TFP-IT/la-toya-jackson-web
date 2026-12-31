const VARIANT_CLASSES = {
    default: 'ltj-glass-panel',
    elevated: 'ltj-glass-elevated',
    prestige: 'ltj-glass-prestige',
    dark: 'ltj-glass-dark',
    emerald: 'ltj-glass-emerald',
    well: 'ltj-glass-well',
};

/** A plain bordered card. `tilt`, `tiltStrength` and `interactive` are accepted and ignored. */
export default function GlassCard({
    children,
    variant = 'default',
    tilt: _tilt,
    tiltStrength: _tiltStrength,
    interactive: _interactive,
    className = '',
    as: Component = 'div',
    ...props
}) {
    return (
        <Component className={`ltj-card-surface ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.default} ${className}`} {...props}>
            {children}
        </Component>
    );
}
