import React, { useState } from 'react';
import { Filter, Search } from 'lucide-react';

const SearchFilter = ({ searchTerm, onSearchChange, filters, onFilterChange, onClearFilters }) => {
  const [showFilters, setShowFilters] = useState(false);
  return (
    <div className="bg-white shadow-md rounded-lg p-4 mb-6">
      <div className="flex gap-3 mb-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input type="text" placeholder="Search shoes..." value={searchTerm} onChange={(e) => onSearchChange(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg" />
        </div>
        <button onClick={() => setShowFilters(!showFilters)} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center gap-2">
          <Filter className="w-5 h-5" />Filters
        </button>
      </div>
      {showFilters && (
        <div className="border-t pt-4 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Brand</label>
            <div className="flex flex-wrap gap-2">
              {['Nike', 'Adidas', 'Puma', 'New Balance', 'Vans', 'Salomon'].map(brand => (
                <button key={brand} onClick={() => onFilterChange('brand', brand)} className={`px-3 py-1 rounded-full text-sm ${filters.brand === brand ? 'bg-blue-500 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}>{brand}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Price Range: ${filters.maxPrice}</label>
            <input type="range" min="0" max="200" value={filters.maxPrice} onChange={(e) => onFilterChange('maxPrice', e.target.value)} className="w-full" />
          </div>
          <button onClick={onClearFilters} className="text-sm text-blue-600 hover:text-blue-700 font-medium">Clear All Filters</button>
        </div>
      )}
    </div>
  );
};

export default SearchFilter;
