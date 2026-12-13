import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useI18n } from "../../i18n";
import { useCurrency } from "../../currency";
import { calculateVoltCalc } from "../../utils/voltcalc";
import { Seo } from "./Seo";
import evModels from "../../data/evModels.json";
import type { EvModel } from "../carselect/CarSelectPage";
import type { LandingPage } from "../../data/landingPages";
import { landingPages } from "../../data/landingPages";

const ASSUMPTIONS = {
  distance: 18000,
  fuelConsumption: 5.5,
  fuelPrice: 1.834,
  electricityPrice: 0.173,
};

interface ComparisonLandingProps {
  page: LandingPage;
}

export function ComparisonLanding({ page }: ComparisonLandingProps) {
  const { t, lang } = useI18n();
  const { formatPrice } = useCurrency();
  const navigate = useNavigate();

  const cars = useMemo(() => {
    const catalog = evModels as EvModel[];
    return page.carIds
      .map((id) => catalog.find((car) => car.id === id))
      .filter((car): car is EvModel => car != null);
  }, [page.carIds]);

  const results = useMemo(() => {
    return cars.map((car) => {
      const evConsumption = car.wltp ?? 17;
      const calc = calculateVoltCalc({
        distance: ASSUMPTIONS.distance,
        selectedFuel: {
          label: "petrol",
          consumption: ASSUMPTIONS.fuelConsumption,
          price: ASSUMPTIONS.fuelPrice,
        },
        evConsumption,
        electricityPrice: ASSUMPTIONS.electricityPrice,
      });
      return { car, calc };
    });
  }, [cars]);

  if (results.length < 2) {
    return <p>Landing page data is incomplete.</p>;
  }

  const [a, b] = results;
  const better = a.calc.annualSavings >= b.calc.annualSavings ? a : b;
  const worse = better === a ? b : a;
  const savingsDiff = Math.abs(a.calc.annualSavings - b.calc.annualSavings);

  const h1 =
    lang === "sk"
      ? `${a.car.brand} ${a.car.model} vs ${b.car.brand} ${b.car.model}`
      : `${a.car.brand} ${a.car.model} vs ${b.car.brand} ${b.car.model}`;

  const answer =
    lang === "sk"
      ? `Pri 18 000 km ročne a domácich cenách energie ušetrí ${better.car.brand} ${better.car.model} oproti benzínu približne ${formatPrice(better.calc.annualSavings, 0)} za rok. ${worse.car.brand} ${worse.car.model} ušetrí ${formatPrice(worse.calc.annualSavings, 0)}; rozdiel medzi nimi je ${formatPrice(savingsDiff, 0)} ročne.`
      : `At 18 000 km per year and typical home energy prices, the ${better.car.brand} ${better.car.model} saves about ${formatPrice(better.calc.annualSavings, 0)} versus petrol. The ${worse.car.brand} ${worse.car.model} saves ${formatPrice(worse.calc.annualSavings, 0)}; the gap between them is ${formatPrice(savingsDiff, 0)} per year.`;

  const related = page.relatedSlugs
    .map((slug) => landingPages.find((item) => item.slug === slug))
    .filter((item): item is LandingPage => item != null && !item.draft);

  const title = `${h1} – EVCompare`;
  const description =
    lang === "sk"
      ? `Porovnanie ${a.car.brand} ${a.car.model} a ${b.car.brand} ${b.car.model}: cena, spotreba, dojazd a úspory oproti benzínu.`
      : `Compare the ${a.car.brand} ${a.car.model} and ${b.car.brand} ${b.car.model}: price, consumption, range and savings versus petrol.`;

  return (
    <div className="comparison-landing surface-card" style={{ padding: "1.5rem", maxWidth: "860px", margin: "0 auto" }}>
      <Seo title={title} description={description} path={`/porovnanie/${page.slug}`} noindex={!!page.draft} />

      <button type="button" className="car-back-btn" onClick={() => navigate("/")}>
        ← {t("back")}
      </button>

      <h1 style={{ marginTop: "1rem", fontSize: "1.6rem" }}>{h1}</h1>

      <p style={{ marginTop: "0.75rem", lineHeight: 1.6 }}>{answer}</p>

      <h2 style={{ marginTop: "1.5rem", fontSize: "1.15rem" }}>
        {lang === "sk" ? "Kalkulačka (predvyplnená)" : "Calculator (prefilled)"}
      </h2>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginTop: "0.75rem" }}>
        {results.map(({ car, calc }) => (
          <div key={car.id} style={{ border: "1px solid var(--color-border)", borderRadius: "10px", padding: "0.9rem" }}>
            <strong>{car.brand} {car.model}</strong>
            <p style={{ margin: "0.4rem 0", fontSize: "0.9rem" }}>
              {lang === "sk" ? "Ročné úspory" : "Annual savings"}: {formatPrice(calc.annualSavings, 0)}
            </p>
            <p style={{ margin: 0, fontSize: "0.9rem" }}>
              {lang === "sk" ? "Mesačné úspory" : "Monthly savings"}: {formatPrice(calc.monthlySavings, 0)}
            </p>
            <a
              href={`/?km=${ASSUMPTIONS.distance}&elec=${ASSUMPTIONS.electricityPrice}&fuel=${ASSUMPTIONS.fuelPrice}&car=${car.id}`}
              style={{ display: "inline-block", marginTop: "0.5rem", fontSize: "0.85rem" }}
            >
              {lang === "sk" ? "Otvoriť v kalkulačke" : "Open in calculator"}
            </a>
          </div>
        ))}
      </div>

      <h2 style={{ marginTop: "1.5rem", fontSize: "1.15rem" }}>
        {lang === "sk" ? "Porovnanie údajov" : "Data comparison"}
      </h2>
      <table style={{ width: "100%", marginTop: "0.75rem", borderCollapse: "collapse", fontSize: "0.9rem" }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left", padding: "0.4rem", borderBottom: "1px solid var(--color-border)" }} />
            {results.map(({ car }) => (
              <th key={car.id} style={{ textAlign: "left", padding: "0.4rem", borderBottom: "1px solid var(--color-border)" }}>
                {car.brand} {car.model}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={{ padding: "0.4rem" }}>{lang === "sk" ? "Cena" : "Price"}</td>
            {results.map(({ car }) => (
              <td key={car.id} style={{ padding: "0.4rem" }}>{formatPrice(car.price, 0)}</td>
            ))}
          </tr>
          <tr>
            <td style={{ padding: "0.4rem" }}>{lang === "sk" ? "Spotreba (WLTP)" : "Consumption (WLTP)"}</td>
            {results.map(({ car }) => (
              <td key={car.id} style={{ padding: "0.4rem" }}>{car.wltp != null ? `${car.wltp} kWh/100 km` : "–"}</td>
            ))}
          </tr>
          <tr>
            <td style={{ padding: "0.4rem" }}>{lang === "sk" ? "Batéria" : "Battery"}</td>
            {results.map(({ car }) => (
              <td key={car.id} style={{ padding: "0.4rem" }}>{car.battery != null ? `${car.battery} kWh` : "–"}</td>
            ))}
          </tr>
          <tr>
            <td style={{ padding: "0.4rem" }}>{lang === "sk" ? "Dojazd" : "Range"}</td>
            {results.map(({ car }) => (
              <td key={car.id} style={{ padding: "0.4rem" }}>{car.range != null ? `${car.range} km` : "–"}</td>
            ))}
          </tr>
        </tbody>
      </table>

      <h2 style={{ marginTop: "1.5rem", fontSize: "1.15rem" }}>
        {lang === "sk" ? "Predpoklady" : "Assumptions"}
      </h2>
      <ul style={{ marginTop: "0.5rem", paddingLeft: "1.2rem", lineHeight: 1.6 }}>
        <li>{lang === "sk" ? "18 000 km za rok" : "18 000 km per year"}</li>
        <li>{lang === "sk" ? "Benzín 5,5 l/100 km pri 1,834 €/l" : "Petrol 5.5 L/100 km at €1.834/L"}</li>
        <li>{lang === "sk" ? "Elektrina 0,173 €/kWh (domáce nabíjanie)" : "Electricity €0.173/kWh (home charging)"}</li>
        <li>{lang === "sk" ? "Spotreba EV podľa katalógového WLTP" : "EV consumption from catalog WLTP"}</li>
        <li>{lang === "sk" ? "Zahrnutá výmena oleja pri spaľovacom aute" : "Oil change included for the combustion car"}</li>
      </ul>

      <h2 style={{ marginTop: "1.5rem", fontSize: "1.15rem" }}>
        {lang === "sk" ? "Verdikt" : "Verdict"}
      </h2>
      <p style={{ marginTop: "0.5rem", fontStyle: "italic", color: "var(--color-text-muted)" }}>
        {page.verdict[lang]}
      </p>

      {related.length > 0 && (
        <>
          <h2 style={{ marginTop: "1.5rem", fontSize: "1.15rem" }}>
            {lang === "sk" ? "Súvisiace porovnania" : "Related comparisons"}
          </h2>
          <ul style={{ marginTop: "0.5rem", paddingLeft: "1.2rem" }}>
            {related.map((item) => (
              <li key={item.slug}>
                <button
                  type="button"
                  onClick={() => navigate(`/porovnanie/${item.slug}`)}
                  style={{ background: "none", border: "none", color: "var(--color-primary)", cursor: "pointer", textDecoration: "underline", padding: 0 }}
                >
                  {item.slug.replace(/-/g, " ")}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
