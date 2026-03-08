"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Upload, Package, FileSpreadsheet, BarChart3, FileCheck, CheckCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";

function parseCSV(text: string): string[][] {
  const lines = text.trim().split(/\r?\n/);
  return lines.map((line) => {
    const row: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') inQuotes = !inQuotes;
      else if ((c === "," || c === ";") && !inQuotes) {
        row.push(current.trim());
        current = "";
      } else current += c;
    }
    row.push(current.trim());
    return row;
  });
}

const STEPS = [
  { id: 1, title: "SKUs", icon: Package },
  { id: 2, title: "Verpackungs-BOM", icon: FileSpreadsheet },
  { id: 3, title: "Mengen", icon: BarChart3 },
  { id: 4, title: "Nachweise", icon: FileCheck },
] as const;

const SHOP_SYSTEMS = [
  { value: "shopify", label: "Shopify" },
  { value: "shopware", label: "Shopware" },
  { value: "woocommerce", label: "WooCommerce" },
  { value: "magento", label: "Magento" },
  { value: "prestashop", label: "PrestaShop" },
  { value: "plentymarkets", label: "plentymarkets" },
  { value: "oxid", label: "OXID eSales" },
  { value: "gambio", label: "Gambio" },
  { value: "jtl", label: "JTL-Shop" },
  { value: "custom", label: "Sonstiges / Anderes Shopsystem" },
] as const;

