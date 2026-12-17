import { useState } from "react";
import FieldPalette from "./FieldPalette";
import FormCanvas from "./FormCanvas";

function FormWorkspace() {
  const [fields, setFields] = useState([]);

  function handleAddField(type) {
    const newField = {
      id: crypto.randomUUID(),
      type,
      label: `New ${type} field`,
    };

    setFields((prev) => [...prev, newField]);
  }
    function handleDeleteField(id){
        setFields((prev)=>prev.filter((field)=>field.id !==id));
    } 
  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 md:flex-row md:items-start">
        <FieldPalette onAddField={handleAddField} />
        <FormCanvas fields={fields} onDeleteField={handleDeleteField} />
      </div>
    </div>
  );
}

export default FormWorkspace;