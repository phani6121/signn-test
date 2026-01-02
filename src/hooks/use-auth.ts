"use client";

import { useState, useEffect } from 'react';
import { createLogger } from '@/lib/logger';

const logger = createLogger("AUTH_HOOK");

export function useAuth() {
  logger.start("useAuth Hook Initialized");
  
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for linkedin_id cookie
    const checkAuth = () => {
      logger.step("Checking Authentication", {});
      const cookies = document.cookie.split('; ');
      const linkedinId = cookies.find(row => row.startsWith('linkedin_id='));
      const isAuth = !!linkedinId;
      
      setIsAuthenticated(isAuth);
      setIsLoading(false);
      
      if (isAuth) {
        logger.success("User Authenticated", { hasLinkedInId: true });
      } else {
        logger.info("User Not Authenticated", {});
      }
    };

    logger.step("Initial Auth Check", {});
    checkAuth();

    // Listen for cookie changes (polling every second)
    logger.step("Setting Up Auth Polling", { interval: "1000ms" });
    const interval = setInterval(checkAuth, 1000);

    return () => {
      logger.step("Cleaning Up Auth Polling", {});
      clearInterval(interval);
    };
  }, []);

  return { isAuthenticated, isLoading };
}

