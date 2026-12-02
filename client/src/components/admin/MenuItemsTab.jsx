import React, { useState } from 'react';
import {
  useMenuItems,
  useCreateMenuItem,
  useToggleMenuItemStatus,
  useDeleteMenuItem,
} from '../../hooks/useAdmin.js';
import { AlertCircleIcon, CheckIcon } from '../common/Icons.jsx';

export function MenuItemsTab() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [servingGrams, setServingGrams] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState(null);

  const { data: items, isLoading, error } = useMenuItems({ search: searchTerm || undefined });
  const createMutation = useCreateMenuItem();
  const toggleMutation = useToggleMenuItemStatus();
  const deleteMutation = useDeleteMenuItem();

  const handleCreate = async (e) => {
    e.preventDefault();
    setFeedbackMsg(null);
    try {
      await createMutation.mutateAsync({
        name,
        category: category || null,
        defaultServingGrams: servingGrams ? Number(servingGrams) : null,
      });
      setName('');
      setCategory('');
      setServingGrams('');
      setIsCreating(false);
      setFeedbackMsg({ type: 'success', text: `Menu item "${name}" created successfully.` });
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error?.message ||
        (err instanceof Error ? err.message : 'Failed to create item');
      setFeedbackMsg({ type: 'error', text: msg });
    }
  };

  const handleToggle = async (id, current) => {
    setFeedbackMsg(null);
    try {
      await toggleMutation.mutateAsync({ id, isAvailable: !current });
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error?.message ||
        (err instanceof Error ? err.message : 'Failed to toggle status');
      setFeedbackMsg({ type: 'error', text: msg });
    }
  };

  const handleDelete = async (id, itemName) => {
    setFeedbackMsg(null);
    if (!window.confirm(`Are you sure you want to delete "${itemName}"?`)) return;

    try {
      await deleteMutation.mutateAsync(id);
      setFeedbackMsg({ type: 'success', text: `"${itemName}" deleted.` });
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error?.message ||
        (err instanceof Error ? err.message : 'Cannot delete item');
      setFeedbackMsg({ type: 'error', text: msg });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-medium text-mess-ink">Menu Items Catalog</h2>
          <p className="text-sm text-mess-inkMuted">
            Master dish list used to construct daily menus
          </p>
        </div>
        {!isCreating && (
          <button
            onClick={() => setIsCreating(true)}
            className="h-9 rounded-lg bg-mess-accent px-4 text-sm font-medium text-mess-accentInk hover:bg-mess-accentHover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mess-accent/40 active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop self-start sm:self-auto"
          >
            + Add Menu Item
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

      {isCreating && (
        <div className="rounded-xl border border-mess-border bg-mess-surface p-6 shadow-[0_1px_2px_rgba(29,41,57,0.05)] animate-fadeIn">
          <h3 className="text-base font-medium text-mess-ink mb-4">Create New Catalog Dish</h3>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="dish-name" className="block text-xs font-medium text-mess-inkSecondary">
                  Dish Name *
                </label>
                <input
                  id="dish-name"
                  type="text"
                  placeholder="e.g. Paneer Butter Masala"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="mt-1 block w-full h-10 rounded-lg border border-mess-border bg-mess-bg/70 px-3 text-sm text-mess-ink placeholder:text-mess-inkMuted focus:bg-mess-surface focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15 transition-colors duration-150"
                />
              </div>
              <div>
                <label
                  htmlFor="dish-category"
                  className="block text-xs font-medium text-mess-inkSecondary"
                >
                  Category
                </label>
                <input
                  id="dish-category"
                  type="text"
                  placeholder="e.g. Main Course, Dessert, Dal"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 block w-full h-10 rounded-lg border border-mess-border bg-mess-bg/70 px-3 text-sm text-mess-ink placeholder:text-mess-inkMuted focus:bg-mess-surface focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15 transition-colors duration-150"
                />
              </div>
              <div>
                <label
                  htmlFor="dish-serving-grams"
                  className="block text-xs font-medium text-mess-inkSecondary"
                >
                  Standard Serving (grams)
                </label>
                <input
                  id="dish-serving-grams"
                  type="number"
                  min="1"
                  placeholder="150"
                  value={servingGrams}
                  onChange={(e) => setServingGrams(e.target.value ? Number(e.target.value) : '')}
                  className="mt-1 block w-full h-10 rounded-lg border border-mess-border bg-mess-bg/70 px-3 text-sm font-mono tabular-nums text-mess-ink placeholder:text-mess-inkMuted focus:bg-mess-surface focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15 transition-colors duration-150"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="h-9 rounded-lg bg-mess-accent px-4 text-sm font-medium text-mess-accentInk hover:bg-mess-accentHover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mess-accent/40 active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop disabled:opacity-50"
              >
                Create Item
              </button>
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="h-9 rounded-lg border border-mess-border bg-mess-surface px-4 text-sm font-medium text-mess-inkSecondary hover:bg-mess-raised hover:text-mess-ink transition-colors duration-150"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search & Filter */}
      <div className="flex items-center gap-4">
        <label htmlFor="catalog-search" className="sr-only">
          Search catalog
        </label>
        <input
          id="catalog-search"
          type="text"
          placeholder="Search catalog dishes by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full max-w-sm h-10 rounded-lg border border-mess-border bg-mess-surface px-3.5 text-sm text-mess-ink placeholder:text-mess-inkMuted focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15 transition-colors duration-150"
        />
      </div>

      {/* Items Table */}
      <div className="overflow-x-auto rounded-xl border border-mess-border bg-mess-surface shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
        {isLoading ? (
          <div className="divide-y divide-mess-border animate-pulse">
            <div className="h-10 bg-mess-raised/70" />
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex items-center justify-between px-6 py-4 gap-4">
                <div className="h-4 w-40 rounded bg-mess-raised" />
                <div className="h-4 w-24 rounded bg-mess-raised/70" />
                <div className="h-4 w-16 rounded bg-mess-raised/70" />
                <div className="h-5 w-20 rounded-md bg-mess-raised/70" />
                <div className="h-4 w-24 rounded bg-mess-raised/70" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-8 text-center text-sm text-mess-negative">Failed to load items.</div>
        ) : items && items.length > 0 ? (
          <table className="min-w-full divide-y divide-mess-border text-sm">
            <thead className="bg-mess-raised/70">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-mess-inkSecondary">
                  Dish Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-mess-inkSecondary">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-mess-inkSecondary">
                  Default Serving
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-mess-inkSecondary">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-mess-inkSecondary">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mess-border">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-mess-raised/35 transition-colors duration-150">
                  <td className="px-6 py-3.5 font-medium text-mess-ink">{item.name}</td>
                  <td className="px-6 py-3.5 text-mess-inkSecondary">{item.category || '—'}</td>
                  <td className="px-6 py-3.5 text-mess-inkSecondary font-mono tabular-nums">
                    {item.defaultServingGrams ? `${item.defaultServingGrams} g` : '—'}
                  </td>
                  <td className="px-6 py-3.5">
                    <span
                      className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${
                        item.isAvailable
                          ? 'bg-mess-positiveSoft text-mess-positiveText border-mess-positive/30'
                          : 'bg-mess-raised text-mess-inkMuted border-mess-border'
                      }`}
                    >
                      {item.isAvailable ? 'Available' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-right space-x-3 whitespace-nowrap">
                    <button
                      onClick={() => handleToggle(item.id, item.isAvailable)}
                      className="text-xs font-medium text-mess-accentText hover:text-mess-accentInk transition-colors"
                    >
                      {item.isAvailable ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      onClick={() => handleDelete(item.id, item.name)}
                      className="text-xs font-medium text-mess-negative hover:opacity-80 transition-opacity"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-8 text-center text-sm text-mess-inkMuted">
            No menu items found. Add one above.
          </div>
        )}
      </div>
    </div>
  );
}
