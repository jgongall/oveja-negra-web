"use client";

import { useState, useTransition } from "react";
import { importCatalog, type ImportResult } from "../actions";

export function ImportForm() {
  const [result, setResult] = useState<ImportResult>({});
  const [pending, start] = useTransition();

  function submit(form: FormData) {
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) return setResult({ error: "Elige un archivo CSV." });
    if (file.size > 900 * 1024) return setResult({ error: "El archivo supera 900 KB (límite de las acciones del servidor): divídelo." });
    start(async () => setResult(await importCatalog(await file.text())));
  }

  return (
    <form action={submit} className="adm-card flex flex-col gap-3">
      <input className="adm-file" name="file" type="file" accept=".csv,text/csv" required />
      <button disabled={pending} className="adm-btn self-start">
        {pending ? "Importando…" : "Importar"}
      </button>
      {result.message && <p role="status" className="adm-ok">{result.message}</p>}
      {result.error && <p role="alert" className="adm-err">{result.error}</p>}
      {result.errors && (
        <ul className="adm-err list-disc pl-8">{result.errors.map((e) => <li key={e}>{e}</li>)}</ul>
      )}
    </form>
  );
}
