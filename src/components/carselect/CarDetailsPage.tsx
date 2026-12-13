import { useRef, useState, type TouchEvent } from "react";
import { useI18n, type DictKey } from "../../i18n";
import { useCurrency } from "../../currency";
import { cars, type EvModel } from "./CarSelectPage";

interface CarDetailsPageProps {
  carId: string | null;
  onBack: () => void;
  onNavigate: (id: string) => void;
}

function SpecRow({
  label,
  value,
  delta,
  extra,
}: {
  label: string;
  value: string;
  delta?: { text: string; better: boolean } | null;
  extra?: boolean;
}) {
  return (
    <div className="spec-row">
      <span>{label}</span>
      <strong>
        <span className={extra ? "v2l-extra" : undefined}>{value}</span>
        {delta && (
          <span className={`spec-delta ${delta.better ? "is-better" : "is-worse"}`}>
            {" "}
            {delta.text}
          </span>
        )}
      </strong>
    </div>
  );
}

function translateSpec(v?: string, locale?: string): string {
  if (!v) return "–";
  const map: Record<string, Record<string, string>> = {
    "Áno": { en: "Yes", sk: "Áno" },
    "Nie": { en: "No", sk: "Nie" },
    "Extra": { en: "Extra", sk: "Extra" },
  };
  const entry = map[v];
  if (entry) return entry[locale ?? "en"] ?? v;
  if (v.toLowerCase().startsWith("extra")) {
    const m = v.match(/(\d+)/);
    return m ? `Extra (+${m[1]}€)` : "Extra";
  }
  return v;
}

function parseAccel(s?: string): number | null {
  if (!s) return null;
  const m = s.match(/([\d.,]+)/);
  if (!m) return null;
  return parseFloat(m[1].replace(",", "."));
}

function deltaNum(
  current: number | null | undefined,
  previous: number | null | undefined,
  higherIsBetter: boolean,
  unit = "",
) {
  if (
    current == null ||
    previous == null ||
    !Number.isFinite(current) ||
    !Number.isFinite(previous) ||
    current === previous
  ) {
    return null;
  }
  const diff = current - previous;
  const better = higherIsBetter ? diff > 0 : diff < 0;
  const sign = diff > 0 ? "+" : "";
  const formatted =
    Math.abs(diff) >= 10 || Number.isInteger(diff)
      ? `${sign}${Math.round(diff)}`
      : `${sign}${diff.toFixed(1)}`;
  return { text: `(${formatted}${unit})`, better };
}

function VariantColumn({
  car,
  prev,
  formatPrice,
  t,
  locale,
}: {
  car: EvModel;
  prev: EvModel | null;
  formatPrice: (v: number | null) => string;
  t: (k: DictKey) => string;
  locale: string;
}) {
  const specs = car.specs;
  if (!specs) return null;

  const rangeDelta = deltaNum(car.range, prev?.range, true, " km");
  const priceDelta = deltaNum(car.price, prev?.price, false);
  const powerDelta = deltaNum(car.power, prev?.power, true, " kW");
  const batteryDelta = deltaNum(car.battery, prev?.battery, true, " kWh");
  const wltpDelta = deltaNum(car.wltp, prev?.wltp, false);
  const accelDelta = deltaNum(
    parseAccel(specs.acceleration),
    parseAccel(prev?.specs?.acceleration),
    false,
    " s",
  );

  return (
    <div className="variant-column">
      <div className="variant-column-header">
        <h3>{car.variant || car.model}</h3>
        <div className="variant-column-price">
          {formatPrice(car.price)}
          {priceDelta && (
            <span className={`spec-delta ${priceDelta.better ? "is-better" : "is-worse"}`}>
              {priceDelta.text}
            </span>
          )}
        </div>
      </div>
      <div className="spec-sections compact">
        <SpecRow label={t("drive")} value={specs.drive ?? "–"} />
        <SpecRow label={t("peakPower")} value={specs.peakPower ?? "–"} delta={powerDelta} />
                <SpecRow label={t("topSpeed")} value={specs.topSpeed ?? "–"} />
        <SpecRow label={t("acceleration")} value={specs.acceleration ?? "–"} delta={accelDelta} />
        <SpecRow label={t("turningCircle")} value={specs.turningCircle ?? "–"} />
        <SpecRow label={t("batteryType")} value={specs.batteryType ?? "–"} />
        <SpecRow label={t("batteryCapacity")} value={specs.batteryNetGross ?? "–"} delta={batteryDelta} />
        <SpecRow label={t("dcMax")} value={specs.dcMax ?? "–"} />
        <SpecRow label={t("dcTime")} value={specs.dcTime ?? "–"} />
        <SpecRow label={t("acTime")} value={specs.acTime ?? "–"} />
        <SpecRow label={t("combinedConsumption")} value={specs.consumption ?? "–"} delta={wltpDelta} />
        <SpecRow label={t("combinedRange")} value={specs.range ?? "–"} delta={rangeDelta} />
        <SpecRow label={t("curbWeight")} value={specs.weight ?? "–"} />
        <SpecRow label={t("heatPump")} value={translateSpec(specs.heatPump, locale)} />
                <SpecRow label="V2L" value={translateSpec(specs.v2l, locale)} extra={specs.v2l?.toLowerCase().startsWith("extra")} />

      </div>
    </div>
  );
}

