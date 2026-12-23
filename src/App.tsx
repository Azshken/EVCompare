import { useEffect, useMemo, useRef, useState, type FormEvent, type TouchEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { LeadCaptureSection } from "./components/common/LeadCaptureSection";
import { LoanCalcPage } from "./components/loancalc/LoanCalcPage";
import { VoltCalcPage } from "./components/voltcalc/VoltCalcPage";
import { CarSelectPage } from "./components/carselect/CarSelectPage";
import { CarDetailsPage } from "./components/carselect/CarDetailsPage";
import { PrivacyPage } from "./components/common/PrivacyPage";
import { PartnersPage } from "./components/common/PartnersPage";
import { BlogPage } from "./components/common/BlogPage";
import { Seo } from "./components/common/Seo";
import { ComparisonLanding } from "./components/common/ComparisonLanding";
import { ArticlePage } from "./components/common/ArticlePage";
import { EmbedWidget } from "./components/common/EmbedWidget";
import { getLandingBySlug } from "./data/landingPages";
import { getArticleBySlug } from "./data/articles";
import { SITE_URL } from "./config/site";
import { calculateMonthlyPayment } from "./utils/finance";
import { useCurrency } from "./currency";
import { clamp } from "./utils/number";
import { calculateVoltCalc, type FuelType } from "./utils/voltcalc";
import { useI18n } from "./i18n";
import evModels from "./data/evModels.json";
import type { EvModel } from "./components/carselect/CarSelectPage";

type AppView = "voltcalc" | "loancalc" | "carselect";
type SwitchDirection = "forward" | "backward";
type LeadSource = "voltcalc" | "loancalc" | "carselect";
type ElectricityMode = "home" | "public";

type FuelConfig = {
  labelKey: "petrol" | "diesel" | "hybrid";
  consumption: number;
  price: number;
};

type FuelSettings = Record<FuelType, FuelConfig>;

interface VoltCalcState {
  distance: number;
  fuelType: FuelType;
  electricityMode: ElectricityMode;
  electricitySettings: Record<ElectricityMode, { price: number }>;
  fuelSettings: FuelSettings;
  evConsumption: number;
}

interface LoanCalcState {
  price: number;
  downPayment: number;
  months: number;
  apr: number;
}

interface LeadFormState {
  name: string;
  email: string;
  phone: string;
  message: string;
  consent: boolean;
}

interface VoltLeadSnapshot {
  distance: number;
  fuelType: FuelType;
  fuelConsumption: number;
  fuelPrice: number;
  evConsumption: number;
  electricityPrice: number;
  annualSavings: number;
  monthlySavings: number;
}

interface LoanLeadSnapshot {
  vehiclePrice: number;
  downPayment: number;
  months: number;
  apr: number;
  amountFinanced: number;
  monthlyPayment: number;
}

interface LeadSubmission {
  submittedAt: string;
  source: LeadSource;
  contact: LeadFormState;
  snapshot: {
    running: VoltLeadSnapshot;
    financing: LoanLeadSnapshot;
    models: {
      selected: string | null;
      checked: string[];
    };
  };
}

const defaultVoltCalcState: VoltCalcState = {
  distance: 18000,
  fuelType: "petrol",
  electricityMode: "home",
  electricitySettings: {
    home: { price: 0.173 },
    public: { price: 0.40 },
  },
  fuelSettings: {
    petrol: { labelKey: "petrol", consumption: 5.5, price: 1.834 },
    diesel: { labelKey: "diesel", consumption: 4.5, price: 1.988 },
    hybrid: { labelKey: "hybrid", consumption: 3.9, price: 1.834 },
  },
  evConsumption: 17,
};

const defaultLoanCalcState: LoanCalcState = {
  price: 20000,
  downPayment: 0,
  months: 48,
  apr: 7.5,
};

const defaultLeadFormState: LeadFormState = {
  name: "",
  email: "",
  phone: "",
  message: "",
  consent: false,
};

const VIEW_ORDER: AppView[] = ["voltcalc", "loancalc", "carselect"];

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function normaliseVoltCalcState(value: unknown): VoltCalcState {
  const fallback = defaultVoltCalcState;
  if (!value || typeof value !== "object") return fallback;

  const input = value as Partial<VoltCalcState>;
  const fuelType: FuelType =
    input.fuelType === "diesel" || input.fuelType === "hybrid"
      ? input.fuelType
      : "petrol";

  const source = input.fuelSettings;
  const previousPetrolConsumption = 4.5;
  const previousDieselConsumption = 4.1;
  const petrolConsumption = Number(source?.petrol?.consumption ?? fallback.fuelSettings.petrol.consumption);
  const dieselConsumption = Number(source?.diesel?.consumption ?? fallback.fuelSettings.diesel.consumption);

  const fuelSettings: FuelSettings = {
    petrol: {
      labelKey: "petrol",
      consumption: petrolConsumption === previousPetrolConsumption
        ? fallback.fuelSettings.petrol.consumption
        : petrolConsumption,
      price: Number(source?.petrol?.price ?? fallback.fuelSettings.petrol.price),
    },
    diesel: {
      labelKey: "diesel",
      consumption: dieselConsumption === previousDieselConsumption
        ? fallback.fuelSettings.diesel.consumption
        : dieselConsumption,
      price: Number(source?.diesel?.price ?? fallback.fuelSettings.diesel.price),
    },
    hybrid: {
      labelKey: "hybrid",
      consumption: Number(source?.hybrid?.consumption ?? fallback.fuelSettings.hybrid.consumption),
      price: Number(source?.hybrid?.price ?? fallback.fuelSettings.hybrid.price),
    },
  };

  const elecSource = (input as any).electricitySettings;
  const electricitySettings: Record<ElectricityMode, { price: number }> = {
    home: { price: Number(elecSource?.home?.price ?? fallback.electricitySettings.home.price) },
    public: { price: Number(elecSource?.public?.price ?? fallback.electricitySettings.public.price) },
  };
  const electricityMode: ElectricityMode = (input as any).electricityMode === "public" ? "public" : "home";

  return {
    distance: Number(input.distance ?? fallback.distance),
    fuelType,
    electricityMode,
    electricitySettings,
    fuelSettings,
    evConsumption: Number(input.evConsumption ?? fallback.evConsumption),
  };
}

function getCarIdFromPath(pathname: string): string | null {
  const match = pathname.match(/^\/car\/([^/]+)$/);
  return match ? decodeURIComponent(match[1]) : null;
}

function getPageFromPath(pathname: string): "main" | "privacy" | "partners" | "blog" | "landing" | "article" | "embed" {
  if (pathname === "/privacy") return "privacy";
  if (pathname === "/partners") return "partners";
  if (pathname === "/blog") return "blog";
  if (pathname === "/embed") return "embed";
  if (pathname.startsWith("/porovnanie/")) return "landing";
  if (pathname.startsWith("/clanok/")) return "article";
  return "main";
}

function getLandingSlug(pathname: string): string | null {
  const match = pathname.match(/^\/porovnanie\/([^/]+)$/);
  return match ? decodeURIComponent(match[1]) : null;
}

function getArticleSlug(pathname: string): string | null {
  const match = pathname.match(/^\/clanok\/([^/]+)$/);
  return match ? decodeURIComponent(match[1]) : null;
}

const carById = new Map(
  (evModels as EvModel[]).map((car) => [car.id, car] as const),
);

function carLabel(car: EvModel): string {
  return `${car.brand} ${car.model}${car.variant ? ` ${car.variant}` : ""}`;
}

function carRef(car: EvModel): { id: string; label: string; price: number | null } {
  return { id: car.id, label: carLabel(car), price: car.price ?? null };
}

type ShareParams = {
  km?: number;
  elec?: number;
  fuel?: number;
  cur?: "EUR" | "CZK";
  car?: string;
  cars?: string[];
};

function parseShareParams(search: string): ShareParams {
  const params = new URLSearchParams(search);
  const result: ShareParams = {};

  const km = Number(params.get("km"));
  if (Number.isFinite(km)) result.km = clamp(km, 5000, 50000);

  const elec = Number(params.get("elec"));
  if (Number.isFinite(elec)) result.elec = clamp(elec, 0, 5);

  const fuel = Number(params.get("fuel"));
  if (Number.isFinite(fuel)) result.fuel = clamp(fuel, 0, 10);

  const cur = params.get("cur");
  if (cur === "EUR" || cur === "CZK") result.cur = cur;

  const car = params.get("car");
  if (car && carById.has(car)) result.car = car;

  const carsRaw = params.get("cars");
  if (carsRaw) {
    const ids = carsRaw
      .split(",")
      .map((id) => id.trim())
      .filter((id) => carById.has(id))
      .slice(0, 5);
    if (ids.length > 0) result.cars = ids;
  }

  return result;
}

function buildShareSearch(state: {
  km: number;
  elec: number;
  fuel: number;
  cur: "EUR" | "CZK";
  carId: string | null;
  checkedIds: string[];
}): string {
  const params = new URLSearchParams();
  params.set("km", String(Math.round(state.km)));
  params.set("elec", state.elec.toFixed(3));
  params.set("fuel", state.fuel.toFixed(3));
  params.set("cur", state.cur);
  if (state.carId && carById.has(state.carId)) params.set("car", state.carId);
  if (state.checkedIds.length > 0) params.set("cars", state.checkedIds.join(","));
  return params.toString();
}

function App() {
  const { t, locale } = useI18n();
  const { formatPrice, currency, setCurrency } = useCurrency();
  const location = useLocation();
  const navigate = useNavigate();
  const pathname = location.pathname;
  const appliedShareRef = useRef(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [activeView, setActiveView] = useState<AppView>("voltcalc");
  const [voltCalc, setVoltCalc] = useState<VoltCalcState>(defaultVoltCalcState);
  const [loanCalc, setLoanCalc] = useState<LoanCalcState>(defaultLoanCalcState);
  const [leadForm, setLeadForm] = useState<LeadFormState>(defaultLeadFormState);
  const [selectedCar, setSelectedCar] = useState<{
    id: string;
    label: string;
    price: number | null;
  } | null>(null);
  const [checkedCars, setCheckedCars] = useState<
    { id: string; label: string; price: number | null }[]
  >([]);
  const [compareMode, setCompareMode] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [leadSubmitted, setLeadSubmitted] = useState(false);
  const [switchDirection, setSwitchDirection] =
    useState<SwitchDirection>("forward");
  const [stageKey, setStageKey] = useState(0);
  const [carId, setCarId] = useState<string | null>(() => getCarIdFromPath(pathname));
  const [page, setPage] = useState<"main" | "privacy" | "partners" | "blog" | "landing" | "article" | "embed">(() =>
    getPageFromPath(pathname),
  );
  const [landingSlug, setLandingSlug] = useState<string | null>(() => getLandingSlug(pathname));
  const [articleSlug, setArticleSlug] = useState<string | null>(() => getArticleSlug(pathname));
  const [leadSending, setLeadSending] = useState(false);
  const [leadError, setLeadError] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  useEffect(() => {
    setCarId(getCarIdFromPath(pathname));
    setPage(getPageFromPath(pathname));
    setLandingSlug(getLandingSlug(pathname));
    setArticleSlug(getArticleSlug(pathname));
  }, [pathname]);

  // Apply saved state after mount so first render matches SSG.
  useEffect(() => {
    setActiveView(readStorage<AppView>("evcompare-active-view", "voltcalc"));
    setVoltCalc(normaliseVoltCalcState(readStorage<unknown>("evcompare-voltcalc", defaultVoltCalcState)));
    setLoanCalc(readStorage<LoanCalcState>("evcompare-loancalc", defaultLoanCalcState));
    setCheckedCars(readStorage("evcompare-checked-cars", []));
    setCompareMode(readStorage("evcompare-compare-mode", false));
    setCompareIds(readStorage("evcompare-compare-ids", []));
  }, []);

  // Apply shareable params once on mount (client only).
  useEffect(() => {
    if (appliedShareRef.current || typeof window === "undefined") return;
    appliedShareRef.current = true;

    const shared = parseShareParams(window.location.search);
    if (Object.keys(shared).length === 0) return;

    if (shared.km != null || shared.elec != null || shared.fuel != null) {
      setVoltCalc((prev) => {
        const next = { ...prev };
        if (shared.km != null) next.distance = shared.km;
        if (shared.elec != null) {
          next.electricitySettings = {
            ...next.electricitySettings,
            [next.electricityMode]: { price: shared.elec },
          };
        }
        if (shared.fuel != null) {
          next.fuelSettings = {
            ...next.fuelSettings,
            [next.fuelType]: {
              ...next.fuelSettings[next.fuelType],
              price: shared.fuel,
            },
          };
        }
        return next;
      });
    }

    if (shared.cur) setCurrency(shared.cur);

    if (shared.car) {
      const model = carById.get(shared.car);
      if (model) {
        const ref = carRef(model);
        setSelectedCar(ref);
        if (ref.price != null) {
          setLoanCalc((prev) => ({
            ...prev,
            price: ref.price as number,
            downPayment: Math.min(prev.downPayment, ref.price as number),
          }));
        }
      }
    }

    if (shared.cars) {
      const refs = shared.cars
        .map((id) => carById.get(id))
        .filter((model): model is EvModel => model != null)
        .map(carRef);
      setCheckedCars(refs);
    }
  }, [setCurrency]);

  // Keep the URL in sync with the current calculator state.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (pathname !== "/") return;

    const search = buildShareSearch({
      km: voltCalc.distance,
      elec: voltCalc.electricitySettings[voltCalc.electricityMode].price,
      fuel: voltCalc.fuelSettings[voltCalc.fuelType].price,
      cur: currency,
      carId: selectedCar?.id ?? null,
      checkedIds: checkedCars.map((c) => c.id),
    });

    const next = `${pathname}${search ? `?${search}` : ""}${window.location.hash}`;
    if (next !== window.location.pathname + window.location.search + window.location.hash) {
      window.history.replaceState({}, "", next);
    }
  }, [
    pathname,
    voltCalc.distance,
    voltCalc.electricityMode,
    voltCalc.electricitySettings,
    voltCalc.fuelType,
    voltCalc.fuelSettings,
    currency,
    selectedCar,
    checkedCars,
  ]);

  async function copyResultLink() {
    if (typeof window === "undefined" || typeof navigator === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      setLinkCopied(false);
    }
  }

  useEffect(() => {
    window.localStorage.setItem(
      "evcompare-active-view",
      JSON.stringify(activeView),
    );
  }, [activeView]);

  useEffect(() => {
    window.localStorage.setItem("evcompare-voltcalc", JSON.stringify(voltCalc));
  }, [voltCalc]);

  useEffect(() => {
    window.localStorage.setItem("evcompare-loancalc", JSON.stringify(loanCalc));
  }, [loanCalc]);

  useEffect(() => {
    window.localStorage.setItem(
      "evcompare-checked-cars",
      JSON.stringify(checkedCars),
    );
  }, [checkedCars]);

  useEffect(() => {
    window.localStorage.setItem(
      "evcompare-compare-mode",
      JSON.stringify(compareMode),
    );
  }, [compareMode]);

  useEffect(() => {
    window.localStorage.setItem(
      "evcompare-compare-ids",
      JSON.stringify(compareIds),
    );
  }, [compareIds]);

  useEffect(() => {
    let cancelled = false;
    const cacheKey = "evcompare-fuel-prices-slovnaft";
    const dayMs = 24 * 60 * 60 * 1000;

    async function loadFuelPrices() {
      try {
        const cachedRaw = window.localStorage.getItem(cacheKey);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw) as {
            fetchedAt?: number;
            petrol?: number;
            diesel?: number;
          };
          if (
            cached.fetchedAt &&
            Date.now() - cached.fetchedAt < dayMs &&
            typeof cached.petrol === "number" &&
            typeof cached.diesel === "number"
          ) {
            applyFuelPrices(cached.petrol, cached.diesel);
            return;
          }
        }

        const response = await fetch(
          "/api/fuel-prices",
        );
        if (!response.ok) return;
        const payload = await response.json();
        const petrol = Number(payload?.petrol);
        const diesel = Number(payload?.diesel);
        if (!Number.isFinite(petrol) || !Number.isFinite(diesel)) return;

        window.localStorage.setItem(
          cacheKey,
          JSON.stringify({ fetchedAt: Date.now(), petrol, diesel }),
        );
        if (!cancelled) applyFuelPrices(petrol, diesel);
      } catch {
        // Keep the latest stored or default prices if the feed is unavailable.
      }
    }

    function applyFuelPrices(petrol: number, diesel: number) {
      setVoltCalc((prev) => ({
        ...prev,
        fuelSettings: {
          ...prev.fuelSettings,
          petrol: { ...prev.fuelSettings.petrol, price: petrol },
          diesel: { ...prev.fuelSettings.diesel, price: diesel },
          hybrid: { ...prev.fuelSettings.hybrid, price: petrol },
        },
      }));
    }

    void loadFuelPrices();
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedFuel = voltCalc.fuelSettings[voltCalc.fuelType];

  const selectedElectricity = voltCalc.electricitySettings[voltCalc.electricityMode];

  const voltResults = useMemo(() => {
    return calculateVoltCalc({
      distance: voltCalc.distance,
      selectedFuel: {
        label: t(selectedFuel.labelKey),
        consumption: selectedFuel.consumption,
        price: selectedFuel.price,
      },
      evConsumption: voltCalc.evConsumption,
      electricityPrice: selectedElectricity.price,
    });
  }, [voltCalc, selectedFuel, selectedElectricity, t]);

  const loanSummary = useMemo(() => {
    const principal = Math.max(loanCalc.price - loanCalc.downPayment, 0);
    const monthlyPayment = calculateMonthlyPayment(
      principal,
      loanCalc.apr,
      loanCalc.months,
    );
    const totalInterest = monthlyPayment * loanCalc.months - principal;
    const totalPaid = monthlyPayment * loanCalc.months + loanCalc.downPayment;

    return {
      principal,
      monthlyPayment,
      totalInterest,
      totalPaid,
    };
  }, [loanCalc]);

  function switchTo(view: AppView, direction: SwitchDirection) {
    if (view === activeView) return;
    setSwitchDirection(direction);
    setActiveView(view);
    setLeadSubmitted(false);
    setStageKey((current) => current + 1);
  }

  function openCar(nextCarId: string) {
    setCarId(nextCarId);
    navigate(`/car/${encodeURIComponent(nextCarId)}`);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function closeCar() {
    setCarId(null);
    navigate("/");
  }

  function goNext() {
    const idx = VIEW_ORDER.indexOf(activeView);
    const next = VIEW_ORDER[(idx + 1) % VIEW_ORDER.length];
    switchTo(next, "forward");
  }

  function goPrev() {
    const idx = VIEW_ORDER.indexOf(activeView);
    const prev = VIEW_ORDER[(idx - 1 + VIEW_ORDER.length) % VIEW_ORDER.length];
    switchTo(prev, "backward");
  }

  function handleTouchStart(e: TouchEvent) {
    if (e.touches.length !== 1) {
      touchStartX.current = null;
      touchStartY.current = null;
      return;
    }
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  }

  function handleTouchEnd(e: TouchEvent) {
    if (touchStartX.current === null || touchStartY.current === null) return;
    if (e.changedTouches.length !== 1) {
      touchStartX.current = null;
      touchStartY.current = null;
      return;
    }
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    const deltaY = e.changedTouches[0].clientY - touchStartY.current;
    const threshold = 120;
    const isMostlyHorizontal = Math.abs(deltaX) > Math.abs(deltaY) * 1.8;
    if (isMostlyHorizontal && Math.abs(deltaX) > threshold) {
      if (deltaX > 0) {
        goPrev();
      } else {
        goNext();
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
  }

  function handleDistanceChange(value: number) {
    setVoltCalc((prev) => ({
      ...prev,
      distance: clamp(value, 5000, 50000),
    }));
  }

  function handleFuelTypeChange(type: FuelType) {
    setVoltCalc((prev) => ({
      ...prev,
      fuelType: type,
    }));
  }

  function handleFuelSettingChange(
    type: FuelType,
    field: "consumption" | "price",
    value: number,
  ) {
    const max = field === "consumption" ? 30 : 10;

    setVoltCalc((prev) => ({
      ...prev,
      fuelSettings: {
        ...prev.fuelSettings,
        [type]: {
          ...prev.fuelSettings[type],
          [field]: clamp(value, 0, max),
        },
      },
    }));
  }

  function handleEvConsumptionChange(value: number) {
    setVoltCalc((prev) => ({
      ...prev,
      evConsumption: clamp(value, 7, 40),
    }));
  }

  function handleElectricityModeChange(mode: ElectricityMode) {
    setVoltCalc((prev) => ({
      ...prev,
      electricityMode: mode,
    }));
  }

  function handleElectricityPriceChange(value: number) {
    setVoltCalc((prev) => ({
      ...prev,
      electricitySettings: {
        ...prev.electricitySettings,
        [prev.electricityMode]: {
          price: clamp(value, 0, 5),
        },
      },
    }));
  }

  function handlePriceChange(value: number) {
    const nextPrice = clamp(value, 0, 250000);

    setLoanCalc((prev) => ({
      ...prev,
      price: nextPrice,
      downPayment: Math.min(prev.downPayment, nextPrice),
    }));
  }

  function handleSelectCar(
    car: { id: string; label: string; price: number | null } | null,
  ) {
    setSelectedCar(car);
    if (car?.price != null) handlePriceChange(car.price);
  }

  function handleToggleChecked(car: {
    id: string;
    label: string;
    price: number | null;
  }) {
    setCheckedCars((prev) => {
      const exists = prev.some((item) => item.id === car.id);
      if (exists) return prev.filter((item) => item.id !== car.id);
      if (prev.length >= 5) return prev;
      return [...prev, car];
    });
  }

  function handleDownPaymentChange(value: number) {
    setLoanCalc((prev) => ({
      ...prev,
      downPayment: clamp(value, 0, prev.price),
    }));
  }

  function handleMonthsChange(value: number) {
    setLoanCalc((prev) => ({
      ...prev,
      months: clamp(value, 12, 120),
    }));
  }

  function handleAprChange(value: number) {
    setLoanCalc((prev) => ({
      ...prev,
      apr: clamp(value, 0, 30),
    }));
  }

  function handleLeadFieldChange(
    field: "name" | "email" | "phone" | "message",
    value: string,
  ) {
    setLeadForm((prev) => ({
      ...prev,
      [field]: value,
    }));
    setLeadSubmitted(false);
  }

  function handleLeadConsentChange(value: boolean) {
    setLeadForm((prev) => ({
      ...prev,
      consent: value,
    }));
    setLeadSubmitted(false);
  }

  async function handleLeadSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!leadForm.consent || leadSending) return;

    setLeadSending(true);
    setLeadError(false);

    const payload: LeadSubmission = {
      submittedAt: new Date().toISOString(),
      source: activeView,
      contact: leadForm,
      snapshot: {
        running: {
          distance: voltCalc.distance,
          fuelType: voltCalc.fuelType,
          fuelConsumption: selectedFuel.consumption,
          fuelPrice: selectedFuel.price,
          evConsumption: voltCalc.evConsumption,
          electricityPrice: selectedElectricity.price,
          annualSavings: voltResults.annualSavings,
          monthlySavings: voltResults.monthlySavings,
        },
        financing: {
          vehiclePrice: loanCalc.price,
          downPayment: loanCalc.downPayment,
          months: loanCalc.months,
          apr: loanCalc.apr,
          amountFinanced: loanSummary.principal,
          monthlyPayment: loanSummary.monthlyPayment,
        },
        models: {
          selected: selectedCar?.label ?? null,
          checked: checkedCars.map((car) => car.label),
        },
      },
    };

    const existing = readStorage<LeadSubmission[]>("evcompare-leads", []);
    window.localStorage.setItem(
      "evcompare-leads",
      JSON.stringify([payload, ...existing]),
    );

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Failed");
      setLeadSubmitted(true);
      setLeadForm(defaultLeadFormState);
    } catch {
      setLeadError(true);
    } finally {
      setLeadSending(false);
    }
  }

  const viewTabs: { id: AppView; label: string }[] = [
    { id: "voltcalc", label: t("tabRunning") },
    { id: "loancalc", label: t("tabFinancing") },
    { id: "carselect", label: t("tabModels") },
  ];

  const modelNote =
    checkedCars.length > 0
      ? checkedCars.map((car) => car.label).join(", ")
      : selectedCar?.label ?? t("none");

  const leadSections = [
    {
      id: "running",
      title: t("runningResults"),
      items: [
        {
          label: t("annualDistance"),
          value: `${voltCalc.distance.toLocaleString(locale)} ${t("kmPerYear")}`,
        },
        {
          label: t("comparedAgainst"),
          value: t(selectedFuel.labelKey),
        },
        {
          label: t("annualEvSavings"),
          value: formatPrice(voltResults.annualSavings, 2),
        },
        {
          label: t("monthlyEvSavings"),
          value: formatPrice(voltResults.monthlySavings, 2),
        },
      ],
    },
    {
      id: "financing",
      title: t("financingResults"),
      items: [
        { label: t("vehiclePrice"), value: formatPrice(loanCalc.price, 0) },
        { label: t("downPayment"), value: formatPrice(loanCalc.downPayment, 0) },
        { label: t("loanTerm"), value: `${loanCalc.months} ${t("months")}` },
        {
          label: t("estimatedMonthly"),
          value: formatPrice(loanSummary.monthlyPayment, 0),
        },
        { label: t("carModel"), value: selectedCar?.label ?? t("none") },
      ],
    },
    {
      id: "models",
      title: t("modelResults"),
      items: [
        {
          label: checkedCars.length > 0 ? t("checkedCars") : t("selectedCar"),
          value: modelNote,
        },
      ],
    },
  ];

  function closePage() {
    setPage("main");
    navigate("/");
  }

  const routeCar = carId ? carById.get(carId) : undefined;
  const routeCarLabel = routeCar ? carLabel(routeCar) : null;
  const routeCarFacts = routeCar
    ? [
        routeCar.range != null ? `${routeCar.range} km` : null,
        routeCar.battery != null ? `${routeCar.battery} kWh` : null,
        routeCar.price != null ? formatPrice(routeCar.price) : null,
      ].filter((part): part is string => part !== null)
    : [];
  const routeCarDescription = routeCarLabel
    ? routeCarFacts.length > 0
      ? `${routeCarLabel} — ${routeCarFacts.join(", ")}`
      : routeCarLabel
    : null;

  return (
    <AppShell
      title={
        routeCarLabel
          ? routeCarLabel
          : page === "blog"
            ? t("blogTitle")
            : activeView === "carselect" && page === "main" && !carId
              ? t("heroTitleModels")
              : t("heroTitle")
      }
      hideHero={page === "landing" || page === "article" || page === "embed"}
    >
      {page === "main" && !carId && (
        <Seo
          title={t("seoHomeTitle")}
          description={t("seoHomeDescription")}
          path="/"
          jsonLd={{
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "EVCompare",
            url: SITE_URL + "/",
            description: t("seoHomeDescription"),
          }}
        />
      )}
      {routeCar && routeCarLabel && routeCarDescription && (
        <Seo
          title={`${routeCarLabel} | EVCompare`}
          description={routeCarDescription}
          path={`/car/${encodeURIComponent(routeCar.id)}`}
        />
      )}
      {page === "privacy" ? (
        <PrivacyPage onBack={closePage} />
      ) : page === "partners" ? (
        <PartnersPage onBack={closePage} />
      ) : page === "blog" ? (
        <BlogPage onBack={closePage} />
      ) : page === "landing" && landingSlug ? (
        (() => {
          const landing = getLandingBySlug(landingSlug);
          return landing ? <ComparisonLanding page={landing} /> : null;
        })()
      ) : page === "article" && articleSlug ? (
        (() => {
          const article = getArticleBySlug(articleSlug);
          return article ? <ArticlePage article={article} onBack={closePage} /> : null;
        })()
      ) : page === "embed" ? (
        <EmbedWidget
          km={Number(new URLSearchParams(location.search).get("km")) || 18000}
          carLabel={new URLSearchParams(location.search).get("car")}
        />
      ) : carId ? (
        <CarDetailsPage carId={carId} onBack={closeCar} onNavigate={(id) => setCarId(id)} />
      ) : (
        <>
          <section className="calculator-stage-shell" aria-live="polite">
            <div className="stage-tabs" role="tablist">
              {viewTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeView === tab.id}
                  className={`stage-tab ${activeView === tab.id ? "is-active" : ""}`}
                  onClick={() =>
                    switchTo(
                      tab.id,
                      VIEW_ORDER.indexOf(tab.id) > VIEW_ORDER.indexOf(activeView)
                        ? "forward"
                        : "backward",
                    )
                  }
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="share-row" style={{ display: "flex", justifyContent: "flex-end", marginTop: "0.75rem" }}>
              <button
                type="button"
                className="share-link-btn"
                onClick={copyResultLink}
                style={{
                  background: "var(--color-surface-2, #f3f4f6)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "8px",
                  padding: "0.4rem 0.8rem",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  color: "var(--color-text)",
                }}
              >
                {linkCopied ? t("linkCopied") : t("copyLink")}
              </button>
            </div>

            <div
              className="calculator-stage-frame"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div
                key={`${activeView}-${stageKey}`}
                className={`calculator-stage ${switchDirection === "forward" ? "enter-from-right" : "enter-from-left"}`}
              >
                {activeView === "voltcalc" && (
                  <VoltCalcPage
                    distance={voltCalc.distance}
                    fuelType={voltCalc.fuelType}
                    fuelSettings={voltCalc.fuelSettings}
                    evConsumption={voltCalc.evConsumption}
                    electricityMode={voltCalc.electricityMode}
                    electricityPrice={selectedElectricity.price}
                    onDistanceChange={handleDistanceChange}
                    onFuelTypeChange={handleFuelTypeChange}
                    onFuelSettingChange={handleFuelSettingChange}
                    onEvConsumptionChange={handleEvConsumptionChange}
                    onElectricityModeChange={handleElectricityModeChange}
                    onElectricityPriceChange={handleElectricityPriceChange}
                  />
                )}
                {activeView === "loancalc" && (
                  <LoanCalcPage
                    price={loanCalc.price}
                    downPayment={loanCalc.downPayment}
                    months={loanCalc.months}
                    apr={loanCalc.apr}
                    monthlySavings={voltResults.monthlySavings}
                    onPriceChange={handlePriceChange}
                    onDownPaymentChange={handleDownPaymentChange}
                    onMonthsChange={handleMonthsChange}
                    onAprChange={handleAprChange}
                  />
                )}
                {activeView === "carselect" && (
                  <CarSelectPage
                    onSelectConsumption={(kwh) => handleEvConsumptionChange(kwh)}
                    onOpenCar={openCar}
                    onSelectCar={handleSelectCar}
                    checkedIds={checkedCars.map((car) => car.id)}
                    onToggleChecked={handleToggleChecked}
                    compareMode={compareMode}
                    compareIds={compareIds}
                    onCompareModeChange={setCompareMode}
                    onCompareIdsChange={setCompareIds}
                  />
                )}
              </div>
            </div>
          </section>

          <LeadCaptureSection
            title={t("getMatched")}
            intro={t("leadIntro")}
            sections={leadSections}
            form={leadForm}
            submitted={leadSubmitted}
            sending={leadSending}
            error={leadError}
            onFieldChange={handleLeadFieldChange}
            onConsentChange={handleLeadConsentChange}
            onSubmit={handleLeadSubmit}
            defaultOpenId={
              activeView === "loancalc"
                ? "financing"
                : activeView === "carselect"
                  ? "models"
                  : "running"
            }
          />
        </>
      )}
    </AppShell>
  );
}

export default App;

