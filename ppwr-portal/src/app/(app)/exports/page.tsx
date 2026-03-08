"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { toast } from "sonner";

export default function ExportsPage() {
  const handleDownload = () => {
    toast.success("Audit-Export-Paket wird heruntergeladen.");
    // In einer echten App: Link zu generiertem ZIP oder API-Call
    window.open("#", "_blank");
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Audit-Export</h1>
        <p className="text-muted-foreground">Ihr Audit-Export-Paket herunterladen.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Mein Audit-Export-Paket</CardTitle>
          <CardDescription>
            Laden Sie Ihr vollständiges Audit-Export-Paket herunter. Es enthält alle importierten Daten und Nachweise, die für die Prüfung bereitgestellt wurden.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button size="lg" className="w-full sm:w-auto" onClick={handleDownload}>
            <Download className="mr-2 h-5 w-5" />
            Mein Audit-Export-Paket herunterladen
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
