import { useEffect, useState } from "react";

/**
 * Hook that prevents hydration mismatch by waiting for the client to mount
 */
export function useIsMounted() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return isMounted;
}
