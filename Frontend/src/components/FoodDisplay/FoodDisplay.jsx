/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useContext, useMemo, useState } from 'react';
import './FoodDisplay.css';
import { StoreContext } from '../../Context/StoreContext';
import FoodItem from '../FoodItem/FoodItem';

const normalizeCategory = (cat) => {
    const c = (cat || "").trim().toLowerCase();
    if (c === "deserts") return "desserts";
    return c;
};

const FoodDisplay = ({ category }) => {
    const {
        food_list,
        isLoadingFoods,
        foodError,
        fetchFoodList,
        searchQuery,
        setSearchQuery,
    } = useContext(StoreContext);

    const [sortBy, setSortBy] = useState("default");

    const filteredFoods = useMemo(() => {
        const normalizedTarget = normalizeCategory(category);
        const q = searchQuery.trim().toLowerCase();

        const list = food_list.filter((item) => {
            const matchesCategory =
                category === "All" || normalizeCategory(item.category) === normalizedTarget;

            if (!matchesCategory) return false;
            if (!q) return true;

            return (
                item.name?.toLowerCase().includes(q) ||
                item.description?.toLowerCase().includes(q) ||
                item.category?.toLowerCase().includes(q)
            );
        });

        if (sortBy === "price-asc") {
            return [...list].sort((a, b) => a.price - b.price);
        }
        if (sortBy === "price-desc") {
            return [...list].sort((a, b) => b.price - a.price);
        }
        return list;
    }, [food_list, category, searchQuery, sortBy]);

    return (
        <div className='food-display' id='food-display'>
            <div className="food-display-header">
                <div>
                    <h2>Top dishes near you</h2>
                    {(category !== "All" || searchQuery.trim()) && (
                        <p className="food-filter-meta">
                            Showing {filteredFoods.length} dish{filteredFoods.length === 1 ? "" : "es"}
                            {category !== "All" ? ` in ${category}` : ""}
                            {searchQuery.trim() ? ` matching "${searchQuery.trim()}"` : ""}
                        </p>
                    )}
                </div>

                <div className="food-display-controls">
                    {searchQuery.trim() && (
                        <button
                            type="button"
                            className="clear-search-btn"
                            onClick={() => setSearchQuery("")}
                        >
                            Clear Search
                        </button>
                    )}
                    <select
                        className="food-sort-select"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        aria-label="Sort dishes"
                    >
                        <option value="default">Sort: Recommended</option>
                        <option value="price-asc">Price: Low to High</option>
                        <option value="price-desc">Price: High to Low</option>
                    </select>
                </div>
            </div>

            {isLoadingFoods ? (
                <div className="food-display-list">
                    {Array.from({ length: 8 }).map((_, idx) => (
                        <div key={idx} className="food-skeleton-card">
                            <div className="skeleton-img" />
                            <div className="skeleton-line short" />
                            <div className="skeleton-line" />
                            <div className="skeleton-line price" />
                        </div>
                    ))}
                </div>
            ) : foodError ? (
                <div className="food-state-banner error">
                    <p>{foodError}</p>
                    <button type="button" onClick={fetchFoodList}>
                        Retry Loading Menu
                    </button>
                </div>
            ) : filteredFoods.length === 0 ? (
                <div className="food-state-banner">
                    <p>No dishes found matching your current filter.</p>
                    {searchQuery.trim() && (
                        <button type="button" onClick={() => setSearchQuery("")}>
                            Clear Search
                        </button>
                    )}
                </div>
            ) : (
                <div className="food-display-list">
                    {filteredFoods.map((item) => (
                        <FoodItem
                            key={item._id}
                            id={item._id}
                            name={item.name}
                            description={item.description}
                            price={item.price}
                            image={item.image}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default FoodDisplay;
