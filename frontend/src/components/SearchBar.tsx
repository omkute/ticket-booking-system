import { useState } from "react";
import { Music, Presentation, Trophy, Drama, LayoutGrid, SlidersHorizontal, Search } from "lucide-react";
import { categories } from "../ui";

export type Filters = Record<string, string>;
const icons = [LayoutGrid, Music, Presentation, Trophy, Drama];

export default function SearchBar({ onSearch }: { onSearch: (query: Filters) => void }) {
  const [draft, setDraft] = useState<Filters>({});
  const [expanded, setExpanded] = useState(false);
  function field(key: string, label: string, type = "text") {
    return <label>{label}<input type={type} min={type === "number" ? 0 : undefined}
      step={type === "number" ? "0.01" : undefined} value={draft[key] || ""}
      onChange={e => setDraft({ ...draft, [key]: e.target.value })}/></label>;
  }
  return <form onSubmit={e => { e.preventDefault(); onSearch(draft); }}>
    <div className="search">
      <Search className="ml-3"/>
      <input aria-label="Filter name" placeholder="Search events by name" value={draft.name || ""}
        onChange={e => setDraft({ ...draft, name: e.target.value })}/>
      <button type="button" className="outline-btn" aria-label="Filters" aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}><SlidersHorizontal/><span className="hidden sm:inline">Filters</span></button>
      <button>Search</button>
    </div>
    <div hidden={!expanded}>
      <div className="grid grid-cols-2 gap-3 mt-4 lg:grid-cols-5 enter">
        {field("venue", "Venue")}{field("startDate", "Start date", "date")}{field("endDate", "End date", "date")}
        {field("minPrice", "Min price (₹)", "number")}{field("maxPrice", "Max price (₹)", "number")}
      </div>
    </div>
    <div className="chips">
      {["", ...categories].map((category, i) => {
        const Icon = icons[i];
        return <button type="button" key={category} aria-pressed={(draft.category || "") === category}
          onClick={() => { const query = { ...draft, category }; setDraft(query); onSearch(query); }}>
          <Icon/>{category ? category[0].toUpperCase() + category.slice(1) : "All events"}
        </button>;
      })}
      <button className="plain" type="button" onClick={() => { setDraft({}); onSearch({}); }}>Clear</button>
    </div>
  </form>;
}
