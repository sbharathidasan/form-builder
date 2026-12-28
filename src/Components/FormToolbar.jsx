import { useRef } from "react";
const FormToolbar=({ formSchema, onImportSchema ,setMode}) =>{
  const fileInputRef = useRef(null);

  const handleExport =()=>{
    const blob = new Blob([JSON.stringify(formSchema, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${(formSchema.title || "form").trim() || "form"}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const handleImport=async(e)=> {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const parsed = JSON.parse(await file.text());
      if (!Array.isArray(parsed.fields)) {
        throw new Error("Missing fields array");
      }
      onImportSchema(parsed);
      setMode("preview");
      
    } catch {
      alert("Invalid form JSON file.");
    } finally {
      e.target.value = "";
    }
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={handleExport}
        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        Export JSON
      </button>

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        Import JSON
      </button>
 
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleImport}
        className="hidden"
      /> 
    </div>
  );
}
export default FormToolbar;
