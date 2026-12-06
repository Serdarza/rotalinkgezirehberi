"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import {
  APP_GATE_EXCLUDED_PREFIXES,
  STAY_ON_WEB_PARAM,
  androidIntentUrl,
  appSchemeUrl,
  appStoreGoUrl,
} from "@/lib/appLink";

const DISMISS_KEY = "rotalink_app_banner_dismissed_until";
const DISMISS_DAYS = 7;
const BOT_RE =
  /bot|crawl|spider|slurp|lighthouse|headless|google-inspectiontool|googleother|mediapartners|adsbot|apis-google|feedfetcher|facebookexternalhit|facebot|whatsapp|telegrambot|twitterbot|linkedinbot|slackbot|discordbot|pinterest|embedly|preview/i;
/** iOS'ta Safari dışındaki tarayıcılar (Safari yerel Smart App Banner'ı zaten gösterir). */
const IOS_NON_SAFARI_RE = /CriOS|FxiOS|EdgiOS|OPiOS|GSA\/|FBAN|FBAV|Instagram|Line\/|Twitter|TikTok|Snapchat/i;

type Platform = "android" | "ios" | null;

function detectPlatform(): Platform {
  const ua = navigator.userAgent || "";
  if (BOT_RE.test(ua)) return null;
  if (/android/i.test(ua)) return "android";
  const ios =
    /iphone|ipad|ipod/i.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (ios && IOS_NON_SAFARI_RE.test(ua)) return "ios";
  return null;
}

function isDismissed() {
  try {
    const until = Number(localStorage.getItem(DISMISS_KEY) || 0);
    return until > Date.now();
  } catch {
    return false;
  }
}

/**
 * Telefonda üstte kapatılabilir "Uygulamada aç" bandı.
 * Zorla yönlendirme yapmaz: içerik her zaman görünür kalır, kullanıcı isterse uygulamaya geçer.
 */
function bannerPlatform(pathname: string): Platform {
  if (APP_GATE_EXCLUDED_PREFIXES.some((p) => pathname.startsWith(p))) return null;
  if (new RegExp(`[?&]${STAY_ON_WEB_PARAM}=1(&|$)`).test(location.search)) return null;
  if (isDismissed()) return null;
  return detectPlatform();
}

const noopSubscribe = () => () => {};

export function MobileAppBanner() {
  const pathname = usePathname() || "/";
  const [hidden, setHidden] = useState(false);
  const platform = useSyncExternalStore(
    noopSubscribe,
    () => bannerPlatform(pathname),
    () => null
  );

  if (!platform || hidden) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now() + DISMISS_DAYS * 86_400_000));
    } catch {
      // ignore
    }
    setHidden(true);
  };

  const openApp = () => {
    const path = location.pathname + location.search;
    if (platform === "android") {
      location.href = androidIntentUrl(path, location.pathname);
      return;
    }
    const store = appStoreGoUrl(path, location.pathname);
    const timer = window.setTimeout(() => {
      if (document.visibilityState === "visible") location.href = store;
    }, 1500);
    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.visibilityState === "hidden") window.clearTimeout(timer);
      },
      { once: true }
    );
    location.href = appSchemeUrl(path);
  };

  return (
    <div
      role="region"
      aria-label="Rotalink uygulaması"
      className="fixed inset-x-0 top-0 z-[90] flex items-center gap-3 border-b border-slate-200 bg-white/95 px-3 py-2 shadow-md backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/95 md:hidden"
    >
      <button
        type="button"
        onClick={dismiss}
        aria-label="Kapat"
        className="rounded-full p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
      >
        <X className="h-4 w-4" aria-hidden />
      </button>
      <Image src="/logo.png" alt="" width={36} height={36} className="h-9 w-9 rounded-xl object-cover" />
      <div className="min-w-0 flex-1 leading-tight">
        <p className="truncate text-sm font-bold text-slate-900 dark:text-white">Rotalink</p>
        <p className="truncate text-xs text-slate-500 dark:text-slate-400">Ücretsiz mobil uygulama</p>
      </div>
      <button
        type="button"
        onClick={openApp}
        className="shrink-0 rounded-full bg-[#0F62FE] px-4 py-1.5 text-sm font-semibold text-white shadow hover:bg-[#0B4FD1]"
      >
        Uygulamada aç
      </button>
    </div>
  );
}