/** Anleitung: SKU-Daten aus dem jeweiligen Shopsystem als CSV exportieren */
const SHOP_EXPORT_INSTRUCTIONS: Record<string, { title: string; steps: string[]; hint?: string }> = {
  shopify: {
    title: "Shopify",
    steps: [
      "Im Shopify Admin zu **Produkte** wechseln.",
      "Oben rechts auf **Exportieren** klicken.",
      "Wählen: „Aktuelle Seite“, „Alle Produkte“ oder „Ausgewählte Produkte“.",
      "Format: **CSV für Excel** (oder „Plain CSV“).",
      "Auf **Produkte exportieren** klicken.",
    ],
    hint: "Bis 50 Produkte: Download sofort. Ab 51 Produkten wird die CSV per E-Mail zugeschickt. Die CSV enthält u. a. SKU (Variant SKU), Titel, Beschreibung, Varianten und Preise.",
  },
  shopware: {
    title: "Shopware",
    steps: [
      "**Shopware 5:** Im Backend unter **Inhalt** → **Import/Export** das Modul „Artikel“ nutzen. Kategorien filtern, Varianten einbeziehen, Export starten.",
      "**Shopware 6:** Unter **Einstellungen** → **Automatisierung** → **Import/Export** einen Export anlegen. Entity „Product“, Format **CSV**, Zeichensatz UTF-8, Trennzeichen Semikolon.",
      "Wichtige Felder: **ordernumber** (Artikelnummer/SKU), **mainnumber** (Hauptartikelnummer bei Varianten), Name, Preis.",
    ],
    hint: "UTF-8, Semikolon als Trennzeichen. Preise mit Punkt (z. B. 5.00).",
  },
  woocommerce: {
    title: "WooCommerce",
    steps: [
      "Im WordPress-Backend zu **Produkte** → **Alle Produkte** gehen.",
      "Oberhalb der Produktliste auf **Exportieren** klicken (neben „Produkt hinzufügen“).",
      "Export-Einstellungen bestätigen und CSV exportieren.",
    ],
    hint: "Die CSV enthält u. a. die Spalte **SKU** sowie Name, Typ, regulärer Preis und weitere Produktdaten. Das Export-Tool ist ab WooCommerce 3.1 integriert.",
  },
  magento: {
    title: "Magento 2 / Adobe Commerce",
    steps: [
      "Im Admin: **System** → **Data Transfer** → **Export**.",
      "**Entity Type:** „Products“ wählen.",
      "**Export File Format:** CSV.",
      "Optional: **Fields Enclosure** aktivieren (bei Sonderzeichen in Texten).",
      "Ggf. Filter setzen (z. B. nach SKU, Attribut-Set), dann **Continue** klicken.",
    ],
    hint: "Bei großen Katalogen in Teilmengen exportieren (Filter nach SKU/Attribut). Die CSV enthält SKU, Preise, Lager und Kategorien.",
  },
  prestashop: {
    title: "PrestaShop",
    steps: [
      "PrestaShop hat keinen eingebauten Produkt-CSV-Export im gleichen Umfang wie den Import.",
      "Unter **Erweiterte Einstellungen** → **Import** finden Sie Beispiel-CSV-Dateien mit der erwarteten Struktur (inkl. Referenz/Artikelnummer).",
      "Für echten Export: Modul wie **PrestaExport** nutzen (Produkte → CSV/XML, inkl. Artikelnummer/Referenz, Filter nach Kategorie/Lieferant).",
    ],
    hint: "Standard-CSV nutzt oft Semikolon als Trennzeichen. Referenz-Feld = Artikelnummer/SKU.",
  },
  plentymarkets: {
    title: "plentymarkets",
    steps: [
      "**Kataloge (empfohlen):** Neuen Katalog anlegen, Exporttyp z. B. „Standard“ wählen, gewünschte Datenfelder (inkl. Artikelnummer/SKU) zuordnen, CSV exportieren.",
      "**Elastischer Export:** Plugin „Elastischer Export“ einrichten, Datenformat wählen, Export ausführen (wird schrittweise durch Kataloge ersetzt).",
      "Exportierte CSV ggf. bearbeiten und erneut importieren.",
    ],
    hint: "Kataloge bieten vordefinierte Strukturen und Feldzuordnung. Artikelnummer/SKU in den gewählten Feldern mitführen.",
  },
  oxid: {
    title: "OXID eSales",
    steps: [
      "Im Admin: **Service** → **Gener. Export** (Generischer Export).",
      "Filter setzen: Kategorien (Mehrfach mit Strg), Suchbegriff, Mindestbestand, Mindestpreis, Sprache.",
      "Optionen: Varianten und/oder Stammartikel exportieren, ggf. eigene Kopfzeile.",
      "Export starten. Die Datei liegt als **genexport.txt** im Ordner /export (kann als CSV geöffnet werden).",
    ],
    hint: "Die Datei enthält u. a. Artikelnummer, Titel, Kurz-/Langbeschreibung, UVP, Preis. Dateiendung ist .txt, Inhalt ist CSV-ähnlich.",
  },
  gambio: {
    title: "Gambio",
    steps: [
      "Im Admin: **Artikel** → **Import/Export**.",
      "Export-Profil anlegen oder das Standard-Profil „[Gambio] Artikelexport“ kopieren und anpassen.",
      "Kategorien/Unterkategorien auswählen, ggf. Eigenschaften einbeziehen.",
      "Export ausführen. Datei als .csv speichern.",
    ],
    hint: "UTF-8 ohne BOM. Standard-Trennzeichen: Pipe (|), Text in Anführungszeichen. Typisch bis ca. 2.000 Artikel pro Datei.",
  },
  jtl: {
    title: "JTL-Shop / JTL-Wawi",
    steps: [
      "**JTL-Wawi:** Über **Admin** → **Druck-/E-Mail-/Exportvorlagen** eine CSV-Exportvorlage für Artikel anlegen oder bestehende nutzen.",
      "Alternativ das mitgelieferte Export-Tool **Ameise** verwenden (Export mit Filtern, z. B. nach Artikelstatus, EAN).",
      "Vorlage bzw. Ameise ausführen und CSV-Datei speichern.",
    ],
    hint: "Exportvorlagen steuern die Spalten. Artikelnummer/SKU und weitere Felder in der Vorlage auswählen.",
  },
  custom: {
    title: "Sonstiges Shopsystem",
    steps: [
      "Exportieren Sie Ihre Produktliste als CSV aus dem Admin- oder Warenwirtschaftssystem.",
      "Die CSV sollte mindestens Spalten für **SKU/Artikelnummer**, **Name**, **Marke** (oder Hersteller) und **Länder** (vertriebene Märkte) enthalten.",
      "Falls Ihr System nur bestimmte Trennzeichen oder Zeichensätze unterstützt: UTF-8 und Komma oder Semikolon sind in der Regel unproblematisch.",
    ],
    hint: "Nach dem Upload können Sie die Spalten im nächsten Schritt den Feldern SKU, Name, Marke und Länder zuordnen.",
  },
};

