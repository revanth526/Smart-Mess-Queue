import React, { useState } from 'react';
import {
  useMenus,
  useCreateMenu,
  useDeleteMenu,
  useAddDish,
  useRemoveDish,
  useGenerateTimeSlots,
  useMenuItems,
} from '../../hooks/useAdmin.js';
import { MealType } from '@shared/types';
import { AlertCircleIcon, CheckIcon, CloseIcon } from '../common/Icons.jsx';

const extractErrorMessage = (err, fallback) => {
  return (
    err?.response?.data?.message ||
    err?.response?.data?.error?.message ||
    (err instanceof Error ? err.message : fallback)
  );
};

export function DailyMenuTab() {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [selectedMealType, setSelectedMealType] = useState('');

  const [isCreatingMenu, setIsCreatingMenu] = useState(false);
  const [newMenuDate, setNewMenuDate] = useState(todayStr);
  const [newMenuMealType, setNewMenuMealType] = useState(MealType.BREAKFAST);
  const [selectedItemIds, setSelectedItemIds] = useState([]);

  const [addingDishMenuId, setAddingDishMenuId] = useState(null);
  const [dishName, setDishName] = useState('');
  const [dishCategory, setDishCategory] = useState('');
  const [dishServingGrams, setDishServingGrams] = useState('');

  const [feedbackMsg, setFeedbackMsg] = useState(null);

  const { data: menus, isLoading: loadingMenus } = useMenus({
    date: selectedDate || undefined,
    mealType: selectedMealType || undefined,
  });

  const { data: catalogItems } = useMenuItems({ isAvailable: true });
  const createMenuMutation = useCreateMenu();
  const deleteMenuMutation = useDeleteMenu();
  const addDishMutation = useAddDish();
  const removeDishMutation = useRemoveDish();
  const generateSlotsMutation = useGenerateTimeSlots();

  const handleCreateMenu = async (e) => {
    e.preventDefault();
    setFeedbackMsg(null);
    try {
      const dishes = selectedItemIds
        .map((id) => {
          const item = catalogItems?.find((c) => c.id === id);
          return item
            ? {
                menuItemId: item.id,
                dishName: item.name,
                dishCategory: item.category,
                servingGrams: item.defaultServingGrams,
              }
            : null;
        })
        .filter((d) => d !== null);

      await createMenuMutation.mutateAsync({
        date: newMenuDate,
        mealType: newMenuMealType,
        dishes,
      });

      setIsCreatingMenu(false);
      setSelectedItemIds([]);
      setFeedbackMsg({
        type: 'success',
        text: `Menu created for ${newMenuMealType} on ${newMenuDate} with auto-generated slots.`,
      });
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to create menu');
      setFeedbackMsg({ type: 'error', text: msg });
    }
  };

  const handleDeleteMenu = async (menuId, info) => {
    setFeedbackMsg(null);
    if (!window.confirm(`Delete menu for ${info}? This will remove associated dishes and slots.`))
      return;

    try {
      await deleteMenuMutation.mutateAsync(menuId);
      setFeedbackMsg({ type: 'success', text: 'Menu deleted successfully.' });
    } catch (err) {
      const msg = extractErrorMessage(err, 'Cannot delete menu');
      setFeedbackMsg({ type: 'error', text: msg });
    }
  };

  const handleAddDish = async (e, menuId) => {
    e.preventDefault();
    setFeedbackMsg(null);
    try {
      await addDishMutation.mutateAsync({
        menuId,
        payload: {
          dishName,
          dishCategory: dishCategory || null,
          servingGrams: dishServingGrams ? Number(dishServingGrams) : null,
        },
      });
      setAddingDishMenuId(null);
      setDishName('');
      setDishCategory('');
      setDishServingGrams('');
      setFeedbackMsg({ type: 'success', text: `Dish "${dishName}" added to menu.` });
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to add dish');
      setFeedbackMsg({ type: 'error', text: msg });
    }
  };

  const handleRemoveDish = async (menuId, dishId, name) => {
    setFeedbackMsg(null);
    if (!window.confirm(`Remove "${name}" from this menu?`)) return;

    try {
      await removeDishMutation.mutateAsync({ menuId, dishId });
      setFeedbackMsg({ type: 'success', text: `Removed "${name}" from menu.` });
    } catch (err) {
      const msg = extractErrorMessage(err, 'Cannot remove dish');
      setFeedbackMsg({ type: 'error', text: msg });
    }
  };

  const handleGenerateSlots = async (menuId) => {
    setFeedbackMsg(null);
    try {
      await generateSlotsMutation.mutateAsync(menuId);
      setFeedbackMsg({ type: 'success', text: 'Time slots generated successfully.' });
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to generate time slots');
      setFeedbackMsg({ type: 'error', text: msg });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-medium text-mess-ink">Daily Menus & Time Slots</h2>
          <p className="text-sm text-mess-inkMuted">Plan menus and manage bookable dining slots</p>
        </div>
        {!isCreatingMenu && (
          <button
            onClick={() => setIsCreatingMenu(true)}
            className="h-9 rounded-lg bg-mess-accent px-4 text-sm font-medium text-mess-accentInk hover:bg-mess-accentHover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mess-accent/40 active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop self-start sm:self-auto"
          >
            + Create Daily Menu
          </button>
        )}
      </div>

      {feedbackMsg && (
        <div
          className={`flex items-start gap-2 rounded-lg p-3.5 text-sm border animate-fadeIn ${
            feedbackMsg.type === 'success'
              ? 'bg-mess-positiveSoft text-mess-positiveText border-mess-positive/30'
              : 'bg-red-50 text-mess-negative border-red-200'
          }`}
        >
          {feedbackMsg.type === 'success' ? (
            <CheckIcon size={16} className="mt-0.5 shrink-0" />
          ) : (
            <AlertCircleIcon size={16} className="mt-0.5 shrink-0" />
          )}
          <span>{feedbackMsg.text}</span>
        </div>
      )}

      {/* Create Menu Form */}
      {isCreatingMenu && (
        <div className="rounded-xl border border-mess-border bg-mess-surface p-6 shadow-[0_1px_2px_rgba(29,41,57,0.05)] animate-fadeIn">
          <h3 className="text-base font-medium text-mess-ink mb-4">Create Daily Menu</h3>
          <form onSubmit={handleCreateMenu} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="menu-date-input"
                  className="block text-xs font-medium text-mess-inkSecondary"
                >
                  Service Date
                </label>
                <input
                  id="menu-date-input"
                  type="date"
                  value={newMenuDate}
                  onChange={(e) => setNewMenuDate(e.target.value)}
                  required
                  className="mt-1 block w-full h-10 rounded-lg border border-mess-border bg-mess-bg/70 px-3 text-sm font-mono tabular-nums text-mess-ink focus:bg-mess-surface focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15 transition-colors duration-150"
                />
              </div>
              <div>
                <label
                  htmlFor="menu-meal-select"
                  className="block text-xs font-medium text-mess-inkSecondary"
                >
                  Meal Service
                </label>
                <select
                  id="menu-meal-select"
                  value={newMenuMealType}
                  onChange={(e) => setNewMenuMealType(e.target.value)}
                  className="mt-1 block w-full h-10 rounded-lg border border-mess-border bg-mess-bg/70 px-3 text-sm text-mess-ink focus:bg-mess-surface focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15 transition-colors duration-150"
                >
                  <option value={MealType.BREAKFAST}>Breakfast</option>
                  <option value={MealType.LUNCH}>Lunch</option>
                  <option value={MealType.DINNER}>Dinner</option>
                </select>
              </div>
            </div>

            {/* Select dishes from catalog */}
            <div>
              <span className="block text-xs font-medium text-mess-inkSecondary mb-2">
                Select Dishes from Catalog:
              </span>
              {catalogItems && catalogItems.length > 0 ? (
                <div className="grid grid-cols-2 gap-2.5 max-h-48 overflow-y-auto rounded-lg border border-mess-border bg-mess-bg/50 p-3 sm:grid-cols-3">
                  {catalogItems.map((item) => {
                    const checked = selectedItemIds.includes(item.id);
                    return (
                      <label
                        key={item.id}
                        className="flex items-center gap-2 text-xs text-mess-inkSecondary cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedItemIds([...selectedItemIds, item.id]);
                            } else {
                              setSelectedItemIds(selectedItemIds.filter((id) => id !== item.id));
                            }
                          }}
                          className="rounded border-mess-border text-mess-accent focus:ring-mess-accent accent-[#F28C28]"
                        />
                        <span>
                          {item.name} {item.category && `(${item.category})`}
                        </span>
                      </label>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-mess-inkMuted">
                  No catalog items available. You can add dishes manually later.
                </p>
              )}
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={createMenuMutation.isPending}
                className="h-9 rounded-lg bg-mess-accent px-4 text-sm font-medium text-mess-accentInk hover:bg-mess-accentHover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mess-accent/40 active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop disabled:opacity-50"
              >
                Create & Generate Slots
              </button>
              <button
                type="button"
                onClick={() => setIsCreatingMenu(false)}
                className="h-9 rounded-lg border border-mess-border bg-mess-surface px-4 text-sm font-medium text-mess-inkSecondary hover:bg-mess-raised hover:text-mess-ink transition-colors duration-150"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter by Date & Meal */}
      <div className="flex flex-wrap items-center gap-4 bg-mess-surface p-4 rounded-xl border border-mess-border shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
        <div>
          <label
            htmlFor="filter-date-input"
            className="block text-xs font-medium text-mess-inkSecondary"
          >
            Filter Date
          </label>
          <input
            id="filter-date-input"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="mt-1 h-9 rounded-lg border border-mess-border bg-mess-bg/70 px-3 text-sm font-mono tabular-nums text-mess-ink focus:bg-mess-surface focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15"
          />
        </div>
        <div>
          <label
            htmlFor="filter-meal-select"
            className="block text-xs font-medium text-mess-inkSecondary"
          >
            Meal Service
          </label>
          <select
            id="filter-meal-select"
            value={selectedMealType}
            onChange={(e) => setSelectedMealType(e.target.value)}
            className="mt-1 h-9 rounded-lg border border-mess-border bg-mess-bg/70 px-3 text-sm text-mess-ink focus:bg-mess-surface focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15"
          >
            <option value="">All Meals</option>
            <option value={MealType.BREAKFAST}>Breakfast</option>
            <option value={MealType.LUNCH}>Lunch</option>
            <option value={MealType.DINNER}>Dinner</option>
          </select>
        </div>
      </div>

      {/* Menus List */}
      {loadingMenus ? (
        <div className="space-y-4 animate-pulse">
          {[...Array(2)].map((_, i) => (
            <div
              key={i}
              className="rounded-xl border border-mess-border bg-mess-surface p-6 shadow-[0_1px_2px_rgba(29,41,57,0.05)] space-y-4"
            >
              <div className="flex items-center gap-3 border-b border-mess-border pb-4">
                <div className="h-6 w-24 rounded-md bg-mess-raised" />
                <div className="h-5 w-48 rounded bg-mess-raised" />
              </div>
              <div className="flex flex-wrap gap-2">
                <div className="h-7 w-28 rounded-md bg-mess-raised/70" />
                <div className="h-7 w-32 rounded-md bg-mess-raised/70" />
                <div className="h-7 w-24 rounded-md bg-mess-raised/70" />
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-6 pt-2">
                {[...Array(6)].map((__, j) => (
                  <div key={j} className="h-12 rounded-lg bg-mess-bg/70 border border-mess-border" />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : menus && menus.length > 0 ? (
        <div className="space-y-4">
          {menus.map((menu) => {
            const isAddingDish = addingDishMenuId === menu.id;

            return (
              <div
                key={menu.id}
                className="rounded-xl border border-mess-border bg-mess-surface p-6 shadow-[0_1px_2px_rgba(29,41,57,0.05)]"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-mess-border pb-4">
                  <div className="flex items-center gap-3">
                    <span className="rounded-md bg-mess-raised border border-mess-border px-2.5 py-1 text-xs font-medium text-mess-ink">
                      {menu.mealType}
                    </span>
                    <h3 className="text-base font-medium text-mess-ink">
                      {new Date(menu.date).toLocaleDateString(undefined, {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </h3>
                  </div>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => handleGenerateSlots(menu.id)}
                      disabled={generateSlotsMutation.isPending}
                      className="text-xs font-medium text-mess-accentText hover:text-mess-accentInk transition-colors"
                    >
                      Regenerate Slots
                    </button>
                    <button
                      onClick={() =>
                        handleDeleteMenu(
                          menu.id,
                          `${menu.mealType} on ${new Date(menu.date).toLocaleDateString()}`,
                        )
                      }
                      className="text-xs font-medium text-mess-negative hover:opacity-80 transition-opacity"
                    >
                      Delete Menu
                    </button>
                  </div>
                </div>

                {/* Dishes Section */}
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-medium text-mess-inkMuted">Dishes</h4>
                    {!isAddingDish && (
                      <button
                        onClick={() => setAddingDishMenuId(menu.id)}
                        className="text-xs font-medium text-mess-accentText hover:text-mess-accentInk transition-colors"
                      >
                        + Add Dish
                      </button>
                    )}
                  </div>

                  {isAddingDish && (
                    <form
                      onSubmit={(e) => handleAddDish(e, menu.id)}
                      className="mb-4 rounded-lg bg-mess-bg/70 border border-mess-border p-3 space-y-3"
                    >
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <input
                          type="text"
                          placeholder="Dish name *"
                          value={dishName}
                          onChange={(e) => setDishName(e.target.value)}
                          required
                          className="h-8 rounded-md border border-mess-border bg-mess-surface px-2.5 text-xs text-mess-ink focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15"
                        />
                        <input
                          type="text"
                          placeholder="Category (optional)"
                          value={dishCategory}
                          onChange={(e) => setDishCategory(e.target.value)}
                          className="h-8 rounded-md border border-mess-border bg-mess-surface px-2.5 text-xs text-mess-ink focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15"
                        />
                        <input
                          type="number"
                          placeholder="Serving grams (optional)"
                          value={dishServingGrams}
                          onChange={(e) =>
                            setDishServingGrams(e.target.value ? Number(e.target.value) : '')
                          }
                          className="h-8 rounded-md border border-mess-border bg-mess-surface px-2.5 text-xs font-mono tabular-nums text-mess-ink focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          disabled={addDishMutation.isPending}
                          className="h-7 rounded-md bg-mess-accent px-3 text-xs font-medium text-mess-accentInk hover:bg-mess-accentHover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mess-accent/40 transition-colors"
                        >
                          Save Dish
                        </button>
                        <button
                          type="button"
                          onClick={() => setAddingDishMenuId(null)}
                          className="h-7 rounded-md border border-mess-border bg-mess-surface px-3 text-xs font-medium text-mess-inkSecondary hover:bg-mess-raised transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  {menu.dishes && menu.dishes.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {menu.dishes.map((dish) => (
                        <div
                          key={dish.id}
                          className="inline-flex items-center gap-2 rounded-md border border-mess-border bg-mess-raised/60 px-2.5 py-1 text-xs text-mess-inkSecondary"
                        >
                          <span className="font-medium text-mess-ink">{dish.dishName}</span>
                          {dish.servingGrams && (
                            <span className="font-mono text-mess-inkMuted tabular-nums">
                              ({dish.servingGrams}g)
                            </span>
                          )}
                          <button
                            onClick={() => handleRemoveDish(menu.id, dish.id, dish.dishName)}
                            className="text-mess-inkMuted hover:text-mess-negative transition-colors"
                            title="Remove dish"
                            aria-label={`Remove ${dish.dishName}`}
                          >
                            <CloseIcon size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-mess-inkMuted">No dishes added yet.</p>
                  )}
                </div>

                {/* Time Slots Section */}
                <div className="mt-6 border-t border-mess-border pt-4">
                  <h4 className="text-xs font-medium text-mess-inkMuted mb-2.5">
                    Bookable Time Slots
                  </h4>
                  {menu.slots && menu.slots.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-6">
                      {menu.slots.map((slot) => {
                        const start = new Date(slot.startTime).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: false,
                        });
                        const end = new Date(slot.endTime).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: false,
                        });

                        return (
                          <div
                            key={slot.id}
                            className="rounded-lg border border-mess-border bg-mess-bg/60 p-2.5 text-center text-xs"
                          >
                            <span className="font-mono font-medium tabular-nums text-mess-ink">
                              {start} – {end}
                            </span>
                            <div className="mt-1 text-[11px] text-mess-inkMuted font-mono tabular-nums">
                              Cap: <span className="text-mess-ink">{slot.capacity}</span> · Booked:{' '}
                              <span className="text-mess-accentText font-medium">
                                {slot.currentBookings}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-mess-inkMuted">
                      No slots generated. Click &ldquo;Regenerate Slots&rdquo; above.
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-mess-border bg-mess-surface p-12 text-center text-sm text-mess-inkMuted">
          No menus found for the selected filter. Create one above.
        </div>
      )}
    </div>
  );
}
