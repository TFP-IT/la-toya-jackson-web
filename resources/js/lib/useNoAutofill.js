import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

/**
 * Input props that keep browsers from dropping a saved login into a field on page load.
 * Firefox ignores autocomplete="off" but never fills a read-only field, so the field
 * stays read-only until the visitor first clicks, taps, types or focuses it.
 *
 * @returns {{autoComplete: string, readOnly: boolean, onFocus: () => void}}
 */
export function useNoAutofill() {
    const [locked, setLocked] = useState(true);

    useEffect(() => {
        // Read-only fields skip the "required" check, so unlock before the same click can submit.
        const unlock = () => flushSync(() => setLocked(false));
        document.addEventListener('pointerdown', unlock, { once: true, capture: true });
        document.addEventListener('keydown', unlock, { once: true, capture: true });
        return () => {
            document.removeEventListener('pointerdown', unlock, { capture: true });
            document.removeEventListener('keydown', unlock, { capture: true });
        };
    }, []);

    return { autoComplete: 'off', readOnly: locked, onFocus: () => setLocked(false) };
}
