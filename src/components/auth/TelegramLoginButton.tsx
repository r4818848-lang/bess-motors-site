"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/lib/i18n/context";
import { useAuth } from "@/lib/auth/session-context";
import { establishClientSessionFromToken } from "@/lib/auth";
import { pullClientPortalFromCloud } from "@/lib/client-portal";

declare global {
  interface Window {
    onTelegramAuth?: (user: Record<string, unknown>) => void;
  }
}

const BOT_USERNAME =
  process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME ?? "BessMotors_bot";

export function TelegramLoginButton() {
  const { t,locale } = useI18n();
  const router = useRouter();
  const { refreshAuth } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");

  const labels = t.telegramLogin;

  const finishLogin = async (payload: Record<string, unknown>) => {
    setError("");
    try {
      const res = await fetch("/api/auth/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        token?: string;
      };

      if (data.error === "link_required") {
        setError({pl:"Aby połączyć konto Telegram z kontem klienta, skontaktuj się z warsztatem.",ru:"Для привязки Telegram к аккаунту клиента обратитесь в автосервис.",uk:"Для прив’язки Telegram до облікового запису клієнта зверніться до автосервісу.",en:"Contact the workshop to link Telegram to your client account."}[locale]);
        return;
      }

      if (!res.ok || !data.token) {
        setError(labels.fail);
        return;
      }

      const user = await establishClientSessionFromToken(data.token);
      if (!user) {
        setError(labels.fail);
        return;
      }

      await pullClientPortalFromCloud().catch(() => null);
      refreshAuth();
      router.refresh();
    } catch {
      setError(labels.fail);
    }
  };

  useEffect(() => {
    window.onTelegramAuth = (user) => {
      void finishLogin(user as Record<string, unknown>);
    };

    const el = containerRef.current;
    if (!el || el.dataset.loaded === "1") return;

    const script = document.createElement("script");
    script.src = "https://telegram.org/js/telegram-widget.js?22";
    script.async = true;
    script.setAttribute("data-telegram-login", BOT_USERNAME);
    script.setAttribute("data-size", "large");
    script.setAttribute("data-radius", "8");
    script.setAttribute("data-onauth", "onTelegramAuth(user)");
    script.setAttribute("data-request-access", "write");
    el.appendChild(script);
    el.dataset.loaded = "1";

    return () => {
      delete window.onTelegramAuth;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  return (
    <div className="space-y-3 pt-2 border-t border-white/10">
      <p className="text-xs text-bm-muted text-center uppercase tracking-wider">
        {labels.divider}
      </p>
      <div ref={containerRef} className="flex justify-center min-h-[44px]" />
      {error && <p className="text-xs text-red-400 text-center">{error}</p>}
    </div>
  );
}
