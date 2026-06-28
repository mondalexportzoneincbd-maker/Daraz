import axios from 'axios';
import { useEffect, useState } from 'react';
const API_URL = import.meta.env.VITE_BACKEND_URL || import.meta.env.VITE_API_URL || 'http://localhost:4000';
const DynamicFilterSidebar = ({ category, subcategory, selected = {}, onChange }) => {
  const [filters, setFilters] = useState([]);
  useEffect(() => { axios.get(`${API_URL}/api/catalog/filters`, { params: { category, subcategory } }).then(({ data }) => setFilters(data.filters || [])); }, [category, subcategory]);
  const toggle = (key, value) => { const next = new Set(selected[key] || []); next.has(value) ? next.delete(value) : next.add(value); onChange?.({ ...selected, [key]: [...next] }); };
  return <aside className="space-y-4">{filters.map((filter) => <section key={filter._id} className="p-4 bg-white border rounded-xl"><h3 className="font-semibold">{filter.name}</h3><div className="mt-2 space-y-2">{filter.values.map((value) => <label key={value} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={(selected[filter.key] || []).includes(value)} onChange={() => toggle(filter.key, value)} />{String(value)}</label>)}</div></section>)}</aside>;
};
export default DynamicFilterSidebar;