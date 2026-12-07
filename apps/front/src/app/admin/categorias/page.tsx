'use client';

import React, { useEffect, useState } from 'react';
import { fetcher } from '@/services/api';
import { Category } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/BadgeCard';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { Pagination } from '@/components/ui/Pagination';
import {
  CATEGORY_ICONS,
  CategoryIconKey,
  encodeCategoryIcon,
  isCustomCategoryImageUrl,
  parseCategoryIconKey,
} from '@/lib/categoryIcons';
import { Search, X } from 'lucide-react';

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatParentId, setNewCatParentId] = useState('');
  const [newCatIcon, setNewCatIcon] = useState<CategoryIconKey | ''>('');
  const [preservedCustomImage, setPreservedCustomImage] = useState<string | null>(null);

  const loadCategories = async () => {
    try {
      const data = await fetcher<Category[]>('/admin/categories', { requireAuth: true });
      setCategories(data);
    } catch (err: any) {
      setError(err.message || 'Error cargando categorías');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const openCreate = () => {
    setEditingCat(null);
    setNewCatName('');
    setNewCatDesc('');
    setNewCatParentId('');
    setNewCatIcon('');
    setPreservedCustomImage(null);
    setIsFormOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditingCat(cat);
    setNewCatName(cat.name);
    setNewCatDesc(cat.description || '');
    setNewCatParentId(cat.parentId || '');
    setNewCatIcon(parseCategoryIconKey(cat.imageUrl) || '');
    setPreservedCustomImage(isCustomCategoryImageUrl(cat.imageUrl) ? cat.imageUrl || null : null);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingCat(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const resolvedImageUrl = newCatIcon
        ? encodeCategoryIcon(newCatIcon)
        : preservedCustomImage;

      const body = JSON.stringify({
        name: newCatName,
        description: newCatDesc,
        parentId: newCatParentId || null,
        imageUrl: resolvedImageUrl,
      });

      if (editingCat) {
        // Edit existing
        await fetcher(`/admin/categories/${editingCat.id}`, {
          method: 'PUT',
          requireAuth: true,
          body,
        });
      } else {
        // Create new
        await fetcher('/admin/categories', {
          method: 'POST',
          requireAuth: true,
          body,
        });
      }

      closeForm();
      loadCategories();
    } catch (err: any) {
      alert(err.message || 'Error al guardar');
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await fetcher(`/admin/categories/${id}/status`, {
        method: 'PATCH',
        requireAuth: true,
        body: JSON.stringify({ status: newStatus }),
      });
      loadCategories();
    } catch (err: any) {
      alert(err.message || 'Error al cambiar estado');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Seguro que deseas eliminar esta categoría? Solo se podrá si no tiene productos activos.')) return;
    try {
      await fetcher(`/admin/categories/${id}`, { method: 'DELETE', requireAuth: true });
      loadCategories();
    } catch (err: any) {
      alert(err.message || 'Error al eliminar');
    }
  };

  if (loading) return <div className="p-8">Cargando...</div>;

  const filteredCategories = categories.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const matchName = c.name.toLowerCase().includes(q);
    const matchSlug = c.slug.toLowerCase().includes(q);
    const matchParent = c.parent?.name?.toLowerCase().includes(q);
    return matchName || matchSlug || matchParent;
  });

  const totalPages = Math.ceil(filteredCategories.length / pageSize);
  const paginatedCategories = filteredCategories.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <h1 className="text-3xl font-bold text-primary">Categorías</h1>
        <Button onClick={isFormOpen ? closeForm : openCreate}>
          {isFormOpen ? 'Cancelar' : '+ Nueva Categoría'}
        </Button>
      </div>

      {/* Buscador de categorías */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="relative min-w-[280px] max-w-md flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Buscar por nombre o slug..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-neutral-200 bg-white pl-10 pr-10 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setPage(1);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
              aria-label="Limpiar búsqueda"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {error && <div className="bg-red-50 text-red-600 p-4 mb-6 rounded">{error}</div>}

      {isFormOpen && (
        <form onSubmit={handleSubmit} className="bg-white p-6 border border-neutral-200 rounded-xl mb-8 max-w-2xl">
          <h2 className="text-lg font-bold mb-4 text-primary">
            {editingCat ? 'Editar Categoría' : 'Crear Categoría'}
          </h2>
          <div className="space-y-4">
            <Input label="Nombre *" required value={newCatName} onChange={(e) => setNewCatName(e.target.value)} />
            <Input label="Descripción" value={newCatDesc} onChange={(e) => setNewCatDesc(e.target.value)} />
            <Select
              label="Categoría Padre (Opcional)"
              value={newCatParentId}
              onChange={(e) => setNewCatParentId(e.target.value)}
            >
              <option value="">Ninguna (Categoría Principal)</option>
              {categories.map((c) =>
                c.id !== editingCat?.id ? (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ) : null
              )}
            </Select>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-neutral-700">Ícono (Opcional)</span>
                {(newCatIcon || preservedCustomImage) && (
                  <button
                    type="button"
                    onClick={() => {
                      setNewCatIcon('');
                      setPreservedCustomImage(null);
                    }}
                    className="text-xs font-medium text-neutral-500 hover:text-primary"
                  >
                    Quitar ícono
                  </button>
                )}
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2" role="radiogroup" aria-label="Seleccionar ícono de categoría">
                {CATEGORY_ICONS.map((entry) => {
                  const isSelected = newCatIcon === entry.key;
                  return (
                    <button
                      key={entry.key}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      title={entry.label}
                      onClick={() => {
                        setNewCatIcon(isSelected ? '' : entry.key);
                        setPreservedCustomImage(null);
                      }}
                      className={`flex flex-col items-center justify-center gap-1 rounded-lg border p-2 text-[11px] font-medium transition-colors ${
                        isSelected
                          ? 'border-primary bg-primary text-white'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400 hover:bg-neutral-50'
                      }`}
                    >
                      <CategoryIcon iconKey={entry.key} className="h-4 w-4" />
                      <span className="truncate w-full text-center">{entry.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <Button type="submit">{editingCat ? 'Actualizar Categoría' : 'Guardar Categoría'}</Button>
          </div>
        </form>
      )}

      <div className="bg-white border border-neutral-200 rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-neutral-50 border-b border-neutral-200">
            <tr>
              <th className="p-4 font-medium text-neutral-600">Nombre</th>
              <th className="p-4 font-medium text-neutral-600">Jerarquía</th>
              <th className="p-4 font-medium text-neutral-600">Estado</th>
              <th className="p-4 font-medium text-neutral-600">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {paginatedCategories.map((cat) => (
              <tr key={cat.id} className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50 transition-colors">
                <td className="p-4">
                  <div className="flex items-center gap-2.5">
                    {cat.imageUrl && (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 text-primary">
                        <CategoryIcon imageUrl={cat.imageUrl} className="h-4 w-4" />
                      </span>
                    )}
                    <div>
                      <span className="font-medium text-primary block">{cat.name}</span>
                      <span className="text-xs text-neutral-400">/{cat.slug}</span>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-sm text-neutral-600">
                  {cat.parent ? (
                    <span className="bg-neutral-100 px-2 py-1 rounded text-xs border border-neutral-200">
                      Hija de: <b>{cat.parent.name}</b>
                    </span>
                  ) : (
                    <span className="text-neutral-400 italic text-xs">Principal</span>
                  )}
                </td>
                <td className="p-4">
                  <Badge variant={cat.status === 'ACTIVE' ? 'success' : 'default'}>{cat.status}</Badge>
                </td>
                <td className="p-4 space-x-3">
                  <button onClick={() => openEdit(cat)} className="text-sm font-medium text-neutral-600 hover:text-neutral-800 transition-colors">
                    Editar
                  </button>
                  <button onClick={() => handleToggleStatus(cat.id, cat.status)} className="text-sm text-neutral-600 hover:text-neutral-800 transition-colors">
                    {cat.status === 'ACTIVE' ? 'Desactivar' : 'Activar'}
                  </button>
                  <button onClick={() => handleDelete(cat.id)} className="text-sm text-red-600 hover:text-red-800 transition-colors">
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
            {filteredCategories.length === 0 && (
              <tr>
                <td colSpan={4} className="p-8 text-center text-neutral-500">
                  {search ? `No se encontraron categorías para "${search}".` : 'No hay categorías registradas.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        totalItems={filteredCategories.length}
        pageSize={pageSize}
        onPageChange={setPage}
      />
    </div>
  );
}
