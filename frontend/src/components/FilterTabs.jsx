const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'completed', label: 'Completed' },
]

function FilterTabs({ currentFilter, onFilterChange, counts }) {
  return (
    <div className="filter-tabs" role="tablist" aria-label="Filter tasks by status">
      {FILTERS.map((filter) => {
        const isActive = currentFilter === filter.id
        return (
          <button
            key={filter.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`filter-tab ${isActive ? 'active' : ''}`}
            onClick={() => onFilterChange(filter.id)}
          >
            <span>{filter.label}</span>
            <span className="tab-count">{counts[filter.id]}</span>
          </button>
        )
      })}
    </div>
  )
}

export default FilterTabs
