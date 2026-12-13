interface Props { filters: Record<string, string>; onChange: (k: string, v: string) => void; onSearch: () => void; }

export default function SearchBar({ filters, onChange, onSearch }: Props) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
      <input className="border p-2 rounded" placeholder="Name" value={filters.name || ""} onChange={(e) => onChange("name", e.target.value)} />
      <input className="border p-2 rounded" placeholder="Venue" value={filters.venue || ""} onChange={(e) => onChange("venue", e.target.value)} />
      <select className="border p-2 rounded" value={filters.category || ""} onChange={(e) => onChange("category", e.target.value)}>
        <option value="">All categories</option>
        <option value="concert">concert</option>
        <option value="conference">conference</option>
        <option value="sports">sports</option>
        <option value="theatre">theatre</option>
      </select>
      <div className="flex gap-1">
        <input className="border p-2 rounded w-1/2" placeholder="Min price" type="number" value={filters.minPrice || ""} onChange={(e) => onChange("minPrice", e.target.value)} />
        <input className="border p-2 rounded w-1/2" placeholder="Max price" type="number" value={filters.maxPrice || ""} onChange={(e) => onChange("maxPrice", e.target.value)} />
      </div>
      <input className="border p-2 rounded" type="date" value={filters.startDate || ""} onChange={(e) => onChange("startDate", e.target.value)} />
      <input className="border p-2 rounded" type="date" value={filters.endDate || ""} onChange={(e) => onChange("endDate", e.target.value)} />
      <button className="bg-blue-600 text-white rounded p-2 col-span-2 md:col-span-1" onClick={onSearch}>Search</button>
    </div>
  );
}
