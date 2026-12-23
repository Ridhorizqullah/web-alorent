import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Camera, LogOut, MessageCircle, Package, Plus, Settings, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { formatRupiah, normalizeWaPhone } from '../../lib/format';

export default function Dashboard({ items = [], categories = [], inquiries = [], stats = {}, settings = {} }) {
    const { props } = usePage();
    const LIMIT_LISTS = [10, 25, 50, 100];
    const [tab, setTab] = useState('items');
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [itemPage, setItemPage] = useState(1);
    const [itemLimit, setItemLimit] = useState(10);
    const [inquirySearch, setInquirySearch] = useState('');
    const [inquiryStatusFilter, setInquiryStatusFilter] = useState('all');
    const [inquiryPage, setInquiryPage] = useState(1);
    const [inquiryLimit, setInquiryLimit] = useState(10);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);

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
        image: null,
    });

    const settingsForm = useForm({
        whatsapp_number: settings.whatsapp_number || '628139498943',
        business_name: settings.business_name || 'Alorent Camera & Equipment Rental',
        business_address: settings.business_address || '',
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

    const filteredInquiries = inquiries.filter((inq) => {
        if (inquiryStatusFilter !== 'all' && inq.status !== inquiryStatusFilter) {
            return false;
        }
        if (!inquirySearch.trim()) return true;
        const q = inquirySearch.toLowerCase();
        return (
            (inq.inquiry_code || '').toLowerCase().includes(q) ||
            (inq.customer_name || '').toLowerCase().includes(q) ||
            (inq.customer_phone || '').toLowerCase().includes(q)
        );
    });

    const totalItemPages = Math.max(1, Math.ceil(filteredItems.length / itemLimit));
    const safeItemPage = Math.min(itemPage, totalItemPages);
    const paginatedItems = filteredItems.slice(
        (safeItemPage - 1) * itemLimit,
        safeItemPage * itemLimit
    );

    const totalInquiryPages = Math.max(1, Math.ceil(filteredInquiries.length / inquiryLimit));
    const safeInquiryPage = Math.min(inquiryPage, totalInquiryPages);
    const paginatedInquiries = filteredInquiries.slice(
        (safeInquiryPage - 1) * inquiryLimit,
        safeInquiryPage * inquiryLimit
    );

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
            image: null,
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
            image: null,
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
        <div className="min-h-screen bg-brand-white text-brand-black flex flex-col lg:flex-row">
            <Head title="Panel Admin" />

            {/* Sidebar */}
            <aside className="lg:w-64 bg-brand-black text-brand-white p-5 flex flex-col justify-between shrink-0">
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <Link href="/" className="flex items-center gap-2">
                            <img src="/images/logo/alorent-white.png" alt="Alorent" className="h-8 w-auto" />
                        </Link>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-brand-orange text-white">ADMIN</span>
                    </div>

                    <nav className="space-y-1.5">
                        <button
                            type="button"
                            onClick={() => setTab('items')}
                            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-semibold cursor-pointer ${
                                tab === 'items' ? 'bg-brand-orange text-white' : 'text-brand-pastel hover:bg-white/10'
                            }`}
                        >
                            <Package className="w-4 h-4" /> Katalog Alat
                        </button>
                        <button
                            type="button"
                            onClick={() => setTab('inquiries')}
                            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-semibold cursor-pointer ${
                                tab === 'inquiries' ? 'bg-brand-orange text-white' : 'text-brand-pastel hover:bg-white/10'
                            }`}
                        >
                            <MessageCircle className="w-4 h-4" /> Riwayat Pesanan WA
                        </button>
                        <button
                            type="button"
                            onClick={() => setTab('settings')}
                            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-semibold cursor-pointer ${
                                tab === 'settings' ? 'bg-brand-orange text-white' : 'text-brand-pastel hover:bg-white/10'
                            }`}
                        >
                            <Settings className="w-4 h-4" /> Pengaturan WA
                        </button>
                    </nav>
                </div>

                <div className="pt-6 border-t border-white/10 space-y-2">
                    <Link href="/catalog" className="block text-xs text-brand-pastel hover:text-white">
                        Lihat Katalog Publik →
                    </Link>
                    <button
                        type="button"
                        onClick={() => router.post('/logout')}
                        className="inline-flex items-center gap-2 text-xs font-semibold text-brand-pastel hover:text-white cursor-pointer"
                    >
                        <LogOut className="w-3.5 h-3.5" /> Keluar
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-6 lg:p-8 space-y-6">
                {props?.flash?.success && (
                    <div className="p-3.5 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-semibold text-[#059669]">
                        {props.flash.success}
                    </div>
                )}

                {/* KPI Strip */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white border border-brand-pastel rounded-lg p-4">
                        <div className="text-xs font-medium text-brand-black/70">Total Unit Katalog</div>
                        <div className="text-2xl font-bold tabular-nums mt-1">{stats.total_items}</div>
                    </div>
                    <div className="bg-white border border-brand-pastel rounded-lg p-4">
                        <div className="text-xs font-medium text-brand-black/70">Tersedia</div>
                        <div className="text-2xl font-bold tabular-nums text-[#059669] mt-1">
                            {stats.available_items}
                        </div>
                    </div>
                    <div className="bg-white border border-brand-pastel rounded-lg p-4">
                        <div className="text-xs font-medium text-brand-black/70">Sedang Disewa</div>
                        <div className="text-2xl font-bold tabular-nums text-[#DC2626] mt-1">{stats.rented_items}</div>
                    </div>
                    <div className="bg-white border border-brand-pastel rounded-lg p-4">
                        <div className="text-xs font-medium text-brand-black/70">Total Pesanan WA</div>
                        <div className="text-2xl font-bold tabular-nums text-brand-orange mt-1">
                            {stats.total_inquiries}
                        </div>
                    </div>
                </div>

                {/* TAB 1: ITEMS */}
                {tab === 'items' && (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        setItemPage(1);
                                    }}
                                    placeholder="Cari nama atau kode barang..."
                                    className="h-10 px-3 text-sm bg-white border border-brand-pastel rounded-md w-64 focus:outline-none focus:border-brand-orange"
                                />
                                <select
                                    value={categoryFilter}
                                    onChange={(e) => {
                                        setCategoryFilter(e.target.value);
                                        setItemPage(1);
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
                                        setItemPage(1);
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
                                            setItemPage(1);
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
                            <button
                                type="button"
                                onClick={openCreateModal}
                                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-md bg-brand-orange hover:bg-brand-orange-hover text-white text-xs font-semibold cursor-pointer"
                            >
                                <Plus className="w-4 h-4" /> Tambah Alat Baru
                            </button>
                        </div>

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
                                            value={itemLimit}
                                            onChange={(e) => {
                                                setItemLimit(Number(e.target.value));
                                                setItemPage(1);
                                            }}
                                            className="h-8 px-2 text-xs font-semibold bg-white border border-brand-pastel rounded text-brand-black focus:outline-none focus:border-brand-orange cursor-pointer tabular-nums"
                                        >
                                            {LIMIT_LISTS.map((limit) => (
                                                <option key={limit} value={limit}>
                                                    {limit}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <span className="text-xs text-brand-black/70 tabular-nums">
                                        Menampilkan{' '}
                                        {filteredItems.length === 0 ? 0 : (safeItemPage - 1) * itemLimit + 1}–
                                        {Math.min(safeItemPage * itemLimit, filteredItems.length)} dari{' '}
                                        {filteredItems.length} unit
                                    </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        disabled={safeItemPage <= 1}
                                        onClick={() => setItemPage((p) => Math.max(1, p - 1))}
                                        className="h-8 px-2.5 rounded border border-brand-pastel bg-white text-xs font-semibold text-brand-black disabled:opacity-40 cursor-pointer"
                                    >
                                        Prev
                                    </button>
                                    {Array.from({ length: totalItemPages }, (_, idx) => idx + 1).map((pageNum) => (
                                        <button
                                            key={pageNum}
                                            type="button"
                                            onClick={() => setItemPage(pageNum)}
                                            className={`h-8 min-w-[32px] px-2 rounded text-xs font-semibold tabular-nums cursor-pointer ${
                                                pageNum === safeItemPage
                                                    ? 'bg-brand-orange text-white'
                                                    : 'bg-white border border-brand-pastel text-brand-black hover:border-brand-orange'
                                            }`}
                                        >
                                            {pageNum}
                                        </button>
                                    ))}
                                    <button
                                        type="button"
                                        disabled={safeItemPage >= totalItemPages}
                                        onClick={() => setItemPage((p) => Math.min(totalItemPages, p + 1))}
                                        className="h-8 px-2.5 rounded border border-brand-pastel bg-white text-xs font-semibold text-brand-black disabled:opacity-40 cursor-pointer"
                                    >
                                        Next
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 2: INQUIRIES */}
                {tab === 'inquiries' && (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <input
                                    type="text"
                                    value={inquirySearch}
                                    onChange={(e) => {
                                        setInquirySearch(e.target.value);
                                        setInquiryPage(1);
                                    }}
                                    placeholder="Cari kode, nama, atau no. WA..."
                                    className="h-10 px-3 text-sm bg-white border border-brand-pastel rounded-md w-64 focus:outline-none focus:border-brand-orange"
                                />
                                <select
                                    value={inquiryStatusFilter}
                                    onChange={(e) => {
                                        setInquiryStatusFilter(e.target.value);
                                        setInquiryPage(1);
                                    }}
                                    className="h-10 px-3 text-xs font-semibold bg-white border border-brand-pastel rounded-md text-brand-black focus:outline-none focus:border-brand-orange cursor-pointer"
                                >
                                    <option value="all">Semua Status</option>
                                    <option value="pending">Pending</option>
                                    <option value="contacted">Contacted</option>
                                    <option value="confirmed">Confirmed</option>
                                    <option value="completed">Completed</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                                {(inquirySearch || inquiryStatusFilter !== 'all') && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setInquirySearch('');
                                            setInquiryStatusFilter('all');
                                            setInquiryPage(1);
                                        }}
                                        className="h-10 px-3 rounded-md border border-brand-pastel bg-white text-xs font-semibold text-brand-orange hover:border-brand-orange cursor-pointer"
                                    >
                                        Reset
                                    </button>
                                )}
                            </div>
                            <span className="text-xs text-brand-black/65 tabular-nums">
                                {filteredInquiries.length} / {inquiries.length} pesanan
                            </span>
                        </div>

                        <div className="bg-white border border-brand-pastel rounded-lg overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-brand-white border-b border-brand-pastel text-[11px] font-bold uppercase tracking-wider text-brand-black/70">
                                    <th className="py-3 px-4">Kode</th>
                                    <th className="py-3 px-4">Pelanggan</th>
                                    <th className="py-3 px-4">Alat &amp; Durasi</th>
                                    <th className="py-3 px-4">Estimasi</th>
                                    <th className="py-3 px-4">Status</th>
                                    <th className="py-3 px-4 text-right">Follow Up</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-brand-pastel text-sm">
                                {paginatedInquiries.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="py-10 text-center text-xs text-brand-black/65">
                                            Belum ada pesanan WhatsApp yang sesuai filter.
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedInquiries.map((inq) => (
                                        <tr key={inq.id}>
                                            <td className="py-3 px-4 font-semibold text-xs tabular-nums">
                                                {inq.inquiry_code}
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="font-semibold text-xs">{inq.customer_name}</div>
                                                <div className="text-xs text-brand-black/65 tabular-nums">
                                                    +{inq.customer_phone}
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 text-xs">
                                                <div className="font-medium">
                                                    {inq.items?.map((i) => `${i.item_name_snapshot} (x${i.quantity})`).join(', ')}
                                                </div>
                                                <div className="text-brand-black/65 tabular-nums">
                                                    {inq.duration_days} hari
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 font-bold tabular-nums text-xs">
                                                {formatRupiah(inq.estimated_total)}
                                            </td>
                                            <td className="py-3 px-4">
                                                <select
                                                    value={inq.status}
                                                    onChange={(e) =>
                                                        router.patch(`/admin/inquiries/${inq.id}/status`, {
                                                            status: e.target.value,
                                                        })
                                                    }
                                                    className="h-8 px-2 text-xs font-semibold border border-brand-pastel rounded bg-brand-white"
                                                >
                                                    <option value="pending">Pending</option>
                                                    <option value="contacted">Contacted</option>
                                                    <option value="confirmed">Confirmed</option>
                                                    <option value="completed">Completed</option>
                                                    <option value="cancelled">Cancelled</option>
                                                </select>
                                            </td>
                                            <td className="py-3 px-4 text-right">
                                                <a
                                                    href={`https://wa.me/${normalizeWaPhone(inq.customer_phone)}?text=${encodeURIComponent(
                                                        `Halo ${inq.customer_name}, kami dari Admin Alorent menindaklanjuti pesanan ${inq.inquiry_code}.`
                                                    )}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#16A34A] text-white text-xs font-semibold"
                                                >
                                                    <MessageCircle className="w-3.5 h-3.5" /> Chat WA
                                                </a>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                        {filteredInquiries.length > 0 && (
                            <div className="bg-brand-white border-t border-brand-pastel px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                                <div className="flex flex-wrap items-center gap-3">
                                    <div className="flex items-center gap-2">
                                        <label htmlFor="inquiry-limit" className="text-xs font-semibold text-brand-black">
                                            Limit
                                        </label>
                                        <select
                                            id="inquiry-limit"
                                            value={inquiryLimit}
                                            onChange={(e) => {
                                                setInquiryLimit(Number(e.target.value));
                                                setInquiryPage(1);
                                            }}
                                            className="h-8 px-2 text-xs font-semibold bg-white border border-brand-pastel rounded text-brand-black focus:outline-none focus:border-brand-orange cursor-pointer tabular-nums"
                                        >
                                            {LIMIT_LISTS.map((limit) => (
                                                <option key={limit} value={limit}>
                                                    {limit}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <span className="text-xs text-brand-black/70 tabular-nums">
                                        Menampilkan {(safeInquiryPage - 1) * inquiryLimit + 1}–
                                        {Math.min(safeInquiryPage * inquiryLimit, filteredInquiries.length)} dari{' '}
                                        {filteredInquiries.length} pesanan
                                    </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        disabled={safeInquiryPage <= 1}
                                        onClick={() => setInquiryPage((p) => Math.max(1, p - 1))}
                                        className="h-8 px-2.5 rounded border border-brand-pastel bg-white text-xs font-semibold text-brand-black disabled:opacity-40 cursor-pointer"
                                    >
                                        Prev
                                    </button>
                                    {Array.from({ length: totalInquiryPages }, (_, idx) => idx + 1).map((pageNum) => (
                                        <button
                                            key={pageNum}
                                            type="button"
                                            onClick={() => setInquiryPage(pageNum)}
                                            className={`h-8 min-w-[32px] px-2 rounded text-xs font-semibold tabular-nums cursor-pointer ${
                                                pageNum === safeInquiryPage
                                                    ? 'bg-brand-orange text-white'
                                                    : 'bg-white border border-brand-pastel text-brand-black hover:border-brand-orange'
                                            }`}
                                        >
                                            {pageNum}
                                        </button>
                                    ))}
                                    <button
                                        type="button"
                                        disabled={safeInquiryPage >= totalInquiryPages}
                                        onClick={() => setInquiryPage((p) => Math.min(totalInquiryPages, p + 1))}
                                        className="h-8 px-2.5 rounded border border-brand-pastel bg-white text-xs font-semibold text-brand-black disabled:opacity-40 cursor-pointer"
                                    >
                                        Next
                                    </button>
                                </div>
                            </div>
                        )}
                        </div>
                    </div>
                )}

                {/* TAB 3: SETTINGS */}
                {tab === 'settings' && (
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            settingsForm.post('/admin/settings');
                        }}
                        className="bg-white border border-brand-pastel rounded-lg p-6 max-w-xl space-y-4"
                    >
                        <h2 className="text-base font-bold text-brand-black">Pengaturan WhatsApp Business</h2>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Nomor WA Admin (Format 628...)</label>
                            <input
                                type="text"
                                required
                                value={settingsForm.data.whatsapp_number}
                                onChange={(e) => settingsForm.setData('whatsapp_number', e.target.value)}
                                className="w-full h-10 px-3 text-sm bg-brand-white border border-brand-pastel rounded-md"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Nama Bisnis</label>
                            <input
                                type="text"
                                required
                                value={settingsForm.data.business_name}
                                onChange={(e) => settingsForm.setData('business_name', e.target.value)}
                                className="w-full h-10 px-3 text-sm bg-brand-white border border-brand-pastel rounded-md"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Alamat Studio</label>
                            <input
                                type="text"
                                value={settingsForm.data.business_address}
                                onChange={(e) => settingsForm.setData('business_address', e.target.value)}
                                className="w-full h-10 px-3 text-sm bg-brand-white border border-brand-pastel rounded-md"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={settingsForm.processing}
                            className="h-10 px-5 rounded-md bg-brand-orange hover:bg-brand-orange-hover text-white text-sm font-semibold cursor-pointer"
                        >
                            Simpan Pengaturan
                        </button>
                    </form>
                )}
            </main>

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

                        <div>
                            <label className="block text-xs font-semibold mb-1">Foto Alat</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => itemForm.setData('image', e.target.files[0])}
                                className="text-xs"
                            />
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
        </div>
    );
}
