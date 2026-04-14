'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';

export default function TelegramProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const tg = (window as any).Telegram?.WebApp;
    if (tg) {
      tg.ready();
      tg.expand();
      tg.setHeaderColor('#D85527'); 
      tg.enableClosingConfirmation();
    }
  }, []);

  useEffect(() => {
    const tg = (window as any).Telegram?.WebApp;
    if (!tg) return;

    // Back button logic for courier app - usually only on main page or history/tabs
    const mainPages = ['/'];
    const isMainPage = mainPages.includes(pathname);

    if (isMainPage) {
      tg.BackButton.hide();
    } else {
      tg.BackButton.show();
      tg.BackButton.onClick(() => {
        router.back();
      });
    }

    return () => {
        tg.BackButton.offClick();
    };
  }, [pathname, router]);

  return <>{children}</>;
}
