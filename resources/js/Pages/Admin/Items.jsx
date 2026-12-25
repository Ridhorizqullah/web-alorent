import { router, useForm } from '@inertiajs/react';
import { Camera, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import AdminLayout from '../../Layouts/AdminLayout';
import { formatRupiah } from '../../lib/format';

const LIMIT_LISTS = [10, 25, 50, 100];

export default function Items({ items = [], categories = [], stats = {} }) {
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [modalOpen, setModalOpen] = useState(false);
    const [categoryPanelOpen, setCategoryPanelOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);

    const categoryForm = useForm({ name: '', sort_order: '' });

    const itemForm = useForm({
        category_id: categories[0]?.id || '',
        item_code: '',
        name: '',
        unit: 'Pcs',
        daily_price: 50000,
        stock_qty: 1,
        description: '',
        specifications: '',
        is_available: true,
        is_new: false,
        discount_percent: '',
        image: null,
        gallery_images: [],
    });

    const filteredItems = items.filter((it) => {
        if (categoryFilter !== 'all' && String(it.category_id) !== String(categoryFilter)) {
            return false;
        }
        if (statusFilter === 'available' && !it.is_available) return false;
        if (statusFilter === 'rented' && it.is_available) return false;
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
            it.name.toLowerCase().includes(q) ||
            (it.item_code || '').toLowerCase().includes(q) ||
            (it.category?.name || '').toLowerCase().includes(q)
        );
    });

    const totalPages = Math.max(1, Math.ceil(filteredItems.length / limit));
    const safePage = Math.min(page, totalPages);
    const paginatedItems = filteredItems.slice((safePage - 1) * limit, safePage * limit);

    const openCreateModal = () => {
        setEditingItem(null);
        itemForm.setData({
            category_id: categories[0]?.id || '',
            item_code: '',
            name: '',
            unit: 'Pcs',
            daily_price: 50000,
            stock_qty: 1,
            description: '',
            specifications: '',
            is_available: true,
            is_new: false,
            discount_percent: '',
            image: null,
            gallery_images: [],
        });
        setModalOpen(true);
    };

    const openEditModal = (it) => {
        setEditingItem(it);
        itemForm.setData({
            category_id: it.category_id,
            item_code: it.item_code || '',
            name: it.name,
            unit: it.unit || 'Pcs',
            daily_price: it.daily_price,
            stock_qty: it.stock_qty,
            description: it.description || '',
            specifications: it.specifications || '',
            is_available: Boolean(it.is_available),
            is_new: Boolean(it.is_new),
            discount_percent: it.discount_percent ?? '',
            image: null,
            gallery_images: [],
        });
        setModalOpen(true);
    };

    const submitItem = (e) => {
        e.preventDefault();
        const url = editingItem ? `/admin/items/${editingItem.id}` : '/admin/items';
        itemForm.post(url, {
            forceFormData: true,
            onSuccess: () => setModalOpen(false),
        });
    };

    return (
        <AdminLayout title="Katalog Alat — Panel Admin" active="items" stats={stats}>
            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            placeholder="Cari nama atau kode barang..."
                            className="h-10 px-3 text-sm bg-white border border-brand-pastel rounded-md w-64 focus:outline-none focus:border-brand-orange"
                        />
                        <select
                            value={categoryFilter}
                            onChange={(e) => {
                                setCategoryFilter(e.target.value);
                                setPage(1);
                            }}
                            className="h-10 px-3 text-xs font-semibold bg-white border border-brand-pastel rounded-md text-brand-black focus:outline-none focus:border-brand-orange cursor-pointer"
                        >
                            <option value="all">Semua Kategori</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>
                        <select
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                setPage(1);
                            }}
                            className="h-10 px-3 text-xs font-semibold bg-white border border-brand-pastel rounded-md text-brand-black focus:outline-none focus:border-brand-orange cursor-pointer"
                        >
                            <option value="all">Semua Status</option>
                            <option value="available">Tersedia</option>
                            <option value="rented">Sedang Disewa</option>
                        </select>
                        {(search || categoryFilter !== 'all' || statusFilter !== 'all') && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('');
                                    setCategoryFilter('all');
                                    setStatusFilter('all');
                                    setPage(1);
                                }}
                                className="h-10 px-3 rounded-md border border-brand-pastel bg-white text-xs font-semibold text-brand-orange hover:border-brand-orange cursor-pointer"
                            >
                                Reset
                            </button>
                        )}
                        <span className="text-xs text-brand-black/65 tabular-nums">
                            {filteredItems.length} / {items.length} unit
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setCategoryPanelOpen((v) => !v)}
                            className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-md border border-brand-pastel bg-white hover:border-brand-orange text-brand-black text-xs font-semibold cursor-pointer"
                        >
                            Kelola Kategori ({categories.length})
                        </button>
                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-md bg-brand-orange hover:bg-brand-orange-hover text-white text-xs font-semibold cursor-pointer"
                        >
                            <Plus className="w-4 h-4" /> Tambah Alat Baru
                        </button>
                    </div>
                </div>

                {categoryPanelOpen && (
                    <div className="bg-white border border-brand-pastel rounded-lg p-4 space-y-3">
                        <div className="flex flex-wrap items-end gap-2">
                            <div className="flex-1 min-w-[200px]">
                                <label className="block text-xs font-semibold mb-1">Nama Kategori Baru</label>
                                <input
                                    type="text"
                                    value={categoryForm.data.name}
                                    onChange={(e) => categoryForm.setData('name', e.target.value)}
                                    placeholder="Contoh: Drone & FPV"
                                    className="w-full h-9 px-3 text-sm border border-brand-pastel rounded-md"
                                />
                            </div>
                            <div className="w-24">
                                <label className="block text-xs font-semibold mb-1">Urutan</label>
                                <input
                                    type="number"
                                    min={0}
                                    value={categoryForm.data.sort_order}
                                    onChange={(e) => categoryForm.setData('sort_order', e.target.value)}
                                    placeholder="0"
                                    className="w-full h-9 px-2.5 text-sm border border-brand-pastel rounded-md"
                                />
                            </div>
                            <button
                                type="button"
                                disabled={categoryForm.processing || !categoryForm.data.name.trim()}
                                onClick={() =>
                                    categoryForm.post('/admin/categories', {
                                        preserveScroll: true,
                                        onSuccess: () => categoryForm.reset(),
                                    })
                                }
                                className="h-9 px-4 rounded-md bg-brand-orange text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                            >
                                + Tambah Kategori
                            </button>
                        </div>
                        {categoryForm.errors.category && (
                            <p className="text-xs text-[#DC2626]">{categoryForm.errors.category}</p>
                        )}
                        <div className="flex flex-wrap gap-2 pt-1">
                            {categories.map((cat) => (
                                <span
                                    key={cat.id}
                                    className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-brand-white border border-brand-pastel text-xs font-medium"
                                >
                                    <span>
                                        {cat.name} ({cat.items_count ?? 0})
                                    </span>
                                    {(cat.items_count ?? 0) === 0 && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (confirm(`Hapus kategori ${cat.name}?`)) {
                                                    router.delete(`/admin/categories/${cat.id}`, { preserveScroll: true });
                                                }
                                            }}
                                            className="text-[#DC2626] hover:underline cursor-pointer"
                                            aria-label={`Hapus ${cat.name}`}
                                        >
                                            ×
                                        </button>
                                    )}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                <div className="bg-white border border-brand-pastel rounded-lg overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-brand-white border-b border-brand-pastel text-[11px] font-bold uppercase tracking-wider text-brand-black/70">
                                <th className="py-3 px-4">Alat</th>
                                <th className="py-3 px-4">Kategori</th>
                                <th className="py-3 px-4">Tarif/Hari</th>
                                <th className="py-3 px-4">Stok</th>
                                <th className="py-3 px-4">Status</th>
                                <th className="py-3 px-4 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-pastel text-sm">
                            {paginatedItems.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="py-10 text-center text-xs text-brand-black/65">
                                        Tidak ada alat yang sesuai filter.
                                    </td>
                                </tr>
                            ) : (
                                paginatedItems.map((it) => (
                                    <tr key={it.id} className="hover:bg-brand-white/70">
                                        <td className="py-3 px-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded bg-brand-white border border-brand-pastel flex items-center justify-center shrink-0 overflow-hidden">
                                                    {it.image_path ? (
                                                        <img
                                                            src={it.image_path}
                                                            alt={it.name}
                                                            className="w-full h-full object-contain p-1"
                                                        />
                                                    ) : (
                                                        <Camera className="w-4 h-4 text-brand-black/35" />
                                                    )}
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-brand-black">{it.name}</div>
                                                    <div className="text-xs text-brand-black/60 tabular-nums">
                                                        {it.item_code || '-'}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-3 px-4 text-xs">{it.category?.name}</td>
                                        <td className="py-3 px-4 font-semibold tabular-nums">
                                            {formatRupiah(it.daily_price)}
                                        </td>
                                        <td className="py-3 px-4 text-xs tabular-nums">
                                            {it.stock_qty} {it.unit}
                                        </td>
                                        <td className="py-3 px-4">
                                            <button
                                                type="button"
                                                onClick={() => router.patch(`/admin/items/${it.id}/toggle`)}
                                                className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                                                    it.is_available
                                                        ? 'bg-[#ECFDF5] text-[#059669]'
                                                        : 'bg-[#FEF2F2] text-[#DC2626]'
                                                }`}
                                            >
                                                {it.is_available ? 'Tersedia' : 'Disewa'}
                                            </button>
                                        </td>
                                        <td className="py-3 px-4 text-right space-x-2">
                                            <button
                                                type="button"
                                                onClick={() => openEditModal(it)}
                                                className="px-2.5 py-1 rounded border border-brand-pastel text-xs font-semibold hover:border-brand-orange cursor-pointer"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (confirm(`Hapus ${it.name}?`)) {
                                                        router.delete(`/admin/items/${it.id}`);
                                                    }
                                                }}
                                                className="p-1.5 rounded text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer align-middle"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>

                    {/* Card Footer Pagination */}
                    <div className="bg-brand-white border-t border-brand-pastel px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="flex items-center gap-2">
                                <label htmlFor="item-limit" className="text-xs font-semibold text-brand-black">
                                    Limit
                                </label>
                                <select
                                    id="item-limit"
                                    value={limit}
                                    onChange={(e) => {
                                        setLimit(Number(e.target.value));
                                        setPage(1);
                                    }}
                                    className="h-8 px-2 text-xs font-semibold bg-white border border-brand-pastel rounded text-brand-black focus:outline-none focus:border-brand-orange cursor-pointer tabular-nums"
                                >
                                    {LIMIT_LISTS.map((val) => (
                                        <option key={val} value={val}>
                                            {val}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <span className="text-xs text-brand-black/70 tabular-nums">
                                Menampilkan {filteredItems.length === 0 ? 0 : (safePage - 1) * limit + 1}–
                                {Math.min(safePage * limit, filteredItems.length)} dari {filteredItems.length} unit
                            </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                disabled={safePage <= 1}
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                className="h-8 px-2.5 rounded border border-brand-pastel bg-white text-xs font-semibold text-brand-black disabled:opacity-40 cursor-pointer"
                            >
                                Prev
                            </button>
                            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                                <button
                                    key={pageNum}
                                    type="button"
                                    onClick={() => setPage(pageNum)}
                                    className={`h-8 min-w-[32px] px-2 rounded text-xs font-semibold tabular-nums cursor-pointer ${
                                        pageNum === safePage
                                            ? 'bg-brand-orange text-white'
                                            : 'bg-white border border-brand-pastel text-brand-black hover:border-brand-orange'
                                    }`}
                                >
                                    {pageNum}
                                </button>
                            ))}
                            <button
                                type="button"
                                disabled={safePage >= totalPages}
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                className="h-8 px-2.5 rounded border border-brand-pastel bg-white text-xs font-semibold text-brand-black disabled:opacity-40 cursor-pointer"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Add/Edit Item */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <form
                        onSubmit={submitItem}
                        className="bg-white border border-brand-pastel rounded-lg w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-bold">{editingItem ? 'Edit Alat' : 'Tambah Alat Baru'}</h3>
                            <button type="button" onClick={() => setModalOpen(false)} className="cursor-pointer">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {Object.keys(itemForm.errors).length > 0 && (
                            <div className="p-2.5 rounded bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#DC2626]">
                                {Object.values(itemForm.errors)[0]}
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold mb-1">Kategori</label>
                                <select
                                    value={itemForm.data.category_id}
                                    onChange={(e) => itemForm.setData('category_id', e.target.value)}
                                    className="w-full h-9 px-2 text-sm border border-brand-pastel rounded"
                                >
                                    {categories.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1">Kode Barang</label>
                                <input
                                    type="text"
                                    value={itemForm.data.item_code}
                                    onChange={(e) => itemForm.setData('item_code', e.target.value)}
                                    className="w-full h-9 px-2.5 text-sm border border-brand-pastel rounded"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold mb-1">Nama Alat *</label>
                            <input
                                type="text"
                                required
                                value={itemForm.data.name}
                                onChange={(e) => itemForm.setData('name', e.target.value)}
                                className="w-full h-9 px-2.5 text-sm border border-brand-pastel rounded"
                            />
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                            <div>
                                <label className="block text-xs font-semibold mb-1">Tarif/Hari *</label>
                                <input
                                    type="number"
                                    required
                                    value={itemForm.data.daily_price}
                                    onChange={(e) => itemForm.setData('daily_price', e.target.value)}
                                    className="w-full h-9 px-2.5 text-sm border border-brand-pastel rounded"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1">Stok *</label>
                                <input
                                    type="number"
                                    required
                                    min={1}
                                    value={itemForm.data.stock_qty}
                                    onChange={(e) => itemForm.setData('stock_qty', e.target.value)}
                                    className="w-full h-9 px-2.5 text-sm border border-brand-pastel rounded"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1">Satuan</label>
                                <input
                                    type="text"
                                    required
                                    value={itemForm.data.unit}
                                    onChange={(e) => itemForm.setData('unit', e.target.value)}
                                    className="w-full h-9 px-2.5 text-sm border border-brand-pastel rounded"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 items-center">
                            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={Boolean(itemForm.data.is_new)}
                                    onChange={(e) => itemForm.setData('is_new', e.target.checked)}
                                />
                                <span>Tandai Badge NEW</span>
                            </label>
                            <div>
                                <label className="block text-xs font-semibold mb-1">Diskon Promo (%)</label>
                                <input
                                    type="number"
                                    min={0}
                                    max={90}
                                    value={itemForm.data.discount_percent}
                                    onChange={(e) => itemForm.setData('discount_percent', e.target.value)}
                                    placeholder="0"
                                    className="w-full h-9 px-2.5 text-sm border border-brand-pastel rounded"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold mb-1">Foto Utama Alat</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => itemForm.setData('image', e.target.files[0])}
                                className="text-xs"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold mb-1">
                                Upload Foto Galeri Deskripsi (bisa pilih beberapa)
                            </label>
                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={(e) => itemForm.setData('gallery_images', Array.from(e.target.files || []))}
                                className="text-xs"
                            />
                            {editingItem?.images?.length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-2">
                                    {editingItem.images.map((img) => (
                                        <div key={img.id} className="relative w-14 h-14 rounded border border-brand-pastel overflow-hidden">
                                            <img src={img.image_path} alt="" className="w-full h-full object-cover" />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    router.delete(`/admin/item-images/${img.id}`, {
                                                        preserveScroll: true,
                                                        onSuccess: () =>
                                                            setEditingItem((prev) =>
                                                                prev
                                                                    ? {
                                                                          ...prev,
                                                                          images: prev.images.filter(
                                                                              (i) => i.id !== img.id
                                                                          ),
                                                                      }
                                                                    : prev
                                                            ),
                                                    })
                                                }
                                                className="absolute top-0 right-0 bg-[#DC2626] text-white text-[10px] px-1 cursor-pointer"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-semibold mb-1">Deskripsi</label>
                            <textarea
                                rows={2}
                                value={itemForm.data.description}
                                onChange={(e) => itemForm.setData('description', e.target.value)}
                                className="w-full p-2 text-sm border border-brand-pastel rounded"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold mb-1">Spesifikasi (per baris)</label>
                            <textarea
                                rows={3}
                                value={itemForm.data.specifications}
                                onChange={(e) => itemForm.setData('specifications', e.target.value)}
                                className="w-full p-2 text-sm border border-brand-pastel rounded"
                            />
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="h-9 px-4 rounded border border-brand-pastel text-xs font-semibold cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={itemForm.processing}
                                className="h-9 px-4 rounded bg-brand-orange text-white text-xs font-semibold cursor-pointer"
                            >
                                {itemForm.processing ? 'Menyimpan...' : 'Simpan'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </AdminLayout>
    );
}
