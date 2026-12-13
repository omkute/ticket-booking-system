interface Props { filters: Record<string, string>; onChange: (k: string, v: string) => void; onSearch: () => void; }

const inputCls = "w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200";

export default function SearchBar({ filters, onChange, onSearch }: Props) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
      <input aria-label="Filter name" className={inputCls} placeholder="Name" value={filters.name || ""} onChange={(e) => onChange("name", e.target.value)} />
      <input aria-label="Filter venue" className={inputCls} placeholder="Venue" value={filters.venue || ""} onChange={(e) => onChange("venue", e.target.value)} />
      <select aria-label="Filter category" className={inputCls} value={filters.category || ""} onChange={(e) => onChange("category", e.target.value)}>
        <option value="">All categories</option>
        <option value="concert">concert</option>
        <option value="conference">conference</option>
        <option value="sports">sports</option>
        <option value="theatre">theatre</option>
      </select>
      <div className="flex gap-2">
        <input aria-label="Min price" className={`${inputCls} w-1/2`} placeholder="Min price" type="number" value={filters.minPrice || ""} onChange={(e) => onChange("minPrice", e.target.value)} />
        <input aria-label="Max price" className={`${inputCls} w-1/2`} placeholder="Max price" type="number" value={filters.maxPrice || ""} onChange={(e) => onChange("maxPrice", e.target.value)} />
      </div>
      <input aria-label="Start date" className={inputCls} type="date" value={filters.startDate || ""} onChange={(e) => onChange("startDate", e.target.value)} />
      <input aria-label="End date" className={inputCls} type="date" value={filters.endDate || ""} onChange={(e) => onChange("endDate", e.target.value)} />
      <button
        className="rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-sm font-medium text-white shadow-md transition hover:from-indigo-700 hover:to-purple-700"
        onClick={onSearch}
      >
        Search
      </button>
      <button
        className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
        onClick={() => { Object.keys(filters).forEach(k => onChange(k, "")); setTimeout(onSearch, 0); }}
        type="button"
      >
        Clear
      </button>
    </div>
  );
}