export default function ImportPage() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [submitted, setSubmitted] = useState(false);

  // Step 1
  const [shopSystem, setShopSystem] = useState<string>("");
  const [skuFile, setSkuFile] = useState<File | null>(null);
  const [skuRows, setSkuRows] = useState<string[][]>([]);
  const [skuMapping, setSkuMapping] = useState<Record<string, string>>({ sku: "", name: "", brand: "", countries: "" });

  // Step 2
  const [bomFile, setBomFile] = useState<File | null>(null);
  const [bomRows, setBomRows] = useState<string[][]>([]);
  const [bomMapping, setBomMapping] = useState<Record<string, string>>({
    sku: "", level: "", componentName: "", material: "", weightGrams: "", qty: "", supplier: "", version: "",
  });

  // Step 3
  const [qtyFile, setQtyFile] = useState<File | null>(null);
  const [qtyRows, setQtyRows] = useState<string[][]>([]);

  // Step 4
  const [evidenceFiles, setEvidenceFiles] = useState<File[]>([]);

  // Fehlende Daten (simuliert basierend auf Eingaben)
  const [missingItems, setMissingItems] = useState<string[]>([]);

  const loadCsv = (file: File, setRows: (r: string[][]) => void, setMapping?: (m: Record<string, string>) => void, headers?: string[]) => {
    const reader = new FileReader();
    reader.onload = () => {
      const rows = parseCSV(String(reader.result));
      setRows(rows);
      if (setMapping && rows[0] && headers) {
        const h = rows[0];
        setMapping(Object.fromEntries(headers.map((k, i) => [k, h[i] ?? ""])));
      }
    };
    reader.readAsText(file, "UTF-8");
  };

  const step1Headers = skuRows[0] ?? [];
  const step1Preview = skuRows.slice(1, 6);
  const getVal = (row: string[], mapping: Record<string, string>, headers: string[]) =>
    (field: string) => (headers.indexOf(mapping[field] ?? "") >= 0 ? row[headers.indexOf(mapping[field] ?? "")] ?? "" : "");

  const step2Headers = bomRows[0] ?? [];
  const step2Preview = bomRows.slice(1, 6);

  const step3Headers = qtyRows[0] ?? [];
  const step3Preview = qtyRows.slice(1, 6);

  const handleStep1File = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setSkuFile(f);
    loadCsv(f, setSkuRows, (m) => setSkuMapping(m), ["sku", "name", "brand", "countries"]);
  };

  const handleStep2File = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setBomFile(f);
    loadCsv(f, setBomRows, (m) => setBomMapping(m), ["sku", "level", "componentName", "material", "weightGrams", "qty", "supplier", "version"]);
  };

  const handleStep3File = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setQtyFile(f);
    loadCsv(f, setQtyRows);
  };

  const handleStep4Files = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (!list) return;
    setEvidenceFiles((prev) => [...prev, ...Array.from(list)]);
    e.target.value = "";
  };

  const finishImport = () => {
    const missing: string[] = [];
    if (!skuFile || skuRows.length < 2) missing.push("SKU-Daten fehlen oder sind unvollständig.");
    if (!bomFile || bomRows.length < 2) missing.push("Verpackungs-BOM fehlt oder ist unvollständig.");
    if (evidenceFiles.length === 0) missing.push("Mindestens ein Nachweisdokument fehlt.");
    setMissingItems(missing);
    setSubmitted(true);
    toast.success("Import abgeschlossen. Ihre Daten werden geprüft.");
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Import abgeschlossen</h1>
          <p className="text-muted-foreground">Ihre Daten werden verarbeitet.</p>
        </div>

        <Card className="border-primary/30 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-primary" />
              Daten in Prüfung
            </CardTitle>
            <CardDescription>
              Ihr Audit-Export ist in Vorbereitung. Sie werden benachrichtigt, sobald er bereitsteht. Sie können Ihr Audit-Export-Paket dann unter „Audit-Export“ herunterladen.
            </CardDescription>
          </CardHeader>
        </Card>

        {missingItems.length > 0 && (
          <Card className="border-amber-500/50 bg-amber-500/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
                <AlertCircle className="h-5 w-5" />
                Fehlende oder unvollständige Daten
            </CardTitle>
              <CardDescription>Folgende Punkte fehlen oder sind unvollständig. Bitte ergänzen Sie die Daten und starten Sie den Import erneut.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="list-inside list-disc space-y-1 text-sm">
                {missingItems.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
              <Button variant="outline" className="mt-4" onClick={() => setSubmitted(false)}>
                Import erneut starten
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setSubmitted(false)}>Zurück zum Import</Button>
          <Button asChild><a href="/exports">Zum Audit-Export</a></Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Import</h1>
        <p className="text-muted-foreground">Daten in 4 Schritten hochladen.</p>
      </div>

      {/* Stepper */}
      <div className="flex items-center justify-between gap-2">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex flex-1 items-center">
            <button
              type="button"
              onClick={() => setStep(s.id)}
              className={`flex flex-1 flex-col items-center gap-1 rounded-md py-2 text-sm font-medium transition-colors ${
                step === s.id ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-muted"
              }`}
            >
              <s.icon className="h-5 w-5" />
              <span>Step {s.id}</span>
              <span className="text-xs">{s.title}</span>
            </button>
            {i < STEPS.length - 1 && <div className="h-px w-4 flex-shrink-0 bg-border" />}
          </div>
        ))}
      </div>

      {/* Step content */}
      <Card>
        <CardHeader>
          <CardTitle>Step {step}: {STEPS[step - 1].title}</CardTitle>
          <CardDescription>
            {step === 1 && "Laden Sie eine CSV-Datei mit SKU, Name, Marke und Ländern hoch."}
            {step === 2 && "Laden Sie die Verpackungs-BOM (Stückliste) mit SKU, Level, Komponente, Material, Gewicht, Menge, Lieferant, Version hoch."}
            {step === 3 && "Optional: Mengendaten mit SKU, Land, Zeitraum und Menge (CSV)."}
            {step === 4 && "Laden Sie Nachweisdokumente hoch (z. B. Spezifikationen, Materialdeklarationen)."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {step === 1 && (
            <>
              <div>
                <Label>Shopsystem</Label>
                <Select value={shopSystem} onValueChange={setShopSystem}>
                  <SelectTrigger className="mt-1 w-full max-w-xs">
                    <SelectValue placeholder="Shopsystem auswählen" />
                  </SelectTrigger>
                  <SelectContent>
                    {SHOP_SYSTEMS.map((s) => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="mt-1 text-xs text-muted-foreground">Wählen Sie das Shopsystem, aus dem die SKU-Daten exportiert wurden.</p>
              </div>
              {shopSystem && SHOP_EXPORT_INSTRUCTIONS[shopSystem] && (
                <Card className="border-primary/20 bg-muted/30">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">
                      So exportieren Sie Ihre SKU-Daten aus {SHOP_EXPORT_INSTRUCTIONS[shopSystem].title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <ol className="list-inside list-decimal space-y-1.5 text-foreground [&>li]:pl-1">
                      {SHOP_EXPORT_INSTRUCTIONS[shopSystem].steps.map((s, i) => (
                        <li key={i} className="[&>strong]:font-semibold" dangerouslySetInnerHTML={{ __html: s.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>") }} />
                      ))}
                    </ol>
                    {SHOP_EXPORT_INSTRUCTIONS[shopSystem].hint && (
                      <p className="rounded-md border border-border/50 bg-background/50 px-3 py-2 text-xs text-muted-foreground">
                        {SHOP_EXPORT_INSTRUCTIONS[shopSystem].hint}
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}
              <div>
                <Label>CSV-Datei (SKUs)</Label>
                <Input type="file" accept=".csv" onChange={handleStep1File} className="mt-1" />
                {skuFile && <p className="mt-1 text-sm text-muted-foreground">{skuFile.name}</p>}
              </div>
              {step1Headers.length > 0 && (
                <>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {(["sku", "name", "brand", "countries"] as const).map((field) => (
                      <div key={field} className="flex items-center gap-2">
                        <span className="w-28 text-sm">{field === "sku" ? "SKU" : field === "name" ? "Name" : field === "brand" ? "Marke" : "Länder"}</span>
                        <Select value={skuMapping[field] || ""} onValueChange={(v) => setSkuMapping((m) => ({ ...m, [field]: v }))}>
                          <SelectTrigger><SelectValue placeholder="Spalte" /></SelectTrigger>
                          <SelectContent>
                            {step1Headers.map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader><TableRow>{["SKU", "Name", "Marke", "Länder"].map((h) => <TableHead key={h}>{h}</TableHead>)}</TableRow></TableHeader>
                      <TableBody>
                        {step1Preview.map((row, i) => (
                          <TableRow key={i}>
                            {(["sku", "name", "brand", "countries"] as const).map((f) => (
                              <TableCell key={f}>{getVal(row, skuMapping, step1Headers)(f)}</TableCell>
                            ))}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </>
              )}
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <Label>CSV-Datei (Verpackungs-BOM)</Label>
                <Input type="file" accept=".csv" onChange={handleStep2File} className="mt-1" />
                {bomFile && <p className="mt-1 text-sm text-muted-foreground">{bomFile.name}</p>}
              </div>
              {step2Headers.length > 0 && (
                <>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {(["sku", "level", "componentName", "material", "weightGrams", "qty", "supplier", "version"] as const).map((field) => (
                      <div key={field} className="flex items-center gap-1">
                        <span className="w-24 truncate text-xs">{field === "componentName" ? "Komponente" : field === "weightGrams" ? "Gewicht (g)" : field === "qty" ? "Menge" : field}</span>
                        <Select value={bomMapping[field] || ""} onValueChange={(v) => setBomMapping((m) => ({ ...m, [field]: v }))}>
                          <SelectTrigger className="h-8"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {step2Headers.map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                    ))}
                  </div>
                  <div className="max-h-40 overflow-auto rounded-md border">
                    <Table>
                      <TableHeader><TableRow>{["SKU", "Komponente", "Material", "Gewicht", "Menge"].map((h) => <TableHead key={h}>{h}</TableHead>)}</TableRow></TableHeader>
                      <TableBody>
                        {step2Preview.map((row, i) => (
                          <TableRow key={i}>
                            <TableCell>{getVal(row, bomMapping, step2Headers)("sku")}</TableCell>
                            <TableCell>{getVal(row, bomMapping, step2Headers)("componentName")}</TableCell>
                            <TableCell>{getVal(row, bomMapping, step2Headers)("material")}</TableCell>
                            <TableCell>{getVal(row, bomMapping, step2Headers)("weightGrams")}</TableCell>
                            <TableCell>{getVal(row, bomMapping, step2Headers)("qty")}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </>
              )}
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <Label>CSV-Datei (Mengen, optional)</Label>
                <Input type="file" accept=".csv" onChange={handleStep3File} className="mt-1" />
                {qtyFile && <p className="mt-1 text-sm text-muted-foreground">{qtyFile.name}</p>}
              </div>
              {step3Headers.length > 0 && (
                <div className="max-h-32 overflow-auto rounded-md border">
                  <Table>
                    <TableHeader><TableRow>{step3Headers.slice(0, 4).map((h) => <TableHead key={h}>{h}</TableHead>)}</TableRow></TableHeader>
                    <TableBody>
                      {step3Preview.map((row, i) => (
                        <TableRow key={i}>
                          {row.slice(0, 4).map((c, j) => <TableCell key={j}>{c}</TableCell>)}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
              <p className="text-sm text-muted-foreground">Zeitraum-Format: YYYY-MM oder YYYY-Q1.</p>
            </>
          )}

          {step === 4 && (
            <>
              <div>
                <Label>Nachweisdokumente</Label>
                <div className="mt-2 flex flex-col gap-2">
                  <Input type="file" multiple accept=".pdf,.doc,.docx,image/*" onChange={handleStep4Files} />
                  {evidenceFiles.length > 0 && (
                    <ul className="list-inside list-disc text-sm text-muted-foreground">
                      {evidenceFiles.map((f, i) => (
                        <li key={i}>{f.name}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </>
          )}

          <div className="flex justify-between pt-4">
            <Button variant="outline" disabled={step === 1} onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}>
              Zurück
            </Button>
            {step < 4 ? (
              <Button onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3 | 4)}>Weiter</Button>
            ) : (
              <Button onClick={finishImport}>Import abschließen</Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
