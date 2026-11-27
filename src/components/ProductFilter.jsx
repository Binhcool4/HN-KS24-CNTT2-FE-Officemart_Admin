export default function ProductFilter({
  searchText,
  onSearchChange,
  category,
  onCategoryChange,
  status,
  onStatusChange,
  categories = [],
}) {
  return (
    <div className="filter-bar">
      <input
        type="text"
        data-testid="search-input"
        className="filter-input"
        placeholder="Tìm theo tên hoặc SKU..."
        value={searchText}
        onChange={(e) => onSearchChange(e.target.value)}
        aria-label="Tìm theo tên hoặc SKU"
      />

      <select
        data-testid="category-filter"
        className="filter-select"
        value={category}
        onChange={(e) => onCategoryChange(e.target.value)}
        aria-label="Lọc theo danh mục"
      >
        <option value="">Tất cả</option>
        {categories.map((cat) => (
          <option key={cat.id} value={cat.id}>
            {cat.name}
          </option>
        ))}
      </select>

      <select
        data-testid="status-filter"
        className="filter-select"
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
        aria-label="Lọc theo trạng thái"
      >
        <option value="">Tất cả</option>
        <option value="active">Đang bán</option>
        <option value="inactive">Ngừng bán</option>
      </select>
    </div>
  );
}
