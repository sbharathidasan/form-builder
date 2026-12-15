import { useState } from 'react'
import './App.css'
import FormHeader from './Components/FormHeader'
import FieldPalette from './Components/FieldPalette'
import FieldCard from './Components/FieldCard'
import { useFormBuilder } from './hooks/useFormBuilder'
function App() {
  const { formState, setFormMeta, addField, updateField } = useFormBuilder();
  return (
  <main className="min-h-screen bg-purple-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <FormHeader
          title={formState.title}
          description={formState.description}
          onChangeMeta={setFormMeta}
        />

        <FieldPalette onAddField={addField} />

        {formState.fields.map((field) => (
          <FieldCard
            key={field.id}
            field={field}
            onUpdateField={updateField}
          />
        ))}
      </div>
    </main>
  )
}

export default App
