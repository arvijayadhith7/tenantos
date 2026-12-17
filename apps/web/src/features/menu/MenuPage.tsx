import { useMemo, useState, type FormEvent } from "react";
import { EmptyState } from "../../components/ui/EmptyState";
import { Modal } from "../../components/ui/Modal";
import { ROLE_PERMISSION_MATRIX } from "../../services/mockData";
import type { MenuCategory, MenuItem, RestaurantTenant, RoleName, VegType } from "../../types";
import { menuItemSchema } from "../../validations/schemas";

interface MenuPageProps {
  activeRestaurant: RestaurantTenant;
  categories: MenuCategory[];
  menuItems: MenuItem[];
  currentUserRole: RoleName;
  onAddCategory: (cat: MenuCategory) => void;
  onCreateItem: (item: MenuItem) => void;
  onUpdateItem: (item: MenuItem) => void;
  onDeleteItem: (itemId: string) => void;
  onNotify: (tone: "success" | "error" | "info", title: string, desc?: string) => void;
}

export function MenuPage({
  activeRestaurant,
  categories,
  menuItems,
  currentUserRole,
  onAddCategory,
  onCreateItem,
  onUpdateItem,
  onDeleteItem,
  onNotify,
}: MenuPageProps) {
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [vegFilter, setVegFilter] = useState<"All" | VegType>("All");

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [catName, setCatName] = useState("");

  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MenuItem | null>(null);

  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState(180);
  const [vegType, setVegType] = useState<VegType>("Veg");
  const [imageUrl, setImageUrl] = useState("");
  const [error, setError] = useState("");

  const perms = ROLE_PERMISSION_MATRIX[currentUserRole];
  const canCreate = perms.includes("menu:create");
  const canEdit = perms.includes("menu:edit");
  const canDelete = perms.includes("menu:delete");

  const scopedCategories = useMemo(
    () => categories.filter((c) => c.tenantId === activeRestaurant.id),
    [categories, activeRestaurant.id]
  );

  const scopedItems = useMemo(() => {
    return menuItems
      .filter((i) => i.tenantId === activeRestaurant.id)
      .filter((i) => {
        const matchCat = catFilter === "All" || i.categoryId === catFilter;
        const matchVeg = vegFilter === "All" || i.vegType === vegFilter;
        const q = search.trim().toLowerCase();
        const matchSearch = !q || i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q);
        return matchCat && matchVeg && matchSearch;
      });
  }, [menuItems, activeRestaurant.id, catFilter, vegFilter, search]);

  function openCreateItem() {
    setEditItem(null);
    setName("");
    setCategoryId(scopedCategories[0]?.id ?? "");
    setDescription("");
    setPrice(180);
    setVegType("Veg");
    setImageUrl("");
    setError("");
    setItemModalOpen(true);
  }

  function openEditItem(item: MenuItem) {
    setEditItem(item);
    setName(item.name);
    setCategoryId(item.categoryId);
    setDescription(item.description);
    setPrice(item.price);
    setVegType(item.vegType);
    setImageUrl(item.imageUrl ?? "");
    setError("");
    setItemModalOpen(true);
  }

  function handleSaveCategory(e: FormEvent) {
    e.preventDefault();
    if (catName.trim().length < 2) return;
    onAddCategory({
      id: `cat_${Date.now()}`,
      tenantId: activeRestaurant.id,
      name: catName.trim(),
    });
    onNotify("success", "Category added", catName.trim());
    setCatName("");
    setCatModalOpen(false);
  }

  function handleSaveItem(e: FormEvent) {
    e.preventDefault();
    const parsed = menuItemSchema.safeParse({
      name,
      categoryId,
      description,
      price,
      vegType,
      imageUrl,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check menu item details");
      return;
    }

    if (editItem) {
      onUpdateItem({ ...editItem, ...parsed.data });
      onNotify("success", "Menu item updated", parsed.data.name);
    } else {
      onCreateItem({
        id: `m_${Date.now()}`,
        tenantId: activeRestaurant.id,
        ...parsed.data,
        available: true,
        soldCount: 0,
      });
      onNotify("success", "Menu item added", parsed.data.name);
    }
    setItemModalOpen(false);
  }

  return (
    <div>
      <div className="greeting-row">
        <div>
          <h1 className="greeting-title">Menu Management</h1>
          <p className="greeting-sub">
            Categories, pricing, Veg/Non-Veg classification, and availability for{" "}
            <strong>{activeRestaurant.name}</strong>
          </p>
        </div>
        {canCreate ? (
          <div style={{ display: "flex", gap: "8px" }}>
            <button type="button" className="btn-light-pill" onClick={() => setCatModalOpen(true)}>
              + Add Category
            </button>
            <button type="button" className="btn-dark-pill" onClick={openCreateItem}>
              + Add Menu Item
            </button>
          </div>
        ) : null}
      </div>

      <div className="card">
        <div className="card-header" style={{ flexWrap: "wrap" }}>
          <h2 className="card-title">Dishes ({scopedItems.length})</h2>
          <div className="table-controls" style={{ flexWrap: "wrap" }}>
            <input
              className="search-input"
              placeholder="Search dishes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="filter-select"
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              {scopedCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              className="filter-select"
              value={vegFilter}
              onChange={(e) => setVegFilter(e.target.value as "All" | VegType)}
            >
              <option value="All">All Types</option>
              <option value="Veg">Veg</option>
              <option value="Non-Veg">Non-Veg</option>
            </select>
          </div>
        </div>

        {scopedItems.length === 0 ? (
          <EmptyState
            title="No menu items found"
            description="Add dishes or adjust your filters."
          />
        ) : (
          <div className="table-scroll">
            <table className="activity-table">
              <thead>
                <tr>
                  <th>Dish</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th>Price</th>
                  <th>Availability</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {scopedItems.map((item) => {
                  const catNameLabel =
                    scopedCategories.find((c) => c.id === item.categoryId)?.name ?? "General";
                  return (
                    <tr key={item.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{item.name}</div>
                        <div className="card-sub">{item.description}</div>
                      </td>
                      <td>{catNameLabel}</td>
                      <td>
                        <span
                          className={`veg-indicator ${item.vegType === "Non-Veg" ? "nonveg" : ""}`}
                          style={{ marginRight: "6px" }}
                        />
                        {item.vegType}
                      </td>
                      <td style={{ fontWeight: 600 }}>
                        {activeRestaurant.currencySymbol}
                        {item.price.toFixed(2)}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn-light-pill"
                          style={{ padding: "4px 10px", fontSize: "11.5px" }}
                          disabled={!canEdit}
                          onClick={() => {
                            onUpdateItem({ ...item, available: !item.available });
                            onNotify(
                              "info",
                              "Availability updated",
                              `${item.name} is now ${!item.available ? "Available" : "Unavailable"}.`
                            );
                          }}
                        >
                          <span className={item.available ? "status-text-active" : "status-text-inactive"}>
                            {item.available ? "Available" : "Unavailable"}
                          </span>
                        </button>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: "6px" }}>
                          {canEdit ? (
                            <button
                              type="button"
                              className="btn-light-pill"
                              style={{ padding: "5px 10px", fontSize: "12px" }}
                              onClick={() => openEditItem(item)}
                            >
                              Edit
                            </button>
                          ) : null}
                          {canDelete ? (
                            <button
                              type="button"
                              className="btn-danger-pill"
                              onClick={() => setDeleteTarget(item)}
                            >
                              Delete
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Category Modal */}
      <Modal open={catModalOpen} title="Add Menu Category" onClose={() => setCatModalOpen(false)}>
        <form onSubmit={handleSaveCategory}>
          <div className="field">
            <label>Category Name</label>
            <input
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="Desserts"
            />
          </div>
          <button type="submit" className="auth-submit">
            Create Category
          </button>
        </form>
      </Modal>

      {/* Add/Edit Dish Modal */}
      <Modal
        open={itemModalOpen}
        title={editItem ? "Edit Menu Item" : "Add Menu Item"}
        onClose={() => setItemModalOpen(false)}
      >
        {error ? <div className="auth-error">{error}</div> : null}
        <form onSubmit={handleSaveItem}>
          <div className="field">
            <label>Dish Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Masala Dosa" />
          </div>
          <div className="grid-2">
            <div className="field">
              <label>Category</label>
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                {scopedCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Price ({activeRestaurant.currencySymbol})</label>
              <input type="number" min={1} value={price} onChange={(e) => setPrice(Number(e.target.value))} />
            </div>
          </div>
          <div className="grid-2">
            <div className="field">
              <label>Classification</label>
              <select value={vegType} onChange={(e) => setVegType(e.target.value as VegType)}>
                <option value="Veg">Veg</option>
                <option value="Non-Veg">Non-Veg</option>
              </select>
            </div>
            <div className="field">
              <label>Image URL (optional)</label>
              <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." />
            </div>
          </div>
          <div className="field">
            <label>Description</label>
            <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <button type="submit" className="auth-submit">
            {editItem ? "Save Dish" : "Add Dish"}
          </button>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        open={Boolean(deleteTarget)}
        title="Delete Menu Item"
        onClose={() => setDeleteTarget(null)}
      >
        {deleteTarget ? (
          <div>
            <p style={{ fontSize: "13.5px", marginTop: 0 }}>
              Delete <strong>{deleteTarget.name}</strong> from {activeRestaurant.name}&apos;s menu?
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button type="button" className="btn-light-pill" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn-danger-pill"
                style={{ padding: "10px 16px" }}
                onClick={() => {
                  onDeleteItem(deleteTarget.id);
                  onNotify("success", "Dish deleted", deleteTarget.name);
                  setDeleteTarget(null);
                }}
              >
                Confirm Delete
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
