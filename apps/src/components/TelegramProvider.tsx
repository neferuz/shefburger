'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';

export default function TelegramProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const tg = (window as any).Telegram?.WebApp;
    if (tg) {
      // 1. Expand and Set Header Color
      tg.ready();
      tg.expand();
      tg.setHeaderColor('#D85527');
      
      // 2. Enable Closing Confirmation
      tg.enableClosingConfirmation();
    }
  }, []);

  useEffect(() => {
    const tg = (window as any).Telegram?.WebApp;
    if (!tg) return;

    // 3. Back Button logic
    // Hide back button on the main pages (home, search, cart, profile)
    const mainPages = ['/', '/search', '/cart', '/profile'];
    const isMainPage = mainPages.includes(pathname);

    if (isMainPage) {
      tg.BackButton.hide();
    } else {
      tg.BackButton.show();
      tg.BackButton.onClick(() => {
        router.back();
      });
    }

    // Cleanup click handler to avoid multiple registrations
    return () => {
        tg.BackButton.offClick();
    };
  }, [pathname, router]);

  return <>{children}</>;
}
