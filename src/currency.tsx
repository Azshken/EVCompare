import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Currency = "EUR" | "CZK";

const FALLBACK_RATE = 24.39;

type CurrencyValue = {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  rate: number;
  formatPrice: (eurValue: number | null | undefined, decimals?: number) => string;
  toDisplay: (eurValue: number) => number;
  fromDisplay: (displayValue: number) => number;
  symbol: string;
  code: string;
};

const CurrencyContext = createContext<CurrencyValue | null>(null);

function readCurrency(): Currency {
  if (typeof window === "undefined") return "EUR";
  const saved = window.localStorage.getItem("evcompare-currency");
  return saved === "CZK" ? "CZK" : "EUR";
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>(readCurrency);
  const [rate, setRate] = useState(FALLBACK_RATE);

  useEffect(() => {
    window.localStorage.setItem("evcompare-currency", currency);
  }, [currency]);

  useEffect(() => {
    let cancelled = false;
    async function loadRate() {
      try {
        const res = await fetch("https://api.frankfurter.dev/v2/rate/eur/czk");
        if (!res.ok) return;
        const data = await res.json();
        const r = Number(data?.rate);
        if (Number.isFinite(r) && r > 0 && !cancelled) setRate(r);
      } catch {
        // keep fallback
      }
    }
    void loadRate();
    return () => {
      cancelled = true;
    };
  }, []);

  const isCzk = currency === "CZK";

  const value: CurrencyValue = {
    currency,
    setCurrency: setCurrencyState,
    rate,
    formatPrice: (eurValue, decimals = 0) => {
      if (eurValue == null || !Number.isFinite(eurValue)) return "–";
      const display = isCzk ? eurValue * rate : eurValue;
      const locale = isCzk ? "cs-CZ" : "en-EU";
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency: isCzk ? "CZK" : "EUR",
        maximumFractionDigits: decimals,
        minimumFractionDigits: decimals,
      }).format(display);
    },
    toDisplay: (eur) => (isCzk ? eur * rate : eur),
    fromDisplay: (disp) => (isCzk ? disp / rate : disp),
    symbol: isCzk ? "Kč" : "€",
    code: isCzk ? "CZK" : "EUR",
  };

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside CurrencyProvider");
  return ctx;
}
