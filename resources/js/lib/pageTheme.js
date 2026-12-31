/**
 * Every part of the site plays in its own colour. `a` and `b` are the two tones
 * of the satin, `ink` is the text on it, `tint` is the page behind it.
 */
export const THEMES = {
    pink: { a: '#FF4F93', b: '#FF9AC2', ink: '#1A0912', tint: '#FFF1F6' },
    yellow: { a: '#FFBE1A', b: '#FFE372', ink: '#1A0912', tint: '#FFF9E3' },
    red: { a: '#B80A25', b: '#DC1F3B', ink: '#FFFFFF', tint: '#FFF0F1' },
    aqua: { a: '#25C2CB', b: '#8DEDE6', ink: '#1A0912', tint: '#EAFBFA' },
    orange: { a: '#FF7F2E', b: '#FFBA76', ink: '#1A0912', tint: '#FFF4EA' },
    blue: { a: '#1B43C9', b: '#3564E8', ink: '#FFFFFF', tint: '#EEF3FF' },
    green: { a: '#2CC07E', b: '#8FEDB9', ink: '#1A0912', tint: '#EBFBF2' },
};

const ROUTES = {
    '/shop': 'pink',
    '/products': 'pink',
    '/studio': 'aqua',
    '/creators': 'yellow',
    '/auctions': 'red',
    '/exchange': 'orange',
    '/community': 'blue',
    '/humanity-wall': 'green',
    '/passport': 'aqua',
    '/cart': 'yellow',
    '/checkout': 'yellow',
    '/profile': 'aqua',
    '/dashboard': 'pink',
    '/login': 'red',
    '/register': 'red',
};

export function themeFor(url) {
    const path = (url || '').split('?')[0];
    const route = Object.keys(ROUTES).find((key) => path === key || path.startsWith(`${key}/`));
    return THEMES[ROUTES[route] || 'pink'];
}
