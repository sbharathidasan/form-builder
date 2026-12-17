import { useReducer, useState } from "react";
import FieldPalette from "./FieldPalette";
import FormCanvas from "./FormCanvas";
import FieldEditor from "./FieldEditor";

const fieldsReducer = (state, action) => {
  switch (action.type) {
    case "ADD_FIELD": {
      const newField = {
        id: crypto.randomUUID(),
        type: action.payload.type,
        label: `New ${action.payload.type} field`,
      };
      return [...state, newField];
    }

    case "UPDATE_FIELD":
      return state.map((field) =>
        field.id === action.payload.id
          ? { ...field, ...action.payload.updates }
          : field
      );

    case "DELETE_FIELD":
      return state.filter((field) => field.id !== action.payload.id);

    default:
      return state;
  }
};

const FormWorkspace = () => {
  const [fields, dispatch] = useReducer(fieldsReducer, []);
  const [selectedFieldId, setSelectedFieldId] = useState(null);

  const selectedField =
fields.find((field) => field.id === selectedFieldId) ?? null;

      const handleAddField = (type) => {
    dispatch({ type: "ADD_FIELD", payload: { type } });
  };

    const  handleUpdateField = (id, updates) => {
        dispatch({ type: "UPDATE_FIELD", payload: { id, updates } });
    };

        const handleSelectField = (id) => {
            setSelectedFieldId(id);
        };

  const handleDeleteField = (id) => {
    dispatch({ type: "DELETE_FIELD", payload: { id } });
    setSelectedFieldId((prev) => (prev === id ? null : prev));
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 md:flex-row md:items-start">
        <FieldPalette onAddField={handleAddField} />
        <FormCanvas
            fields={fields}
            selectedFieldId={selectedFieldId}
             onDeleteField={handleDeleteField}
          onSelectField={handleSelectField}
        />
        <FieldEditor
            selectedField={selectedField}
          onUpdateField={handleUpdateField}
        />
      </div>
    </div>
  );
};

export default FormWorkspace;