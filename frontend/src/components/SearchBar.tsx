import { motion } from "framer-motion";

interface Props { filters: Record<string, string>; onChange: (k: string, v: string) => void; onSearch: () => void; }

const categories = ["", "concert", "conference", "sports", "theatre"];

export default function SearchBar({ filters, onChange, onSearch }: Props) {
  const pill = "rounded-full border border-white/40 bg-white/70 backdrop-blur px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-violet-400";

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mb-6 rounded-3xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 p-1 shadow-lg"
    >
      <div className="rounded-[22px] bg-white/90 backdrop-blur p-4">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          {categories.map((c) => {
            const active = (filters.category || "") === c;
            return (
              <button
                key={c || "all"}
                type="button"
                onClick={() => onChange("category", c)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${active ? "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
              >
                {c ? c : "All"}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
          <input aria-label="Filter name" className={`${pill} w-full`} placeholder="Name" value={filters.name || ""} onChange={(e) => onChange("name", e.target.value)} />
          <input aria-label="Filter venue" className={`${pill} w-full`} placeholder="Venue" value={filters.venue || ""} onChange={(e) => onChange("venue", e.target.value)} />
          <select aria-label="Filter category" className={`${pill} w-full`} value={filters.category || ""} onChange={(e) => onChange("category", e.target.value)}>
            <option value="">All categories</option>
            <option value="concert">concert</option>
            <option value="conference">conference</option>
            <option value="sports">sports</option>
            <option value="theatre">theatre</option>
          </select>
          <div className="flex gap-1">
            <input aria-label="Min price" className={`${pill} w-1/2`} placeholder="Min price" type="number" value={filters.minPrice || ""} onChange={(e) => onChange("minPrice", e.target.value)} />
            <input aria-label="Max price" className={`${pill} w-1/2`} placeholder="Max price" type="number" value={filters.maxPrice || ""} onChange={(e) => onChange("maxPrice", e.target.value)} />
          </div>
          <input aria-label="Start date" className={`${pill} w-full`} type="date" value={filters.startDate || ""} onChange={(e) => onChange("startDate", e.target.value)} />
          <input aria-label="End date" className={`${pill} w-full`} type="date" value={filters.endDate || ""} onChange={(e) => onChange("endDate", e.target.value)} />
          <motion.button
            whileTap={{ scale: 0.96 }}
            className="bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:opacity-90 text-white rounded-full p-2 col-span-1 sm:col-span-2 md:col-span-1 font-medium shadow"
            onClick={onSearch}
          >
            Search
          </motion.button>
          <button
            className="border border-gray-200 rounded-full p-2 col-span-1 sm:col-span-2 md:col-span-1 hover:bg-gray-50 text-gray-700 font-medium"
            onClick={() => { Object.keys(filters).forEach(k => onChange(k, "")); setTimeout(onSearch, 0); }}
            type="button"
          >
            Clear
          </button>
        </div>
      </div>
    </motion.div>
  );
}
