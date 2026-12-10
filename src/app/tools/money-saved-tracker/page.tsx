"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

type Product = "cigarettes" | "vape";
type Period = "7" | "30" | "all" | "custom";
type EntryType = "purchase" | "skip";

type Baseline = {
  id: string;
  effectiveDate: string;
  products: Product[];
  packPrice: number;
  sticksPerPack: number;
  sticksPerDay: number;
  vapePrice: number;
  vapeLastsDays: number;
};

type Entry = {
  id: string;
  type: EntryType;
  product: Product;
  date: string;
  amount: number;
  note: string;
};

type Goal = { name: string; target: number };

type SavedData = {
  version: number;
  currency: string;
  trackingStart: string;
  baselines: Baseline[];
  entries: Entry[];
  goal: Goal;
};

const WORKBOOK_URL =
  "https://tundra-pedestrian-2e3.notion.site/CBT-Based-Smoking-Regulation-Buddy-431e2b0af927805dae15ce297cce1e09";

const CURRENCIES = [
  { code: "INR", name: "Indian Rupee", symbol: "₹" },
  { code: "USD", name: "US Dollar", symbol: "$" },
  { code: "EUR", name: "Euro", symbol: "€" },
  { code: "GBP", name: "British Pound", symbol: "£" },
  { code: "CAD", name: "Canadian Dollar", symbol: "CA$" },
  { code: "AUD", name: "Australian Dollar", symbol: "A$" },
  { code: "SGD", name: "Singapore Dollar", symbol: "S$" },
  { code: "AED", name: "UAE Dirham", symbol: "د.إ" },
  { code: "JPY", name: "Japanese Yen", symbol: "¥" },
  { code: "CHF", name: "Swiss Franc", symbol: "CHF" },
  { code: "NZD", name: "New Zealand Dollar", symbol: "NZ$" },
  { code: "ZAR", name: "South African Rand", symbol: "R" },
  { code: "BRL", name: "Brazilian Real", symbol: "R$" },
  { code: "MXN", name: "Mexican Peso", symbol: "MX$" },
  { code: "CNY", name: "Chinese Yuan", symbol: "¥" },
  { code: "HKD", name: "Hong Kong Dollar", symbol: "HK$" },
  { code: "KRW", name: "South Korean Won", symbol: "₩" },
  { code: "THB", name: "Thai Baht", symbol: "฿" },
  { code: "MYR", name: "Malaysian Ringgit", symbol: "RM" },
  { code: "IDR", name: "Indonesian Rupiah", symbol: "Rp" },
  { code: "PHP", name: "Philippine Peso", symbol: "₱" },
  { code: "PKR", name: "Pakistani Rupee", symbol: "₨" },
  { code: "BDT", name: "Bangladeshi Taka", symbol: "৳" },
  { code: "LKR", name: "Sri Lankan Rupee", symbol: "Rs" },
  { code: "SAR", name: "Saudi Riyal", symbol: "﷼" },
  { code: "QAR", name: "Qatari Riyal", symbol: "ر.ق" },
  { code: "KWD", name: "Kuwaiti Dinar", symbol: "د.ك" },
  { code: "BHD", name: "Bahraini Dinar", symbol: "د.ب" },
  { code: "OMR", name: "Omani Rial", symbol: "ر.ع." },
  { code: "TRY", name: "Turkish Lira", symbol: "₺" },
  { code: "RUB", name: "Russian Ruble", symbol: "₽" },
  { code: "PLN", name: "Polish Zloty", symbol: "zł" },
  { code: "SEK", name: "Swedish Krona", symbol: "kr" },
  { code: "NOK", name: "Norwegian Krone", symbol: "kr" },
  { code: "DKK", name: "Danish Krone", symbol: "kr" },
  { code: "CZK", name: "Czech Koruna", symbol: "Kč" },
  { code: "HUF", name: "Hungarian Forint", symbol: "Ft" },
  { code: "ILS", name: "Israeli New Shekel", symbol: "₪" },
  { code: "EGP", name: "Egyptian Pound", symbol: "E£" },
  { code: "NGN", name: "Nigerian Naira", symbol: "₦" },
  { code: "KES", name: "Kenyan Shilling", symbol: "KSh" },
  { code: "GHS", name: "Ghanaian Cedi", symbol: "₵" },
  { code: "ARS", name: "Argentine Peso", symbol: "AR$" },
  { code: "CLP", name: "Chilean Peso", symbol: "CLP$" },
  { code: "COP", name: "Colombian Peso", symbol: "COL$" },
  { code: "PEN", name: "Peruvian Sol", symbol: "S/" },
  { code: "VND", name: "Vietnamese Dong", symbol: "₫" },
];

const LEGACY_CURRENCY: Record<string, string> = {
  "₹": "INR",
  "$": "USD",
  "€": "EUR",
  "£": "GBP",
  "¥": "JPY",
  "د.إ": "AED",
  "R$": "BRL",
  "₱": "PHP",
  "₩": "KRW",
};

