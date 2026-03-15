"use client";

import { useState, useEffect, useRef } from "react";
import { getUnreadCount } from "@/app/actions/ai";

export function useAiPolling() {
  const [unreadCount, setUnreadCount] = useState(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    async function fetchCount() {
      const result = await getUnreadCount();
      if (mountedRef.current && result.success && result.data) {
        setUnreadCount(result.data.count);
      }
    }

    fetchCount();

    const interval = setInterval(fetchCount, 5000);

    return () => {
      mountedRef.current = false;
      clearInterval(interval);
    };
  }, []);

  return { unreadCount };
}
