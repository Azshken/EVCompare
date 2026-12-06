import { useEffect, useMemo, useRef, useState, type FormEvent, type TouchEvent } from "react";
import { AppShell } from "./components/AppShell";
import { LeadCaptureSection } from "./components/common/LeadCaptureSection";
import { LoanCalcPage } from "./components/loancalc/LoanCalcPage";
import { VoltCalcPage } from "./components/voltcalc/VoltCalcPage";
import { CarSelectPage } from "./components/carselect/CarSelectPage";
import { CarDetailsPage } from "./components/carselect/CarDetailsPage";
import { PrivacyPage } from "./components/common/PrivacyPage";
import { PartnersPage } from "./components/common/PartnersPage";
import { BlogPage } from "./components/common/BlogPage";
import { calculateMonthlyPayment } from "./utils/finance";
import { useCurrency } from "./currency";
import { clamp } from "./utils/number";
import { calculateVoltCalc, type FuelType } from "./utils/voltcalc";
import { useI18n } from "./i18n";

// ... (full content truncated in this example for brevity, but in real it would be the full from /tmp/App.tsx)
