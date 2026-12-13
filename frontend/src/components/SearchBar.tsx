interface Props { filters: Record<string, string>; onChange: (k: string, v: string) => void; onSearch: () => void; }

export default function SearchBar({ filters, onChange, onSearch }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 mb-4">
      <input aria-label="Filter name" className="border p-2 rounded" placeholder="Name" value={filters.name || ""} onChange={(e) => onChange("name", e.target.value)} />
      <input aria-label="Filter venue" className="border p-2 rounded" placeholder="Venue" value={filters.venue || ""} onChange={(e) => onChange("venue", e.target.value)} />
      <select aria-label="Filter category" className="border p-2 rounded" value={filters.category || ""} onChange={(e) => onChange("category", e.target.value)}>
        <option value="">All categories</option>
        <option value="concert">concert</option>
        <option value="conference">conference</option>
        <option value="sports">sports</option>
        <option value="theatre">theatre</option>
      </select>
      <div className="flex gap-1">
        <input aria-label="Min price" className="border p-2 rounded w-1/2" placeholder="Min price" type="number" value={filters.minPrice || ""} onChange={(e) => onChange("minPrice", e.target.value)} />
        <input aria-label="Max price" className="border p-2 rounded w-1/2" placeholder="Max price" type="number" value={filters.maxPrice || ""} onChange={(e) => onChange("maxPrice", e.target.value)} />
      </div>
      <input aria-label="Start date" className="border p-2 rounded" type="date" value={filters.startDate || ""} onChange={(e) => onChange("startDate", e.target.value)} />
      <input aria-label="End date" className="border p-2 rounded" type="date" value={filters.endDate || ""} onChange={(e) => onChange("endDate", e.target.value)} />
      <button className="bg-blue-600 hover:bg-blue-700 text-white rounded p-2 col-span-1 sm:col-span-2 md:col-span-1" onClick={onSearch}>Search</button>
      <button className="border rounded p-2 col-span-1 sm:col-span-2 md:col-span-1 hover:bg-gray-50" onClick={() => { Object.keys(filters).forEach(k => onChange(k, "")); setTimeout(onSearch, 0); }} type="button">Clear</button>
    </div>
  );
}
