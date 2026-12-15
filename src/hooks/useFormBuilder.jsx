import { useEffect, useReducer } from "react";

const STORAGE_KEY = "dynamic_form_buider_state_v1";

export const initialFormState = {
  title: "Untitled Form",
  description: "",
  fields: [],
};

const CHOICE_TYPES = ["select", "radio", "checkbox"];

function createField(type) {
  const isChoice = CHOICE_TYPES.includes(type);
  return {
    id: crypto.randomUUID(),
    type,
    label: `Untitled ${type} question`,
    description: "",
    placeholder: isChoice ? "" : "Your answer",
    defaultValue: type === "checkbox" ? [] : "",
    options: isChoice
      ? [
          { id: crypto.randomUUID(), label: "Option 1" },
          { id: crypto.randomUUID(), label: "Option 2" },
        ]
      : [],
    validation: {
      required: false,
      minLength: "",
      maxLength: "",
      min: "",
      max: "",
    },
  };
}

export function formReducer(state, action) {
  switch (action.type) {
    case "SET_FORM_META":
      return { ...state, [action.payload.key]: action.payload.value };

    case "ADD_FIELD":
      return { ...state, fields: [...state.fields, createField(action.payload.type)] };

    case "UPDATE_FIELD":
      return {
        ...state,
        fields: state.fields.map((field) =>
          field.id === action.payload.id ? { ...field, ...action.payload.updates } : field
        ),
      };

    case "DELETE_FIELD":
      return {
        ...state,
        fields: state.fields.filter((field) => field.id !== action.payload.id),
      };

    case "DUPLICATE_FIELD": {
      const index = state.fields.findIndex((f) => f.id === action.payload.id);
      if (index === -1) return state;

      const original = state.fields[index];
      const copy = {
        ...original,
        id: crypto.randomUUID(),
        label: `${original.label} (Copy)`,
        options: original.options.map((opt) => ({ ...opt, id: crypto.randomUUID() })),
        validation: { ...original.validation },
      };

      const nextFields = [...state.fields];
      nextFields.splice(index + 1, 0, copy);
      return { ...state, fields: nextFields };
    }

    case "REORDER_FIELDS": {
      const { fromIndex, toIndex } = action.payload;
      if (toIndex < 0 || toIndex >= state.fields.length || fromIndex === toIndex) {
        return state;
      }
      const nextFields = [...state.fields];
      const [moved] = nextFields.splice(fromIndex, 1);
      nextFields.splice(toIndex, 0, moved);
      return { ...state, fields: nextFields };
    }

    // case "IMPORT_FORM":
    //   return {
    //     title: action.payload.title ?? "Untitled Form",
    //     description: action.payload.description ?? "",
    //     fields: Array.isArray(action.payload.fields) ? action.payload.fields : [],
    //   };

    default:
      return state;
  }
}

function initFromStorage(fallback) {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return fallback;
    const parsed = JSON.parse(saved);
    return {
      title: parsed.title ?? fallback.title,
      description: parsed.description ?? fallback.description,
      fields: Array.isArray(parsed.fields) ? parsed.fields : [],
    };
  } catch {
    return fallback;
  }
}

export function useFormBuilder() {
  const [formState, dispatch] = useReducer(
    formReducer,
    initialFormState,
    initFromStorage
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(formState));
    } catch {
      // Ignore storage quota errors
    }
  }, [formState]);

  const setFormMeta = (key, value) =>
    dispatch({ type: "SET_FORM_META", payload: { key, value } });

  const addField = (type) =>
    dispatch({ type: "ADD_FIELD", payload: { type } });

  const updateField = (id, updates) =>
    dispatch({ type: "UPDATE_FIELD", payload: { id, updates } });

  const deleteField = (id) =>
    dispatch({ type: "DELETE_FIELD", payload: { id } });

  const duplicateField = (id) =>
    dispatch({ type: "DUPLICATE_FIELD", payload: { id } });

  const reorderFields = (fromIndex, toIndex) =>
    dispatch({ type: "REORDER_FIELDS", payload: { fromIndex, toIndex } });

//   const importForm = (data) =>
//     dispatch({ type: "IMPORT_FORM", payload: data });

  return {
    formState,
    dispatch,
    setFormMeta,
    addField,
    updateField,
    deleteField,
    duplicateField,
    reorderFields,
    // importForm,
  };
}