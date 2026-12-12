import { useEffect, useState } from 'react';

// Returns `value`, but only after it has stopped changing for `delay` ms.
// Used so the search API is called when typing pauses, not on every keystroke.
function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    // Cleanup runs before the next effect: it cancels the previous timer,
    // so only the last keystroke's timer ever finishes.
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}

export default useDebounce;
