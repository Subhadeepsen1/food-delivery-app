/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useCallback, useEffect, useMemo, useState } from "react";
import "./List.css";
import axios from "axios";
import { toast } from "react-toastify";

const CATEGORIES = [
  "All",
  "Salad",
  "Rolls",
  "Desserts",
  "Sandwich",
  "Cake",
  "Pure Veg",
  "Pasta",
  "Noodles",
];

const List = ({ url, token, onAuthError }) => {
  const [list, setList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [editingItem, setEditingItem] = useState(null);
  const [editImage, setEditImage] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const fetchList = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${url}/api/food/list`, { timeout: 25000 });
      if (response.data.success) {
        setList(response.data.data || []);
      } else {
        toast.error("Failed to load food list");
      }
    } catch (error) {
      toast.error("Could not connect to backend server");
    } finally {
      setIsLoading(false);
    }
  }, [url]);

  const removeFood = async (foodId) => {
    try {
      const response = await axios.post(
        `${url}/api/food/remove`,
        { id: foodId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.success) {
        toast.success(response.data.message);
        setConfirmDeleteId(null);
        await fetchList();
      } else {
        toast.error(response.data.message || "Error removing item");
      }
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        onAuthError?.();
      } else {
        toast.error(error.response?.data?.message || "Failed to remove item");
      }
    }
  };

  const openEditModal = (item) => {
    setEditingItem({
      _id: item._id,
      name: item.name,
      description: item.description,
      price: item.price,
      category: item.category === "Deserts" ? "Desserts" : item.category,
      image: item.image,
    });
    setEditImage(null);
  };

  const handleEditSave = async (e) => {
    e.preventDefault();
    if (!editingItem || isSaving) return;

    const formData = new FormData();
    formData.append("id", editingItem._id);
    formData.append("name", editingItem.name.trim());
    formData.append("description", editingItem.description.trim());
    formData.append("price", Number(editingItem.price));
    formData.append("category", editingItem.category);
    if (editImage) {
      formData.append("image", editImage);
    }

    setIsSaving(true);
    try {
      const response = await axios.post(`${url}/api/food/update`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data.success) {
        toast.success("Dish updated successfully");
        setEditingItem(null);
        setEditImage(null);
        await fetchList();
      } else {
        toast.error(response.data.message || "Failed to update dish");
      }
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        onAuthError?.();
      } else {
        toast.error(error.response?.data?.message || "Failed to update dish");
      }
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return list.filter((item) => {
      const normalizedCat = item.category === "Deserts" ? "Desserts" : item.category;
      const matchesCat = categoryFilter === "All" || normalizedCat === categoryFilter;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        item.name?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q)
      );
    });
  }, [list, search, categoryFilter]);

  return (
    <div className="list add flex-col">
      <div className="list-header">
        <div>
          <h2>All Food Items ({filteredList.length})</h2>
          <p className="list-subtitle">Manage menu dishes, prices, and descriptions</p>
        </div>
        <div className="list-filters">
          <input
            type="text"
            className="list-search-input"
            placeholder="Search dishes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="list-category-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <button type="button" className="list-refresh-btn" onClick={fetchList}>
            Refresh
          </button>
        </div>
      </div>

      <div className="list-table">
        <div className="list-table-format title">
          <b>Image</b>
          <b>Name</b>
          <b>Category</b>
          <b>Price</b>
          <b>Actions</b>
        </div>
        {isLoading ? (
          <div className="list-empty-state">Loading menu items...</div>
        ) : filteredList.length === 0 ? (
          <div className="list-empty-state">No food items match your filters.</div>
        ) : (
          filteredList.map((item) => (
            <div key={item._id} className="list-table-format">
              <img src={`${url}/images/${item.image}`} alt={item.name} />
              <div className="list-name-col">
                <p className="list-item-name">{item.name}</p>
                <span className="list-item-desc">{item.description}</span>
              </div>
              <p>{item.category}</p>
              <p className="list-item-price">${Number(item.price).toFixed(2)}</p>
              <div className="list-actions-col">
                <button
                  type="button"
                  className="edit-btn"
                  onClick={() => openEditModal(item)}
                >
                  Edit
                </button>
                {confirmDeleteId === item._id ? (
                  <div className="confirm-delete-group">
                    <button
                      type="button"
                      className="confirm-yes-btn"
                      onClick={() => removeFood(item._id)}
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      className="confirm-no-btn"
                      onClick={() => setConfirmDeleteId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="delete-btn"
                    onClick={() => setConfirmDeleteId(item._id)}
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {editingItem && (
        <div className="admin-modal-overlay" onClick={() => setEditingItem(null)}>
          <form
            className="admin-modal-card"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleEditSave}
          >
            <div className="admin-modal-header">
              <h3>Edit Food Item</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setEditingItem(null)}
              >
                ×
              </button>
            </div>

            <div className="edit-image-row">
              <img
                src={
                  editImage
                    ? URL.createObjectURL(editImage)
                    : `${url}/images/${editingItem.image}`
                }
                alt={editingItem.name}
              />
              <label className="edit-upload-label">
                Change Image
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => setEditImage(e.target.files[0] || null)}
                />
              </label>
            </div>

            <label>Name</label>
            <input
              type="text"
              value={editingItem.name}
              onChange={(e) =>
                setEditingItem((prev) => ({ ...prev, name: e.target.value }))
              }
              required
            />

            <label>Description</label>
            <textarea
              rows="3"
              value={editingItem.description}
              onChange={(e) =>
                setEditingItem((prev) => ({ ...prev, description: e.target.value }))
              }
              required
            />

            <div className="edit-row-two">
              <div>
                <label>Category</label>
                <select
                  value={editingItem.category}
                  onChange={(e) =>
                    setEditingItem((prev) => ({ ...prev, category: e.target.value }))
                  }
                >
                  {CATEGORIES.filter((c) => c !== "All").map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label>Price ($)</label>
                <input
                  type="number"
                  min="0.5"
                  step="0.01"
                  value={editingItem.price}
                  onChange={(e) =>
                    setEditingItem((prev) => ({ ...prev, price: e.target.value }))
                  }
                  required
                />
              </div>
            </div>

            <div className="admin-modal-actions">
              <button
                type="button"
                className="modal-cancel-btn"
                onClick={() => setEditingItem(null)}
              >
                Cancel
              </button>
              <button type="submit" className="modal-save-btn" disabled={isSaving}>
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default List;
