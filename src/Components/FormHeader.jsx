function FormHeader({ title, description, onChangeMeta }){
    return (
        <section className="bg-white border border-gray-300 rounded-lg overflow-hidden mb-4">
      <div className="h-2.5 bg-purple-700" />
      <div className="p-6 flex flex-col gap-3">
        <input
          type="text"
          value={title}
          placeholder="Untitled Form"
          onChange={(e) => onChangeMeta("title", e.target.value)}
          className="w-full text-2xl font-medium text-gray-900 border-b border-transparent focus:border-purple-700 focus:outline-none py-1 bg-transparent"
        />
        <textarea
          rows={2}
          value={description}
          placeholder="Form description"
          onChange={(e) => onChangeMeta("description", e.target.value)}
          className="w-full text-sm text-gray-700 border-b border-transparent focus:border-purple-700 focus:outline-none py-1 bg-transparent resize-y"
        />
      </div>
    </section>
    );
}
export default FormHeader;