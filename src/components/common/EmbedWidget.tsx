import { useI18n } from "../../i18n";
import { useCurrency } from "../../currency";
import { calculateVoltCalc } from "../../utils/voltcalc";
import { Seo } from "./Seo";
import { SITE_URL } from "../../config/site";

interface EmbedWidgetProps {
  km: number;
  carLabel: string | null;
}

export function EmbedWidget({ km, carLabel }: EmbedWidgetProps) {
  const { lang } = useI18n();
  const { formatPrice } = useCurrency();

  const result = calculateVoltCalc({
    distance: km,
    selectedFuel: { label: "petrol", consumption: 5.5, price: 1.834 },
    evConsumption: 17,
    electricityPrice: 0.173,
  });

  return (
    <div
      style={{
        fontFamily: "Inter, system-ui, sans-serif",
        padding: "1rem",
        border: "1px solid #e5e7eb",
        borderRadius: "12px",
        maxWidth: "420px",
        margin: "0 auto",
      }}
    >
      <Seo
        title="EVCompare widget"
        description="Embedded EV savings calculator"
        path="/embed"
      />
      <strong style={{ fontSize: "1rem" }}>EVCompare</strong>
      {carLabel && (
        <p style={{ margin: "0.4rem 0", fontSize: "0.9rem" }}>{carLabel}</p>
      )}
      <p style={{ margin: "0.5rem 0", fontSize: "0.95rem" }}>
        {lang === "sk"
          ? `Ročné úspory pri ${km.toLocaleString("sk-SK")} km: `
          : `Annual savings at ${km.toLocaleString("en-GB")} km: `}
        <strong>{formatPrice(result.annualSavings, 0)}</strong>
      </p>
      <a
        href={SITE_URL + "/"}
        target="_blank"
        rel="noopener noreferrer"
        style={{ fontSize: "0.8rem", color: "#6b7280" }}
      >
        Powered by EVCompare
      </a>
    </div>
  );
}