export function CarDetailsPage({ carId, onBack, onNavigate }: CarDetailsPageProps) {
  const { t, locale } = useI18n();
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const initialCar = cars.find((item: EvModel) => item.id === carId) ?? null;
  const familyId = initialCar?.family;
  const familyCars = familyId
    ? cars
        .filter((c) => c.family === familyId)
        .sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity))
    : initialCar
      ? [initialCar]
      : [];

  const index = Math.max(0, familyCars.findIndex((c) => c.id === carId));
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const car = familyCars[index] ?? null;
  const prev = index > 0 ? familyCars[index - 1] : null;
  const specs = car?.specs;

  function goTo(next: number) {
    if (next < 0 || next >= familyCars.length) return;
    const nextCar = familyCars[next];
    if (!nextCar) return;
    window.history.replaceState({}, "", `/car/${encodeURIComponent(nextCar.id)}`);
    onNavigate(nextCar.id);
  }

  function handleTouchStart(e: TouchEvent) {
    if (e.touches.length !== 1) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  }

  function handleTouchEnd(e: TouchEvent) {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    const deltaY = e.changedTouches[0].clientY - touchStartY.current;
    const threshold = 60;
    const isHorizontal = Math.abs(deltaX) > Math.abs(deltaY) * 1.4;
    if (isHorizontal && Math.abs(deltaX) > threshold) {
      if (deltaX < 0) goTo(index + 1);
      else goTo(index - 1);
    }
    touchStartX.current = null;
    touchStartY.current = null;
  }

  const { formatPrice: fmt } = useCurrency();
  function formatPrice(value: number | null) {
    if (value == null) return "–";
    return fmt(value, 0);
  }

  const rangeDelta = deltaNum(car?.range, prev?.range, true, " km");
  const priceDelta = deltaNum(car?.price, prev?.price, false);
  const powerDelta = deltaNum(car?.power, prev?.power, true, " kW");
  const batteryDelta = deltaNum(car?.battery, prev?.battery, true, " kWh");
  const wltpDelta = deltaNum(car?.wltp, prev?.wltp, false);
  const accelDelta = deltaNum(
    parseAccel(specs?.acceleration),
    parseAccel(prev?.specs?.acceleration),
    false,
    " s",
  );

  if (!car) {
    return (
      <div className={`car-details-page${expandedId ? " is-expanded" : ""}`}>
        <button type="button" className="car-back-btn" onClick={onBack}>
          ← {t("backToModels")}
        </button>
        <p>{t("detailsComingSoon")}</p>
      </div>
    );
  }

  const isFamily = familyCars.length > 1;
  const title = isFamily
    ? `${car.brand} ${car.model}`
    : `${car.brand} ${car.model}${car.variant ? ` ${car.variant}` : ""}`;

  return (
    <div
      className={`car-details-page${expandedId ? " is-expanded" : ""}`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <button type="button" className="car-back-btn" onClick={onBack}>
        ← {t("backToModels")}
      </button>

      <section className={`surface-card car-details-card${isFamily ? " has-family" : ""}`}>
        <div className="car-details-header">
          {car.imageUrl && (
            <img
              className="car-details-image"
              src={car.imageUrl}
              alt={`${car.brand} ${car.model}`}
              width={480}
              height={270}
              loading="lazy"
            />
          )}
          <h2>{title}</h2>
          {!isFamily && <div className="car-details-price">{formatPrice(car.price)}</div>}
        </div>

        {/* Mobile / narrow: chips + single variant */}
        {isFamily && (
          <div className="variant-switcher" role="tablist">
            {familyCars.map((variant, i) => (
              <button
                key={variant.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                className={`variant-chip ${i === index ? "is-active" : ""}`}
                onClick={() => goTo(i)}
              >
                <span className="variant-name">{variant.variant || variant.model}</span>
                <span className="variant-price">{formatPrice(variant.price)}</span>
              </button>
            ))}
          </div>
        )}

        <div className="single-view">
          {!specs ? (
            <p className="car-details-placeholder">{t("detailsComingSoon")}</p>
          ) : (
            <div className="spec-sections">
              <section className="spec-section">
                <h3>{t("specsTitle")}</h3>
                <SpecRow label={t("drive")} value={specs.drive ?? "–"} />
                <SpecRow label={t("peakPower")} value={specs.peakPower ?? "–"} delta={powerDelta} />
                                <SpecRow label={t("topSpeed")} value={specs.topSpeed ?? "–"} />
                <SpecRow label={t("acceleration")} value={specs.acceleration ?? "–"} delta={accelDelta} />
                <SpecRow label={t("turningCircle")} value={specs.turningCircle ?? "–"} />
              </section>
              <section className="spec-section">
                <h3>{t("batteryCharging")}</h3>
                <SpecRow label={t("batteryType")} value={specs.batteryType ?? "–"} />
                <SpecRow label={t("batteryCapacity")} value={specs.batteryNetGross ?? "–"} delta={batteryDelta} />
                <SpecRow label={t("dcMax")} value={specs.dcMax ?? "–"} />
                <SpecRow label={t("dcTime")} value={specs.dcTime ?? "–"} />
                <SpecRow label={t("acTime")} value={specs.acTime ?? "–"} />
              </section>
              <section className="spec-section">
                <h3>{t("consumption")}</h3>
                <SpecRow label={t("combinedConsumption")} value={specs.consumption ?? "–"} delta={wltpDelta} />
                <SpecRow label={t("combinedRange")} value={specs.range ?? "–"} delta={rangeDelta} />
              </section>
              <section className="spec-section">
                <SpecRow label={t("curbWeight")} value={specs.weight ?? "–"} />
                <SpecRow label={t("heatPump")} value={translateSpec(specs.heatPump, locale)} />
                <SpecRow label="V2L" value={translateSpec(specs.v2l, locale)} extra={specs.v2l?.toLowerCase().startsWith("extra")} />
              </section>
              {priceDelta && (
                <section className="spec-section">
                  <SpecRow label={t("vehiclePrice")} value={formatPrice(car.price)} delta={priceDelta} />
                </section>
              )}
            </div>
          )}
        </div>

        {/* Desktop: all variants side-by-side when they fit */}
        {isFamily && !expandedId && (
          <div className="desktop-comparison">
            {familyCars.map((variant, i) => (
              <div
                key={variant.id}
                className="variant-column-wrap"
                onClick={() => setExpandedId(variant.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setExpandedId(variant.id);
                  }
                }}
              >
                <VariantColumn
                  car={variant}
                  prev={i > 0 ? familyCars[i - 1] : null}
                  formatPrice={formatPrice}
                  t={t}
                  locale={locale}
                />
              </div>
            ))}
          </div>
        )}

        {isFamily && expandedId && (() => {
          const expCar = familyCars.find((c) => c.id === expandedId);
          if (!expCar) return null;
          const expIdx = familyCars.findIndex((c) => c.id === expandedId);
          const expPrev = expIdx > 0 ? familyCars[expIdx - 1] : null;
          const expSpecs = expCar.specs;
          const expRangeDelta = deltaNum(expCar.range, expPrev?.range, true, " km");
          const expPriceDelta = deltaNum(expCar.price, expPrev?.price, false);
          const expPowerDelta = deltaNum(expCar.power, expPrev?.power, true, " kW");
          const expBatteryDelta = deltaNum(expCar.battery, expPrev?.battery, true, " kWh");
          const expWltpDelta = deltaNum(expCar.wltp, expPrev?.wltp, false);
          const expAccelDelta = deltaNum(
            parseAccel(expSpecs?.acceleration),
            parseAccel(expPrev?.specs?.acceleration),
            false,
            " s",
          );
          return (
            <div className="expanded-variant">
              <button
                type="button"
                className="car-back-btn"
                onClick={() => setExpandedId(null)}
              >
                ← Back to comparison
              </button>
              <h3 style={{ margin: "0.6rem 0 0.2rem" }}>
                {expCar.variant || expCar.model}
              </h3>
              <div className="car-details-price">{formatPrice(expCar.price)}</div>
              {expSpecs && (
                <div className="spec-sections">
                  <section className="spec-section">
                    <h3>{t("specsTitle")}</h3>
                    <SpecRow label={t("drive")} value={expSpecs.drive ?? "–"} />
                    <SpecRow label={t("peakPower")} value={expSpecs.peakPower ?? "–"} delta={expPowerDelta} />
                                        <SpecRow label={t("topSpeed")} value={expSpecs.topSpeed ?? "–"} />
                    <SpecRow label={t("acceleration")} value={expSpecs.acceleration ?? "–"} delta={expAccelDelta} />
                    <SpecRow label={t("turningCircle")} value={expSpecs.turningCircle ?? "–"} />
                  </section>
                  <section className="spec-section">
                    <h3>{t("batteryCharging")}</h3>
                    <SpecRow label={t("batteryType")} value={expSpecs.batteryType ?? "–"} />
                    <SpecRow label={t("batteryCapacity")} value={expSpecs.batteryNetGross ?? "–"} delta={expBatteryDelta} />
                    <SpecRow label={t("dcMax")} value={expSpecs.dcMax ?? "–"} />
                    <SpecRow label={t("dcTime")} value={expSpecs.dcTime ?? "–"} />
                    <SpecRow label={t("acTime")} value={expSpecs.acTime ?? "–"} />
                  </section>
                  <section className="spec-section">
                    <h3>{t("consumption")}</h3>
                    <SpecRow label={t("combinedConsumption")} value={expSpecs.consumption ?? "–"} delta={expWltpDelta} />
                    <SpecRow label={t("combinedRange")} value={expSpecs.range ?? "–"} delta={expRangeDelta} />
                  </section>
                  <section className="spec-section">
                    <SpecRow label={t("curbWeight")} value={expSpecs.weight ?? "–"} />
                    <SpecRow label={t("heatPump")} value={translateSpec(expSpecs.heatPump, locale)} />
                    <SpecRow label="V2L" value={translateSpec(expSpecs.v2l, locale)} extra={expSpecs.v2l?.toLowerCase().startsWith("extra")} />
                  </section>
                  {expPriceDelta && (
                    <section className="spec-section">
                      <SpecRow label={t("vehiclePrice")} value={formatPrice(expCar.price)} delta={expPriceDelta} />
                    </section>
                  )}
                </div>
              )}
            </div>
          );
        })()}
      </section>
    </div>
  );
}