function todayISO() {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function dateFromISO(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function toISO(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(value: string, days: number) {
  const d = dateFromISO(value);
  d.setDate(d.getDate() + days);
  return toISO(d);
}

function formatDate(value: string) {
  if (!value) return "";
  return dateFromISO(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function currencyCode(value: string) {
  if (LEGACY_CURRENCY[value]) return LEGACY_CURRENCY[value];
  return CURRENCIES.some((item) => item.code === value) ? value : "INR";
}

function currencySymbol(value: string) {
  return CURRENCIES.find((item) => item.code === currencyCode(value))?.symbol || "₹";
}

function money(value: number, currency: string) {
  const safe = Number.isFinite(value) ? value : 0;
  const code = currencyCode(currency);

  try {
    return new Intl.NumberFormat("en", {
      style: "currency",
      currency: code,
      maximumFractionDigits: 2,
    }).format(safe);
  } catch {
    return `${currencySymbol(code)}${safe.toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;
  }
}

function baselineRate(baseline: Baseline) {
  let rate = 0;

  if (baseline.products.includes("cigarettes")) {
    rate +=
      (Math.max(0, baseline.packPrice) /
        Math.max(1, baseline.sticksPerPack)) *
      Math.max(0, baseline.sticksPerDay);
  }

  if (baseline.products.includes("vape")) {
    rate +=
      Math.max(0, baseline.vapePrice) /
      Math.max(1, baseline.vapeLastsDays);
  }

  return rate;
}

function getBaselineForDate(baselines: Baseline[], date: string) {
  return [...baselines]
    .filter((item) => item.effectiveDate <= date)
    .sort((a, b) => b.effectiveDate.localeCompare(a.effectiveDate))[0];
}

function calculateExpected(
  baselines: Baseline[],
  start: string,
  end: string
) {
  if (!start || !end || start > end) return 0;

  let total = 0;
  let current = start;
  let safety = 0;

  while (current <= end && safety < 20000) {
    const baseline = getBaselineForDate(baselines, current);
    if (baseline) total += baselineRate(baseline);
    current = addDays(current, 1);
    safety += 1;
  }

  return total;
}

function defaultData(): SavedData {
  return {
    version: 1,
    currency: "INR",
    trackingStart: "",
    baselines: [],
    entries: [],
    goal: { name: "", target: 0 },
  };
}

function isValidData(value: unknown): value is SavedData {
  if (!value || typeof value !== "object") return false;
  const data = value as SavedData;

  return (
    data.version === 1 &&
    typeof data.currency === "string" &&
    typeof data.trackingStart === "string" &&
    Array.isArray(data.baselines) &&
    Array.isArray(data.entries) &&
    !!data.goal &&
    typeof data.goal.name === "string" &&
    typeof data.goal.target === "number"
  );
}

export default function MoneySavedTracker() {
  const [data, setData] = useState<SavedData>(defaultData);
  const [loaded, setLoaded] = useState(false);

  const [period, setPeriod] = useState<Period>("30");
  const [customStart, setCustomStart] = useState(todayISO());
  const [customEnd, setCustomEnd] = useState(todayISO());

  const [trackingProducts, setTrackingProducts] = useState<Product[]>([
    "cigarettes",
  ]);
  const [currencyDraft, setCurrencyDraft] = useState("INR");

  const [baselineDate, setBaselineDate] = useState(todayISO());
  const [packPrice, setPackPrice] = useState("");
  const [sticksPerPack, setSticksPerPack] = useState("20");
  const [sticksPerDay, setSticksPerDay] = useState("");
  const [vapePrice, setVapePrice] = useState("");
  const [vapeLastsDays, setVapeLastsDays] = useState("30");

  const [entryType, setEntryType] = useState<EntryType>("purchase");
  const [entryProduct, setEntryProduct] = useState<Product>("cigarettes");
  const [entryDate, setEntryDate] = useState(todayISO());
  const [entryAmount, setEntryAmount] = useState("");
  const [entryNote, setEntryNote] = useState("");

  const [goalNameDraft, setGoalNameDraft] = useState("");
  const [goalTargetDraft, setGoalTargetDraft] = useState("");

  const [showBaselineForm, setShowBaselineForm] = useState(false);
  const [showEntryForm, setShowEntryForm] = useState(false);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [showHistory, setShowHistory] = useState(true);
  const [showBackup, setShowBackup] = useState(false);

  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(
        "systemine-smoking-money-tracker"
      );

      if (raw) {
        const parsed = JSON.parse(raw);

        if (isValidData(parsed)) {
          const migratedCurrency = currencyCode(parsed.currency);

          setData({ ...parsed, currency: migratedCurrency });
          setCurrencyDraft(migratedCurrency);
          setGoalNameDraft(parsed.goal.name || "");
          setGoalTargetDraft(
            parsed.goal.target ? String(parsed.goal.target) : ""
          );

          const latest = getBaselineForDate(
            parsed.baselines,
            todayISO()
          );

          if (latest) {
            setTrackingProducts(latest.products);
            setPackPrice(String(latest.packPrice || ""));
            setSticksPerPack(String(latest.sticksPerPack || 20));
            setSticksPerDay(String(latest.sticksPerDay || ""));
            setVapePrice(String(latest.vapePrice || ""));
            setVapeLastsDays(String(latest.vapeLastsDays || 30));
          }
        }
      }
    } catch {
      console.error("Could not load tracker data.");
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;

    try {
      window.localStorage.setItem(
        "systemine-smoking-money-tracker",
        JSON.stringify(data)
      );
    } catch {
      console.error("Could not save tracker data.");
    }
  }, [data, loaded]);

  const latestBaseline = useMemo(
    () => getBaselineForDate(data.baselines, todayISO()),
    [data.baselines]
  );

  const range = useMemo(() => {
    const today = todayISO();

    if (period === "7") {
      return { start: addDays(today, -6), end: today };
    }

    if (period === "30") {
      return { start: addDays(today, -29), end: today };
    }

    if (period === "custom") {
      return { start: customStart, end: customEnd };
    }

    return {
      start: data.trackingStart || today,
      end: today,
    };
  }, [period, customStart, customEnd, data.trackingStart]);

  const effectiveStart = useMemo(() => {
    if (!data.trackingStart) return range.start;
    return range.start < data.trackingStart
      ? data.trackingStart
      : range.start;
  }, [range.start, data.trackingStart]);

  const expectedSpend = useMemo(
    () =>
      calculateExpected(
        data.baselines,
        effectiveStart,
        range.end
      ),
    [data.baselines, effectiveStart, range.end]
  );

  const actualSpend = useMemo(
    () =>
      data.entries
        .filter(
          (entry) =>
            entry.type === "purchase" &&
            entry.date >= effectiveStart &&
            entry.date <= range.end
        )
        .reduce((sum, entry) => sum + entry.amount, 0),
    [data.entries, effectiveStart, range.end]
  );

  const netSaved = expectedSpend - actualSpend;

  const skipCount = data.entries.filter(
    (entry) =>
      entry.type === "skip" &&
      entry.date >= effectiveStart &&
      entry.date <= range.end
  ).length;

  const goalProgress =
    data.goal.target > 0
      ? Math.max(
          0,
          Math.min(
            100,
            (Math.max(0, netSaved) / data.goal.target) * 100
          )
        )
      : 0;

  const recentEntries = useMemo(
    () =>
      [...data.entries]
        .filter(
          (entry) =>
            entry.date >= effectiveStart && entry.date <= range.end
        )
        .sort((a, b) => b.date.localeCompare(a.date)),
    [data.entries, effectiveStart, range.end]
  );

  const activeProducts = latestBaseline?.products ?? [];
  const cigarettesEnabled = activeProducts.includes("cigarettes");
  const vapeEnabled = activeProducts.includes("vape");

  function toggleProduct(product: Product) {
    setTrackingProducts((current) => {
      if (current.includes(product)) {
        return current.filter((item) => item !== product);
      }
      return [...current, product];
    });
  }

  function prepareBaselineForm(products: Product[]) {
    setTrackingProducts(products);

    if (latestBaseline) {
      setPackPrice(String(latestBaseline.packPrice || ""));
      setSticksPerPack(String(latestBaseline.sticksPerPack || 20));
      setSticksPerDay(String(latestBaseline.sticksPerDay || ""));
      setVapePrice(String(latestBaseline.vapePrice || ""));
      setVapeLastsDays(String(latestBaseline.vapeLastsDays || 30));
    }

    setBaselineDate(todayISO());
    setShowBaselineForm(true);
  }

  function saveBaseline(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (trackingProducts.length === 0) {
      alert("Please select cigarettes, vapes, or both.");
      return;
    }

    if (
      trackingProducts.includes("cigarettes") &&
      (Number(packPrice) <= 0 ||
        Number(sticksPerPack) <= 0 ||
        Number(sticksPerDay) < 0)
    ) {
      alert("Please enter valid cigarette baseline details.");
      return;
    }

    if (
      trackingProducts.includes("vape") &&
      (Number(vapePrice) <= 0 || Number(vapeLastsDays) <= 0)
    ) {
      alert("Please enter valid vape baseline details.");
      return;
    }

    const baseline: Baseline = {
      id: makeId(),
      effectiveDate: baselineDate,
      products: trackingProducts,
      packPrice: Number(packPrice) || 0,
      sticksPerPack: Number(sticksPerPack) || 20,
      sticksPerDay: Number(sticksPerDay) || 0,
      vapePrice: Number(vapePrice) || 0,
      vapeLastsDays: Number(vapeLastsDays) || 30,
    };

    setData((current) => ({
      ...current,
      currency: currencyCode(currencyDraft),
      trackingStart: current.trackingStart
        ? current.trackingStart < baselineDate
          ? current.trackingStart
          : baselineDate
        : baselineDate,
      baselines: [
        ...current.baselines.filter(
          (item) => item.effectiveDate !== baselineDate
        ),
        baseline,
      ].sort((a, b) => a.effectiveDate.localeCompare(b.effectiveDate)),
    }));

    setShowBaselineForm(false);
  }

  function saveGoal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const target = Number(goalTargetDraft);

    if (target < 0 || !Number.isFinite(target)) {
      alert("Please enter a valid goal amount.");
      return;
    }

    setData((current) => ({
      ...current,
      goal: { name: goalNameDraft.trim(), target },
    }));

    setShowGoalForm(false);
  }

  function saveEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!entryDate) {
      alert("Please select an entry date.");
      return;
    }

    if (entryType === "purchase" && Number(entryAmount) <= 0) {
      alert("Please enter the purchase amount.");
      return;
    }

    const entry: Entry = {
      id: makeId(),
      type: entryType,
      product: entryProduct,
      date: entryDate,
      amount: entryType === "purchase" ? Number(entryAmount) : 0,
      note: entryNote.trim(),
    };

    setData((current) => ({
      ...current,
      entries: [...current.entries, entry],
    }));

    setEntryAmount("");
    setEntryNote("");
    setEntryDate(todayISO());
    setShowEntryForm(false);
  }

  function deleteEntry(id: string) {
    if (!window.confirm("Delete this entry?")) return;

    setData((current) => ({
      ...current,
      entries: current.entries.filter((entry) => entry.id !== id),
    }));
  }

  function exportBackup() {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "systemine-money-tracker-backup.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  function restoreBackup(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));

        if (!isValidData(parsed)) {
          alert("This backup file doesn't appear to be valid.");
          return;
        }

        if (
          !window.confirm(
            "Restore this backup? It will replace the tracker data currently stored in this browser."
          )
        ) {
          return;
        }

        const migratedCurrency = currencyCode(parsed.currency);
        const restored = { ...parsed, currency: migratedCurrency };

        setData(restored);
        setCurrencyDraft(migratedCurrency);
        setGoalNameDraft(parsed.goal.name);
        setGoalTargetDraft(String(parsed.goal.target || ""));

        const latest = getBaselineForDate(
          parsed.baselines,
          todayISO()
        );

        if (latest) {
          setTrackingProducts(latest.products);
          setPackPrice(String(latest.packPrice || ""));
          setSticksPerPack(String(latest.sticksPerPack || 20));
          setSticksPerDay(String(latest.sticksPerDay || ""));
          setVapePrice(String(latest.vapePrice || ""));
          setVapeLastsDays(String(latest.vapeLastsDays || 30));
        }

        alert("Your tracker backup has been restored.");
      } catch {
        alert("We couldn't read that backup file.");
      }
    };

    reader.readAsText(file);
    event.target.value = "";
  }

  if (!loaded) {
    return (
      <main className="mst-loading">
        <div className="mst-spinner" />
        <p>Preparing your tracker...</p>
        <style>{styles}</style>
      </main>
    );
  }

  const hasBaseline = data.baselines.length > 0;

  return (
    <main className="mst-page">
      <style>{styles}</style>

      <div className="mst-shell">
        <header className="mst-header">
          <a
            className="mst-brand"
            href={WORKBOOK_URL}
            target="_blank"
            rel="noreferrer"
          >
            <span className="mst-brand-mark">s.</span>
            <span>SYSTEMINE</span>
          </a>
          <span className="mst-eyebrow">SMOKING REGULATION BUDDY</span>
        </header>

        <section className="mst-hero">
          <div className="mst-hero-copy">
            <span className="mst-kicker">YOUR MONEY, YOUR CHOICES</span>
            <h1>
              Make room for
              <br />
              <em>what matters.</em>
            </h1>
            <p>
              See what smoking and vaping cost you, notice how your spending
              changes, and give the difference a purpose.
            </p>
          </div>

          <div
            className="mst-illustration"
            aria-label="Animated illustration of coins being saved in a jar"
          >
            <svg viewBox="0 0 300 230" role="img">
              <path className="mst-doodle" d="M28 177 Q48 165 69 177 T110 177" />
              <path className="mst-doodle" d="M198 35 Q213 21 228 35" />
              <path className="mst-doodle" d="M220 55 Q237 45 247 59" />
              <path className="mst-jar" d="M91 87 L209 87 L201 192 Q200 204 188 204 L112 204 Q100 204 99 192 Z" />
              <path className="mst-jar-top" d="M84 82 Q150 73 216 82 L212 96 Q150 103 88 96 Z" />
              <path className="mst-jar-line" d="M111 112 Q150 119 189 112" />
              <path className="mst-jar-line" d="M109 185 Q150 191 191 185" />
              <path className="mst-coin coin-one" d="M137 40 A15 15 0 1 0 167 40 A15 15 0 1 0 137 40" />
              <path className="mst-coin-inner coin-one" d="M145 40 L159 40 M152 33 L152 47" />
              <path className="mst-coin coin-two" d="M184 58 A11 11 0 1 0 206 58 A11 11 0 1 0 184 58" />
              <path className="mst-coin-inner coin-two" d="M190 58 L200 58 M195 53 L195 63" />
              <path className="mst-coin coin-three" d="M101 55 A10 10 0 1 0 121 55 A10 10 0 1 0 101 55" />
              <path className="mst-coin-inner coin-three" d="M106 55 L116 55 M111 50 L111 60" />
              <path className="mst-star" d="M52 76 L56 86 L66 90 L56 94 L52 104 L48 94 L38 90 L48 86 Z" />
              <path className="mst-star" d="M239 117 L242 125 L250 128 L242 131 L239 139 L236 131 L228 128 L236 125 Z" />
              <path className="mst-plant" d="M74 194 Q67 164 77 143 M77 165 Q57 156 57 143 Q73 143 77 165 M76 177 Q94 160 103 166 Q97 183 76 177" />
              <path className="mst-plant" d="M226 194 Q234 165 225 145 M226 165 Q245 157 247 145 Q230 144 226 165" />
              <path className="mst-ground" d="M45 207 Q150 215 255 207" />
              <text x="150" y="159" textAnchor="middle" className="mst-jar-heart">♡</text>
            </svg>
            <span className="mst-illustration-caption">Little by little counts.</span>
          </div>
        </section>

        {!hasBaseline ? (
          <section className="mst-card mst-first-setup">
            <div className="mst-section-heading">
              <span className="mst-step">01</span>
              <div>
                <h2>Let&apos;s establish your starting point.</h2>
                <p>
                  Tell us what you would usually spend. This becomes your
                  comparison baseline, not a target you have to meet.
                </p>
              </div>
            </div>

            <BaselineForm
              products={trackingProducts}
              toggleProduct={toggleProduct}
              currency={currencyDraft}
              setCurrency={setCurrencyDraft}
              baselineDate={baselineDate}
              setBaselineDate={setBaselineDate}
              packPrice={packPrice}
              setPackPrice={setPackPrice}
              sticksPerPack={sticksPerPack}
              setSticksPerPack={setSticksPerPack}
              sticksPerDay={sticksPerDay}
              setSticksPerDay={setSticksPerDay}
              vapePrice={vapePrice}
              setVapePrice={setVapePrice}
              vapeLastsDays={vapeLastsDays}
              setVapeLastsDays={setVapeLastsDays}
              onSubmit={saveBaseline}
              submitLabel="Set my baseline"
              showCurrency
            />
          </section>
        ) : (
          <>
            <section className="mst-dashboard">
              <div className="mst-dashboard-top">
                <div>
                  <span className="mst-kicker">AT A GLANCE</span>
                  <h2>Your money picture</h2>
                </div>
                <div className="mst-period-control">
                  <button className={period === "7" ? "active" : ""} onClick={() => setPeriod("7")}>7 days</button>
                  <button className={period === "30" ? "active" : ""} onClick={() => setPeriod("30")}>30 days</button>
                  <button className={period === "all" ? "active" : ""} onClick={() => setPeriod("all")}>All time</button>
                  <button className={period === "custom" ? "active" : ""} onClick={() => setPeriod("custom")}>Custom</button>
                </div>
              </div>

              {period === "custom" && (
                <div className="mst-custom-range">
                  <label>
                    From
                    <input
                      type="date"
                      value={customStart}
                      max={todayISO()}
                      onChange={(e) => setCustomStart(e.target.value)}
                    />
                  </label>
                  <label>
                    To
                    <input
                      type="date"
                      value={customEnd}
                      min={customStart}
                      max={todayISO()}
                      onChange={(e) => setCustomEnd(e.target.value)}
                    />
                  </label>
                </div>
              )}

              <div className="mst-stat-grid">
                <article className="mst-stat mst-stat-highlight">
                  <span className="mst-stat-label">ESTIMATED MONEY NOT SPENT</span>
                  <strong>{money(netSaved, data.currency)}</strong>
                  <small>
                    {netSaved >= 0
                      ? "Compared with your baseline"
                      : "You spent more than your baseline"}
                  </small>
                </article>
                <article className="mst-stat">
                  <span className="mst-stat-label">ACTUAL SPENDING</span>
                  <strong>{money(actualSpend, data.currency)}</strong>
                  <small>Recorded purchases in this period</small>
                </article>
                <article className="mst-stat">
                  <span className="mst-stat-label">PURCHASES SKIPPED</span>
                  <strong>{skipCount}</strong>
                  <small>Logged moments of choosing to wait</small>
                </article>
              </div>

              <div className="mst-comparison">
                <div className="mst-comparison-heading">
                  <div>
                    <h3>Baseline vs. actual</h3>
                    <p>{formatDate(effectiveStart)} to {formatDate(range.end)}</p>
                  </div>
                  <span className="mst-comparison-note">ESTIMATES + REAL ENTRIES</span>
                </div>
                <div className="mst-bar-row">
                  <div className="mst-bar-label">
                    <span>Expected baseline</span>
                    <strong>{money(expectedSpend, data.currency)}</strong>
                  </div>
                  <div className="mst-bar-track">
                    <div className="mst-bar-fill mst-bar-baseline" style={{ width: expectedSpend > 0 ? "100%" : "0%" }} />
                  </div>
                </div>
                <div className="mst-bar-row">
                  <div className="mst-bar-label">
                    <span>Actual purchases</span>
                    <strong>{money(actualSpend, data.currency)}</strong>
                  </div>
                  <div className="mst-bar-track">
                    <div
                      className="mst-bar-fill mst-bar-actual"
                      style={{
                        width: `${expectedSpend > 0 ? Math.min(100, (actualSpend / expectedSpend) * 100) : actualSpend > 0 ? 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
                <p className="mst-explainer">
                  Your baseline is an estimate based on your usual pattern.
                  Actual spending comes from the purchases you record here.
                </p>
              </div>
            </section>

            {/* NEW: Visible product management section */}
            <section className="mst-card mst-products-card">
              <div className="mst-products-heading">
                <div>
                  <span className="mst-kicker">YOUR TRACKING SETUP</span>
                  <h2>Products you&apos;re tracking</h2>
                  <p>Add another product whenever you need to. Your existing
                    entries and baseline history will remain intact.</p>
                </div>
              </div>

              <div className="mst-product-status-grid">
                <div className={`mst-product-status ${cigarettesEnabled ? "is-active" : ""}`}>
                  <div>
                    <span className="mst-product-status-icon">◌</span>
                    <strong>Cigarettes</strong>
                    <small>{cigarettesEnabled ? "Currently tracking" : "Not currently tracking"}</small>
                  </div>
                  {cigarettesEnabled ? (
                    <span className="mst-status-label">Active ✓</span>
                  ) : (
                    <button
                      className="mst-add-product"
                      onClick={() => prepareBaselineForm([...activeProducts, "cigarettes"])}
                    >
                      + Add cigarettes
                    </button>
                  )}
                </div>

                <div className={`mst-product-status ${vapeEnabled ? "is-active" : ""}`}>
                  <div>
                    <span className="mst-product-status-icon">◇</span>
                    <strong>Vapes</strong>
                    <small>{vapeEnabled ? "Currently tracking" : "Not currently tracking"}</small>
                  </div>
                  {vapeEnabled ? (
                    <span className="mst-status-label">Active ✓</span>
                  ) : (
                    <button
                      className="mst-add-product"
                      onClick={() => prepareBaselineForm([...activeProducts, "vape"])}
                    >
                      + Add vapes
                    </button>
                  )}
                </div>
              </div>

              {showBaselineForm && (
                <div className="mst-baseline-editor">
                  <div className="mst-form-heading">
                    <div>
                      <span className="mst-kicker">UPDATE YOUR TRACKING</span>
                      <h3>Add or update a product</h3>
                    </div>
                    <button className="mst-close" onClick={() => setShowBaselineForm(false)} aria-label="Close">×</button>
                  </div>
                  <p className="mst-editor-intro">
                    Select the products you want to track and enter your usual
                    spending. This creates a new dated baseline.
                  </p>
                  <BaselineForm
                    products={trackingProducts}
                    toggleProduct={toggleProduct}
                    currency={currencyDraft}
                    setCurrency={setCurrencyDraft}
                    baselineDate={baselineDate}
                    setBaselineDate={setBaselineDate}
                    packPrice={packPrice}
                    setPackPrice={setPackPrice}
                    sticksPerPack={sticksPerPack}
                    setSticksPerPack={setSticksPerPack}
                    sticksPerDay={sticksPerDay}
                    setSticksPerDay={setSticksPerDay}
                    vapePrice={vapePrice}
                    setVapePrice={setVapePrice}
                    vapeLastsDays={vapeLastsDays}
                    setVapeLastsDays={setVapeLastsDays}
                    onSubmit={saveBaseline}
                    submitLabel="Save product setup"
                    showCurrency={false}
                  />
                  <button className="mst-text-button mst-cancel-editor" onClick={() => setShowBaselineForm(false)}>
                    Cancel
                  </button>
                </div>
              )}
            </section>

            <section className="mst-goal-card">
              <div className="mst-goal-art">
                <svg viewBox="0 0 120 120" aria-hidden="true">
                  <path d="M28 83 Q60 98 92 83 L88 40 Q60 33 32 40 Z" />
                  <path d="M34 40 Q60 29 86 40" />
                  <path d="M44 57 L55 68 L77 48" />
                  <path d="M18 25 L23 35 L33 39 L23 43 L18 53 L13 43 L3 39 L13 35 Z" />
                  <path d="M97 17 L101 26 L110 30 L101 34 L97 43 L93 34 L84 30 L93 26 Z" />
                  <path d="M45 16 Q60 5 75 16" />
                </svg>
              </div>
              <div className="mst-goal-content">
                <span className="mst-kicker">GIVE YOUR MONEY A PURPOSE</span>
                {data.goal.name && data.goal.target > 0 ? (
                  <>
                    <h2>{data.goal.name}</h2>
                    <p>
                      {money(Math.max(0, netSaved), data.currency)} of{" "}
                      {money(data.goal.target, data.currency)} estimated toward your goal.
                    </p>
                    <div className="mst-goal-track">
                      <div style={{ width: `${goalProgress}%` }} />
                    </div>
                    <div className="mst-goal-bottom">
                      <strong>{Math.round(goalProgress)}% there</strong>
                      <span>{money(Math.max(0, data.goal.target - Math.max(0, netSaved)), data.currency)} to go</span>
                    </div>
                  </>
                ) : (
                  <>
                    <h2>What would you rather spend on?</h2>
                    <p>
                      A holiday, something you&apos;ve been eyeing, a lovely dinner,
                      or simply a little breathing room.
                    </p>
                  </>
                )}
                <button className="mst-text-button" onClick={() => setShowGoalForm((v) => !v)}>
                  {showGoalForm ? "Close goal editor" : data.goal.name ? "Edit your goal" : "Choose a savings goal"} →
                </button>
              </div>
            </section>

            {showGoalForm && (
              <section className="mst-card mst-inline-form">
                <h3>Your personal goal</h3>
                <form onSubmit={saveGoal} className="mst-form">
                  <label>
                    What are you saving towards?
                    <input value={goalNameDraft} onChange={(e) => setGoalNameDraft(e.target.value)} placeholder="e.g. A weekend away" />
                  </label>
                  <label>
                    Target amount ({currencySymbol(data.currency)})
                    <input type="number" min="0" step="0.01" value={goalTargetDraft} onChange={(e) => setGoalTargetDraft(e.target.value)} placeholder="e.g. 10000" />
                  </label>
                  <div className="mst-form-actions">
                    <button className="mst-button mst-button-primary" type="submit">Save goal</button>
                  </div>
                </form>
              </section>
            )}

            <section className="mst-action-grid">
              <button className="mst-action-card" onClick={() => {
                setEntryType("purchase");
                setEntryProduct(cigarettesEnabled ? "cigarettes" : "vape");
                setShowEntryForm(true);
              }}>
                <span className="mst-action-icon">＋</span>
                <span><strong>Log a purchase</strong><small>Record money actually spent</small></span>
              </button>
              <button className="mst-action-card" onClick={() => {
                setEntryType("skip");
                setEntryProduct(cigarettesEnabled ? "cigarettes" : "vape");
                setShowEntryForm(true);
              }}>
                <span className="mst-action-icon mst-action-icon-soft">♡</span>
                <span><strong>Log a skipped purchase</strong><small>Record a moment you chose to wait</small></span>
              </button>
            </section>

            {showEntryForm && (
              <section className="mst-card mst-inline-form">
                <div className="mst-form-heading">
                  <div>
                    <span className="mst-kicker">ADD TO YOUR TIMELINE</span>
                    <h3>{entryType === "purchase" ? "Log a purchase" : "Log a skipped purchase"}</h3>
                  </div>
                  <button className="mst-close" onClick={() => setShowEntryForm(false)} aria-label="Close">×</button>
                </div>

                <form onSubmit={saveEntry} className="mst-form">
                  <label>
                    Entry type
                    <select value={entryType} onChange={(e) => setEntryType(e.target.value as EntryType)}>
                      <option value="purchase">Purchase made</option>
                      <option value="skip">Purchase skipped</option>
                    </select>
                  </label>
                  <label>
                    Product
                    <select value={entryProduct} onChange={(e) => setEntryProduct(e.target.value as Product)}>
                      {cigarettesEnabled && <option value="cigarettes">Cigarettes</option>}
                      {vapeEnabled && <option value="vape">Vape</option>}
                    </select>
                  </label>
                  <label>
                    Date
                    <input type="date" value={entryDate} max={todayISO()} onChange={(e) => setEntryDate(e.target.value)} required />
                    <small>You can enter a past date if you&apos;re logging retrospectively.</small>
                  </label>
                  {entryType === "purchase" && (
                    <label>
                      Amount spent ({currencySymbol(data.currency)})
                      <input type="number" min="0.01" step="0.01" value={entryAmount} onChange={(e) => setEntryAmount(e.target.value)} placeholder="e.g. 120" required />
                    </label>
                  )}
                  <label>
                    Note (optional)
                    <input value={entryNote} onChange={(e) => setEntryNote(e.target.value)} placeholder={entryType === "skip" ? "What helped you pause?" : "Anything you'd like to remember?"} />
                  </label>
                  {entryType === "skip" && (
                    <p className="mst-note-box">
                      A skipped purchase is recorded as a personal milestone.
                      It won&apos;t be added to your savings total, which is calculated
                      from your baseline and actual purchases.
                    </p>
                  )}
                  <div className="mst-form-actions">
                    <button className="mst-button mst-button-primary" type="submit">Save entry</button>
                    <button className="mst-button mst-button-quiet" type="button" onClick={() => setShowEntryForm(false)}>Cancel</button>
                  </div>
                </form>
              </section>
            )}

            <section className="mst-card mst-baseline-card">
              <div className="mst-section-heading mst-section-heading-small">
                <span className="mst-step">↗</span>
                <div>
                  <h2>Your baseline</h2>
                  <p>
                    Your original starting point stays in your history.
                    Changes are recorded with their effective dates.
                  </p>
                </div>
              </div>
              <div className="mst-baseline-summary">
                <div>
                  <span>Current estimated daily baseline</span>
                  <strong>{money(latestBaseline ? baselineRate(latestBaseline) : 0, data.currency)}</strong>
                </div>
                <button
                  className="mst-button mst-button-secondary"
                  onClick={() => prepareBaselineForm([...activeProducts])}
                >
                  Update baseline
                </button>
              </div>

              <div className="mst-baseline-history">
                <h3>Baseline history</h3>
                {data.baselines
                  .slice()
                  .sort((a, b) => b.effectiveDate.localeCompare(a.effectiveDate))
                  .map((baseline) => (
                    <div className="mst-baseline-row" key={baseline.id}>
                      <div>
                        <strong>{formatDate(baseline.effectiveDate)}</strong>
                        <span>{baseline.products.map((p) => p === "cigarettes" ? "Cigarettes" : "Vapes").join(" + ")}</span>
                      </div>
                      <strong>{money(baselineRate(baseline), data.currency)} / day</strong>
                    </div>
                  ))}
              </div>
            </section>

            <section className="mst-card mst-history-card">
              <div className="mst-history-heading">
                <div>
                  <span className="mst-kicker">YOUR RECORD</span>
                  <h2>Spending timeline</h2>
                  <p>Every entry has a date. Your history belongs to you.</p>
                </div>
                <button className="mst-text-button" onClick={() => setShowHistory((v) => !v)}>
                  {showHistory ? "Hide" : "Show"} entries
                </button>
              </div>

              {showHistory && (
                recentEntries.length > 0 ? (
                  <div className="mst-entry-list">
                    {recentEntries.map((entry) => (
                      <div className="mst-entry" key={entry.id}>
                        <div className={`mst-entry-symbol ${entry.type === "skip" ? "is-skip" : ""}`}>
                          {entry.type === "skip" ? "♡" : currencySymbol(data.currency)}
                        </div>
                        <div className="mst-entry-main">
                          <strong>{entry.type === "purchase" ? "Purchase made" : "Purchase skipped"}</strong>
                          <span>{entry.product === "cigarettes" ? "Cigarettes" : "Vape"} · {formatDate(entry.date)}</span>
                          {entry.note && <small>{entry.note}</small>}
                        </div>
                        <div className="mst-entry-value">
                          {entry.type === "purchase" ? money(entry.amount, data.currency) : "Milestone"}
                        </div>
                        <button className="mst-delete" onClick={() => deleteEntry(entry.id)} aria-label="Delete entry">×</button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mst-empty">
                    <span>♡</span>
                    <p>No entries in this period yet.</p>
                    <small>Your timeline will take shape as you record activity.</small>
                  </div>
                )
              )}
            </section>

            <section className="mst-card mst-backup-card">
              <div>
                <h3>Your data, your device.</h3>
                <p>
                  Your tracker is saved in this browser. Export a backup
                  occasionally so you can restore your entries if needed.
                </p>
              </div>
              <button className="mst-button mst-button-secondary" onClick={() => setShowBackup((v) => !v)}>
                Backup & restore
              </button>
              {showBackup && (
                <div className="mst-backup-actions">
                  <button className="mst-button mst-button-primary" onClick={exportBackup}>Download backup</button>
                  <button className="mst-button mst-button-secondary" onClick={() => fileInput.current?.click()}>Restore backup</button>
                  <input ref={fileInput} type="file" accept="application/json,.json" onChange={restoreBackup} hidden />
                </div>
              )}
            </section>
          </>
        )}

        <footer className="mst-footer">
          <div className="mst-footer-art">♡</div>
          <p>
            Progress isn&apos;t always a straight line. Your numbers are information,
            not a judgement.
          </p>
          <a href={WORKBOOK_URL} target="_blank" rel="noopener noreferrer">
            ← Go Back to the workbook
          </a>
          <small>Systemine · Smoking Regulation Buddy</small>
        </footer>
      </div>
    </main>
  );
}

type BaselineFormProps = {
  products: Product[];
  toggleProduct: (product: Product) => void;
  currency: string;
  setCurrency: (value: string) => void;
  baselineDate: string;
  setBaselineDate: (value: string) => void;
  packPrice: string;
  setPackPrice: (value: string) => void;
  sticksPerPack: string;
  setSticksPerPack: (value: string) => void;
  sticksPerDay: string;
  setSticksPerDay: (value: string) => void;
  vapePrice: string;
  setVapePrice: (value: string) => void;
  vapeLastsDays: string;
  setVapeLastsDays: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  submitLabel: string;
  showCurrency: boolean;
};

function BaselineForm(props: BaselineFormProps) {
  return (
    <form onSubmit={props.onSubmit} className="mst-form">
      {props.showCurrency && (
        <label className="mst-currency-field">
          Which currency do you use?
          <select
            value={props.currency}
            onChange={(e) => props.setCurrency(e.target.value)}
            required
          >
            {CURRENCIES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.code} ({item.symbol}) · {item.name}
              </option>
            ))}
          </select>
          <small>Your currency will be used consistently throughout this tracker.</small>
        </label>
      )}

      <div className="mst-form-section">
        <span className="mst-form-label">What would you like to track?</span>
        <div className="mst-product-options">
          <button
            type="button"
            className={props.products.includes("cigarettes") ? "selected" : ""}
            onClick={() => props.toggleProduct("cigarettes")}
          >
            <span>◌</span> Cigarettes
          </button>
          <button
            type="button"
            className={props.products.includes("vape") ? "selected" : ""}
            onClick={() => props.toggleProduct("vape")}
          >
            <span>◇</span> Vapes
          </button>
        </div>
        <small>You can select either one or both.</small>
      </div>

      {props.products.includes("cigarettes") && (
        <div className="mst-product-fields">
          <h3>Cigarette spending</h3>
          <label>
            Price of one pack
            <input type="number" min="0.01" step="0.01" value={props.packPrice} onChange={(e) => props.setPackPrice(e.target.value)} placeholder="e.g. 180" required />
          </label>
          <label>
            Number of cigarettes in a pack
            <input type="number" min="1" step="1" value={props.sticksPerPack} onChange={(e) => props.setSticksPerPack(e.target.value)} required />
          </label>
          <label>
            How many cigarettes do you usually smoke per day?
            <input type="number" min="0" step="0.5" value={props.sticksPerDay} onChange={(e) => props.setSticksPerDay(e.target.value)} placeholder="e.g. 8" required />
          </label>
          <small>We&apos;ll estimate your usual daily cost from these figures.</small>
        </div>
      )}

      {props.products.includes("vape") && (
        <div className="mst-product-fields">
          <h3>Vape spending</h3>
          <label>
            Cost of your usual vape purchase
            <input type="number" min="0.01" step="0.01" value={props.vapePrice} onChange={(e) => props.setVapePrice(e.target.value)} placeholder="e.g. 1200" required />
          </label>
          <label>
            How many days does it usually last?
            <input type="number" min="1" step="1" value={props.vapeLastsDays} onChange={(e) => props.setVapeLastsDays(e.target.value)} placeholder="e.g. 30" required />
          </label>
          <small>
            Use the typical replacement period for the device, pod,
            cartridge or e-liquid you&apos;re tracking.
          </small>
        </div>
      )}

      <label>
        This baseline applies from
        <input type="date" value={props.baselineDate} max={todayISO()} onChange={(e) => props.setBaselineDate(e.target.value)} required />
      </label>

      <button className="mst-button mst-button-primary" type="submit">
        {props.submitLabel}
      </button>
    </form>
  );
}

const styles = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;1,500;1,600&display=swap');

.mst-page{min-height:100vh;background:#f5f2f3;color:#454047;padding:28px 18px 60px;font-family:'DM Sans',sans-serif}
.mst-shell{max-width:920px;margin:0 auto}
.mst-header{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #e5dfe3;padding:0 0 18px}
.mst-brand{display:flex;align-items:center;gap:9px;text-decoration:none;color:#514752;font-size:12px;font-weight:700;letter-spacing:2px}
.mst-brand-mark{display:grid;place-items:center;width:29px;height:29px;border-radius:10px;background:#d8b3c8;color:white;font-family:Georgia,serif;font-size:19px}
.mst-eyebrow,.mst-kicker{font-size:10px;letter-spacing:1.8px;font-weight:700;color:#a27d94}
.mst-hero{display:grid;grid-template-columns:1.1fr .9fr;align-items:center;gap:24px;padding:46px 8px 35px}
.mst-hero h1{font-family:'Playfair Display',Georgia,serif;font-size:clamp(42px,7vw,65px);line-height:1.04;font-weight:500;letter-spacing:-1.7px;margin:13px 0 15px;color:#4e4650}
.mst-hero h1 em{color:#b47e9c;font-weight:500}
.mst-hero-copy p{color:#817983;font-size:14px;line-height:1.8;max-width:440px;margin:0}
.mst-illustration{position:relative;text-align:center}
.mst-illustration svg{width:min(100%,330px);overflow:visible}
.mst-illustration-caption{display:block;margin-top:-3px;font-family:'Playfair Display',serif;font-style:italic;color:#a27d94;font-size:14px}
.mst-jar{fill:#eadde5;fill-opacity:.7;stroke:#b58da5;stroke-width:2.3;stroke-linejoin:round}
.mst-jar-top{fill:#d7b8ca;stroke:#b58da5;stroke-width:2}
.mst-jar-line,.mst-doodle,.mst-ground,.mst-plant,.mst-star{fill:none;stroke:#b58da5;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.mst-coin{fill:#e8c99c;stroke:#b78f5e;stroke-width:2;transform-box:fill-box;transform-origin:center;animation:mst-coin-drop 3.2s ease-in-out infinite}
.mst-coin-inner{fill:none;stroke:#b78f5e;stroke-width:1.4;stroke-linecap:round;animation:mst-coin-drop 3.2s ease-in-out infinite}
.coin-two{animation-delay:.8s}.coin-three{animation-delay:1.6s}
.mst-jar-heart{fill:#b58da5;font-size:32px;font-family:Georgia,serif}
.mst-star{animation:mst-twinkle 2.8s ease-in-out infinite;transform-origin:center}
.mst-loading{min-height:70vh;display:grid;place-content:center;justify-items:center;background:#f5f2f3;color:#817983;font-family:'DM Sans',sans-serif}
.mst-spinner{width:28px;height:28px;border:3px solid #e5d5df;border-top-color:#b47e9c;border-radius:50%;animation:mst-spin .8s linear infinite}
.mst-card,.mst-stat,.mst-goal-card{background:#fff;border:1px solid #ece5e9;border-radius:22px;box-shadow:0 5px 20px rgba(83,61,75,.035)}
.mst-card{padding:25px;margin-bottom:17px}
.mst-section-heading{display:flex;gap:14px;align-items:flex-start;margin-bottom:23px}
.mst-section-heading h2,.mst-dashboard h2,.mst-history-heading h2,.mst-products-heading h2{font-family:'Playfair Display',Georgia,serif;font-size:25px;font-weight:500;color:#514752;margin:0 0 6px}
.mst-section-heading p,.mst-history-heading p,.mst-products-heading p{font-size:13px;line-height:1.65;color:#89818a;margin:0}
.mst-step{flex:none;width:34px;height:34px;border-radius:12px;background:#f3e8ef;color:#a87995;display:grid;place-items:center;font-size:12px;font-weight:700}
.mst-form{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.mst-form label{display:flex;flex-direction:column;gap:7px;font-size:12px;font-weight:600;color:#665d67}
.mst-form input,.mst-form select,.mst-custom-range input{width:100%;box-sizing:border-box;border:1px solid #e8e0e5;border-radius:12px;background:#fcfafb;color:#514752;padding:12px 13px;font:inherit;font-size:13px;outline:none}
.mst-form input:focus,.mst-form select:focus,.mst-custom-range input:focus{border-color:#c69ab3;box-shadow:0 0 0 3px #f6edf2}
.mst-form label small,.mst-form-section small{color:#a098a1;font-size:11px;font-weight:400;line-height:1.5}
.mst-currency-field{grid-column:1/-1}
.mst-form-section,.mst-product-fields{grid-column:1/-1}
.mst-form-label{display:block;font-size:12px;font-weight:600;margin-bottom:9px;color:#665d67}
.mst-product-options{display:flex;flex-wrap:wrap;gap:9px}
.mst-product-options button{border:1px solid #e8e0e5;border-radius:13px;background:#fcfafb;color:#766b76;padding:11px 16px;font:inherit;font-size:12px;cursor:pointer}
.mst-product-options button span{color:#b47e9c;margin-right:6px}
.mst-product-options button.selected{border-color:#c99db7;background:#f8eff4;color:#8f617e}
.mst-product-fields{background:#faf7f9;border:1px solid #f0e8ed;border-radius:16px;padding:17px;display:grid;grid-template-columns:1fr 1fr;gap:13px}
.mst-product-fields h3{grid-column:1/-1;margin:0;font-family:'Playfair Display',Georgia,serif;font-size:19px;font-weight:500}
.mst-product-fields>small{grid-column:1/-1;color:#9a919a;font-size:11px}
.mst-button{border:0;border-radius:12px;padding:12px 17px;font:inherit;font-size:12px;font-weight:700;cursor:pointer;transition:transform .15s,background .15s}
.mst-button:hover,.mst-action-card:hover{transform:translateY(-1px)}
.mst-button-primary{background:#b783a1;color:white}
.mst-button-primary:hover{background:#a87391}
.mst-button-secondary{background:#f4eaf0;color:#956b85}
.mst-button-quiet{background:#f5f2f3;color:#7e747e}
.mst-form>.mst-button{grid-column:1/-1;justify-self:start;min-width:170px}
.mst-dashboard{background:#fff;border:1px solid #ece5e9;border-radius:22px;padding:24px;margin-bottom:17px}
.mst-dashboard-top{display:flex;justify-content:space-between;align-items:flex-start;gap:15px;flex-wrap:wrap;margin-bottom:20px}
.mst-dashboard h2{margin-top:6px}
.mst-period-control{display:flex;gap:4px;flex-wrap:wrap;background:#f6f2f4;border-radius:12px;padding:4px}
.mst-period-control button{border:0;background:transparent;color:#928792;padding:8px 10px;border-radius:9px;font:inherit;font-size:10px;cursor:pointer}
.mst-period-control button.active{background:white;color:#966c85;box-shadow:0 2px 6px #e8dfe5;font-weight:700}
.mst-custom-range{display:flex;align-items:end;gap:12px;padding:12px;background:#faf7f9;border-radius:14px;margin-bottom:15px}
.mst-custom-range label{display:grid;gap:5px;color:#776d77;font-size:11px}
.mst-stat-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.mst-stat{padding:17px;background:#fcfafb;border-radius:16px;box-shadow:none}
.mst-stat-highlight{background:#f8eff4;border-color:#f0e2eb}
.mst-stat-label{display:block;font-size:9px;letter-spacing:1px;font-weight:700;color:#a18e9b;line-height:1.5;min-height:27px}
.mst-stat strong{display:block;font-family:'Playfair Display',Georgia,serif;font-size:clamp(22px,4vw,30px);color:#625663;font-weight:500;margin:8px 0 4px;overflow-wrap:anywhere}
.mst-stat-highlight strong{color:#a36f8e}
.mst-stat small{color:#a098a1;font-size:10px;line-height:1.5}
.mst-comparison{margin-top:24px;border-top:1px solid #f0eaee;padding-top:20px}
.mst-comparison-heading{display:flex;justify-content:space-between;gap:10px;align-items:center;margin-bottom:17px}
.mst-comparison-heading h3,.mst-backup-card h3{font-family:'Playfair Display',Georgia,serif;font-weight:500;font-size:19px;margin:0 0 4px}
.mst-comparison-heading p{font-size:11px;color:#9b929b;margin:0}
.mst-comparison-note{font-size:9px;letter-spacing:1px;color:#b08ba2}
.mst-bar-row{margin:13px 0}
.mst-bar-label{display:flex;justify-content:space-between;gap:10px;margin-bottom:7px;color:#807681;font-size:11px}
.mst-bar-label strong{color:#635966}
.mst-bar-track,.mst-goal-track{height:9px;border-radius:20px;background:#f0eaee;overflow:hidden}
.mst-bar-fill{height:100%;border-radius:20px;transition:width .5s ease}
.mst-bar-baseline{background:#cdb9c8}
.mst-bar-actual{background:#b783a1}
.mst-explainer{color:#a098a1;font-size:10px;line-height:1.6;margin:15px 0 0}
.mst-products-card{margin-bottom:17px}
.mst-products-heading{margin-bottom:17px}
.mst-products-heading h2{margin:6px 0}
.mst-product-status-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.mst-product-status{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:15px;border:1px solid #ece5e9;border-radius:15px;background:#fcfafb}
.mst-product-status.is-active{background:#f8eff4;border-color:#ead9e4}
.mst-product-status-icon{display:inline-grid;place-items:center;width:31px;height:31px;margin-right:9px;border-radius:10px;background:#f1e5ed;color:#a77594;font-size:18px;vertical-align:middle}
.mst-product-status strong{font-size:12px;color:#625663}
.mst-product-status small{display:block;margin:5px 0 0 40px;color:#9b929b;font-size:10px}
.mst-status-label{font-size:10px;font-weight:700;color:#8b7083;white-space:nowrap}
.mst-add-product{border:1px solid #e4d2de;border-radius:10px;background:#f7edf3;color:#9a6e88;padding:9px 11px;font:inherit;font-size:10px;font-weight:700;cursor:pointer;white-space:nowrap}
.mst-add-product:hover{background:#f0e1ea}
.mst-baseline-editor{border-top:1px solid #eee6eb;margin-top:18px;padding-top:18px}
.mst-editor-intro{color:#9b929b;font-size:11px;margin:0 0 16px;line-height:1.6}
.mst-goal-card{display:flex;align-items:center;gap:22px;padding:22px 25px;margin-bottom:17px;background:#f8f1f5}
.mst-goal-art{flex:none;width:112px;height:112px;border-radius:50%;display:grid;place-items:center;background:#f1e3eb}
.mst-goal-art svg{width:84px;height:84px;fill:none;stroke:#b58da5;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.mst-goal-content{flex:1;min-width:0}
.mst-goal-content h2{font-family:'Playfair Display',Georgia,serif;font-weight:500;font-size:25px;margin:7px 0 4px;color:#5b505b}
.mst-goal-content p{font-size:12px;line-height:1.6;color:#8c808b;margin:0 0 12px}
.mst-goal-track{background:#eadde5}
.mst-goal-track>div{height:100%;background:#b783a1;border-radius:20px;transition:width .5s}
.mst-goal-bottom{display:flex;justify-content:space-between;gap:10px;margin-top:7px;font-size:10px;color:#9b8394}
.mst-goal-bottom strong{color:#946b84}
.mst-text-button{border:0;padding:5px 0;background:transparent;color:#a16f8e;font:inherit;font-size:11px;font-weight:700;cursor:pointer}
.mst-action-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:17px}
.mst-action-card{display:flex;align-items:center;gap:12px;text-align:left;border:1px solid #eadfe6;background:white;border-radius:17px;padding:17px;cursor:pointer;color:#5f5560;transition:transform .15s}
.mst-action-icon{display:grid;place-items:center;flex:none;width:39px;height:39px;border-radius:13px;background:#f2e5ed;color:#a77594;font-size:23px}
.mst-action-icon-soft{background:#f6eff3}
.mst-action-card strong{display:block;font-size:12px}
.mst-action-card small{display:block;color:#9c929c;font-size:10px;margin-top:4px}
.mst-inline-form{border-color:#e8d9e2}
.mst-form-heading{display:flex;justify-content:space-between;align-items:center;margin-bottom:17px}
.mst-form-heading h3,.mst-inline-form h3{font-family:'Playfair Display',Georgia,serif;font-size:22px;font-weight:500;margin:5px 0}
.mst-close{border:0;background:#f5edf2;color:#986f88;border-radius:50%;width:30px;height:30px;font-size:20px;cursor:pointer}
.mst-note-box{grid-column:1/-1;margin:0;padding:12px;background:#f8f1f5;border-radius:12px;color:#8d7888;font-size:11px;line-height:1.6}
.mst-form-actions{grid-column:1/-1;display:flex;gap:9px;flex-wrap:wrap}
.mst-baseline-card{margin-bottom:17px}
.mst-section-heading-small{margin-bottom:15px}
.mst-baseline-summary{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#faf7f9;border-radius:14px;padding:14px}
.mst-baseline-summary span{display:block;color:#928792;font-size:10px;margin-bottom:4px}
.mst-baseline-summary strong{font-family:'Playfair Display',Georgia,serif;font-size:23px;font-weight:500;color:#6b5d6a}
.mst-baseline-history{border-top:1px solid #eee6eb;margin-top:18px;padding-top:15px}
.mst-baseline-history h3{color:#786d78;font-size:11px;margin:0 0 10px}
.mst-baseline-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #f4eff2;font-size:11px}
.mst-baseline-row>div strong,.mst-baseline-row>div span{display:block}
.mst-baseline-row>div strong{color:#6b606b;margin-bottom:3px}
.mst-baseline-row>div span{color:#a098a1;font-size:10px}
.mst-baseline-row>strong{color:#8c7184;white-space:nowrap}
.mst-history-heading{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;margin-bottom:15px}
.mst-history-heading h2{margin:5px 0}
.mst-entry{display:flex;align-items:center;gap:12px;border-top:1px solid #f1ebef;padding:13px 0}
.mst-entry-symbol{display:grid;place-items:center;width:35px;height:35px;flex:none;border-radius:12px;background:#f4eaf0;color:#a77895;font-size:16px}
.mst-entry-symbol.is-skip{background:#f8f2f5;font-size:20px}
.mst-entry-main{flex:1;min-width:0}
.mst-entry-main strong,.mst-entry-main span,.mst-entry-main small{display:block}
.mst-entry-main strong{font-size:12px;color:#635966}
.mst-entry-main span{font-size:10px;color:#a097a1;margin-top:3px}
.mst-entry-main small{color:#a17e94;font-size:10px;margin-top:4px;overflow-wrap:anywhere}
.mst-entry-value{font-size:11px;color:#7d6879;font-weight:700;white-space:nowrap}
.mst-delete{border:0;background:transparent;color:#b8aab5;font-size:19px;cursor:pointer;padding:4px 7px}
.mst-empty{text-align:center;padding:30px 10px}
.mst-empty span{color:#c69bb4;font-size:27px}
.mst-empty p{color:#756a75;font-size:12px;margin:7px 0 4px}
.mst-empty small{color:#a59ca5;font-size:10px}
.mst-backup-card{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:15px}
.mst-backup-card p{max-width:520px;color:#9b929b;font-size:11px;line-height:1.6;margin:0}
.mst-backup-actions{display:flex;flex-wrap:wrap;gap:8px;width:100%;padding-top:12px;border-top:1px solid #f0e9ee}
.mst-footer{text-align:center;padding:35px 15px 0}
.mst-footer-art{color:#bd91aa;font-size:27px}
.mst-footer p{max-width:460px;margin:8px auto 13px;color:#9a909a;font-family:'Playfair Display',Georgia,serif;font-style:italic;font-size:15px;line-height:1.6}
.mst-footer a{display:inline-block;color:#a16f8e;font-size:12px;font-weight:700;text-decoration:none;padding:8px 0}
.mst-footer a:hover{text-decoration:underline}
.mst-footer small{display:block;color:#b4aab4;font-size:9px;letter-spacing:1px;margin-top:17px}
@keyframes mst-coin-drop{0%,12%{transform:translateY(-5px);opacity:.4}35%{transform:translateY(22px);opacity:1}55%,100%{transform:translateY(45px);opacity:0}}
@keyframes mst-twinkle{0%,100%{opacity:.5;transform:scale(.9)}50%{opacity:1;transform:scale(1.12)}}
@keyframes mst-spin{to{transform:rotate(360deg)}}
@media(max-width:650px){
.mst-page{padding:18px 12px 42px}
.mst-eyebrow{font-size:8px;letter-spacing:1px}
.mst-hero{grid-template-columns:1fr;padding:35px 5px 25px;gap:5px}
.mst-hero h1{font-size:49px}
.mst-illustration svg{max-width:250px}
.mst-illustration-caption{margin-top:-12px}
.mst-card,.mst-dashboard{padding:18px;border-radius:18px}
.mst-stat-grid{grid-template-columns:1fr 1fr}
.mst-stat:first-child{grid-column:1/-1}
.mst-stat{padding:13px}
.mst-stat strong{font-size:25px}
.mst-dashboard-top{display:block}
.mst-period-control{margin-top:13px;width:100%;justify-content:space-between}
.mst-period-control button{flex:1;padding:8px 5px}
.mst-product-status-grid{grid-template-columns:1fr}
.mst-product-status{padding:13px}
.mst-add-product{padding:9px}
.mst-goal-card{padding:17px;gap:12px}
.mst-goal-art{width:75px;height:75px}
.mst-goal-art svg{width:62px;height:62px}
.mst-goal-content h2{font-size:21px}
.mst-action-grid{grid-template-columns:1fr}
.mst-form{grid-template-columns:1fr}
.mst-product-fields{grid-template-columns:1fr}
.mst-product-fields h3,.mst-product-fields>small{grid-column:1}
.mst-baseline-summary{align-items:flex-start;flex-direction:column}
.mst-custom-range{flex-direction:column;align-items:stretch}
.mst-custom-range label{width:100%}
.mst-comparison-heading{align-items:flex-start;flex-direction:column}
.mst-backup-card{align-items:flex-start}
}
@media(prefers-reduced-motion:reduce){
.mst-page *,.mst-page *:before,.mst-page *:after{animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important;transition-duration:.01ms!important}
}
`;