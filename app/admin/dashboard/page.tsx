'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export interface Product {
  id: number;
  name: string;
  category: string;
  originalPrice: number;
  discountPrice: number;
  sizes: string[];
  description: string;
  image: string;
  whatsappMessage: string;
  additionalImages?: string[];
  inStock?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface StorageStatus {
  mode: 'jsonbin' | 'supabase' | 'local_file';
  configured: boolean;
  label: string;
  details: string;
}

const AVAILABLE_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];

const STANDARD_CATEGORIES = [
  'oversized tshirts',
  'premium polos',
  'streetwear hoodies',
  'old money shirts',
  'graphic tees',
  'acid wash tees',
  'sweatshirts',
  'bottoms & cargos',
  'accessories',
];

const FALLBACK_IMAGE = '/images/products/carpenters-oversized-tee-black.jpg';

export default function AdminDashboardPage() {
  const router = useRouter();

  // Data states
  const [products, setProducts] = useState<Product[]>([]);
  const [storageStatus, setStorageStatus] = useState<StorageStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [adminUser, setAdminUser] = useState<string>('Priyansh');

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStockFilter, setSelectedStockFilter] = useState('all');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteCandidate, setDeleteCandidate] = useState<Product | null>(null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('oversized tshirts');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [formOriginalPrice, setFormOriginalPrice] = useState('799');
  const [formDiscountPrice, setFormDiscountPrice] = useState('449');
  const [formSizes, setFormSizes] = useState<string[]>(['M', 'L']);
  const [formInStock, setFormInStock] = useState(true);
  const [formImage, setFormImage] = useState('');
  const [formAdditionalImages, setFormAdditionalImages] = useState<string[]>(['']);
  const [formDescription, setFormDescription] = useState('');
  const [formWhatsappMessage, setFormWhatsappMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Notification toast
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // 1. Fetch initial products & session
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/products', { cache: 'no-store' });
      if (res.status === 401) {
        router.push('/admin/login');
        return;
      }
      const data = await res.json();
      if (data.products && Array.isArray(data.products)) {
        setProducts(data.products);
      }
      if (data.storage) {
        setStorageStatus(data.storage);
      }
    } catch (err: any) {
      showToast('Failed to load products from server.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchSession = async () => {
    try {
      const res = await fetch('/api/admin/session');
      if (res.ok) {
        const data = await res.json();
        if (data.user) setAdminUser(data.user);
      }
    } catch {
      // Ignored
    }
  };

  useEffect(() => {
    fetchSession();
    fetchProducts();
  }, []);

  // 2. Filtered products list
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      // Search filter
      const matchesSearch =
        !searchQuery.trim() ||
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        String(product.id) === searchQuery.trim();

      // Category filter
      const matchesCategory =
        selectedCategory === 'all' || product.category.toLowerCase() === selectedCategory.toLowerCase();

      // Stock filter
      const isProductInStock = product.inStock !== false;
      const matchesStock =
        selectedStockFilter === 'all' ||
        (selectedStockFilter === 'in_stock' && isProductInStock) ||
        (selectedStockFilter === 'out_of_stock' && !isProductInStock);

      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [products, searchQuery, selectedCategory, selectedStockFilter]);

  // Derived categories
  const allCategories = useMemo(() => {
    const set = new Set<string>(STANDARD_CATEGORIES);
    products.forEach((p) => {
      if (p.category) set.add(p.category.toLowerCase());
    });
    return Array.from(set);
  }, [products]);

  // Metrics
  const metrics = useMemo(() => {
    const total = products.length;
    const inStock = products.filter((p) => p.inStock !== false).length;
    const outOfStock = total - inStock;
    return { total, inStock, outOfStock, categoriesCount: allCategories.length };
  }, [products, allCategories]);

  // 3. Modal open / close handlers
  const openAddModal = () => {
    setEditingProduct(null);
    setFormName('');
    setFormCategory('oversized tshirts');
    setIsCustomCategory(false);
    setCustomCategoryInput('');
    setFormOriginalPrice('799');
    setFormDiscountPrice('449');
    setFormSizes(['M', 'L', 'XL']);
    setFormInStock(true);
    setFormImage('');
    setFormAdditionalImages(['']);
    setFormDescription(
      'Heavyweight 240 GSM pure combed cotton oversized streetwear drape with drop-shoulder tailoring.'
    );
    setFormWhatsappMessage('');
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormName(product.name);
    setFormCategory(product.category);
    setIsCustomCategory(false);
    setCustomCategoryInput('');
    setFormOriginalPrice(String(product.originalPrice));
    setFormDiscountPrice(String(product.discountPrice));
    setFormSizes(product.sizes || ['M', 'L']);
    setFormInStock(product.inStock !== false);
    setFormImage(product.image);
    setFormAdditionalImages(
      product.additionalImages && product.additionalImages.length > 0
        ? [...product.additionalImages]
        : ['']
    );
    setFormDescription(product.description || '');
    setFormWhatsappMessage(product.whatsappMessage || '');
    setFormError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
    setIsCustomCategory(false);
    setCustomCategoryInput('');
    setFormError(null);
  };

  // 4. Form size toggle
  const toggleSize = (size: string) => {
    if (formSizes.includes(size)) {
      if (formSizes.length === 1) {
        setFormError('Product must have at least one size.');
        return;
      }
      setFormSizes(formSizes.filter((s) => s !== size));
    } else {
      setFormSizes([...formSizes, size]);
    }
  };

  // 5. Additional image array helper
  const handleAdditionalImageChange = (index: number, value: string) => {
    const updated = [...formAdditionalImages];
    updated[index] = value;
    setFormAdditionalImages(updated);
  };

  const addAdditionalImageField = () => {
    setFormAdditionalImages([...formAdditionalImages, '']);
  };

  const removeAdditionalImageField = (index: number) => {
    const updated = formAdditionalImages.filter((_, idx) => idx !== index);
    setFormAdditionalImages(updated.length > 0 ? updated : ['']);
  };

  // 6. Save Product (Add or Edit)
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formName.trim()) {
      setFormError('Product name is required.');
      return;
    }

    const origPrice = Number(formOriginalPrice);
    const discPrice = Number(formDiscountPrice);

    if (Number.isNaN(origPrice) || origPrice < 0) {
      setFormError('Original price (MRP) must be a positive number.');
      return;
    }

    if (Number.isNaN(discPrice) || discPrice < 0) {
      setFormError('Sale price must be a positive number.');
      return;
    }

    if (formSizes.length === 0) {
      setFormError('Please select at least one available size.');
      return;
    }

    if (!formImage.trim()) {
      setFormError('Primary image URL is required.');
      return;
    }

    const finalCategory = isCustomCategory
      ? customCategoryInput.trim().toLowerCase()
      : formCategory.trim().toLowerCase();

    if (!finalCategory) {
      setFormError('Category is required. Please choose or type a category name.');
      return;
    }

    setSaving(true);

    const cleanAdditionalImages = formAdditionalImages
      .map((u) => u.trim())
      .filter((u) => u.length > 0);

    const payload = {
      name: formName.trim(),
      category: finalCategory,
      originalPrice: origPrice,
      discountPrice: discPrice,
      sizes: formSizes,
      inStock: formInStock,
      image: formImage.trim(),
      additionalImages: cleanAdditionalImages,
      description: formDescription.trim(),
      whatsappMessage:
        formWhatsappMessage.trim() ||
        `Hi, I want to order ${formName.trim()} from DRAVON WEAR.`,
    };

    try {
      if (editingProduct) {
        // UPDATE
        const res = await fetch(`/api/admin/products/${editingProduct.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await res.json();
        if (!res.ok) {
          setFormError(data.error || 'Failed to update product.');
          setSaving(false);
          return;
        }

        setProducts((prev) =>
          prev.map((p) => (p.id === editingProduct.id ? data.product : p))
        );
        showToast(`✓ "${data.product.name}" updated successfully.`);
      } else {
        // CREATE
        const res = await fetch('/api/admin/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await res.json();
        if (!res.ok) {
          setFormError(data.error || 'Failed to create product.');
          setSaving(false);
          return;
        }

        setProducts((prev) => [data.product, ...prev]);
        showToast(`✓ "${data.product.name}" created and published!`);
      }

      closeModal();
    } catch {
      setFormError('Network error while saving product.');
    } finally {
      setSaving(false);
    }
  };

  // 7. Quick Toggle Stock
  const handleToggleStock = async (product: Product) => {
    const nextStatus = product.inStock === false;
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inStock: nextStatus }),
      });

      if (!res.ok) {
        showToast('Failed to update stock status.', 'error');
        return;
      }

      const data = await res.json();
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? data.product : p))
      );
      showToast(
        `✓ ${product.name} is now ${nextStatus ? 'In Stock' : 'Out of Stock'}.`
      );
    } catch {
      showToast('Network error updating stock.', 'error');
    }
  };

  // 8. Delete Product
  const handleDeleteProduct = async () => {
    if (!deleteCandidate) return;
    setSaving(true);

    try {
      const res = await fetch(`/api/admin/products/${deleteCandidate.id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        showToast('Failed to delete product.', 'error');
        setSaving(false);
        return;
      }

      setProducts((prev) => prev.filter((p) => p.id !== deleteCandidate.id));
      showToast(`✓ Product #${deleteCandidate.id} removed.`);
      setDeleteCandidate(null);
    } catch {
      showToast('Network error deleting product.', 'error');
    } finally {
      setSaving(false);
    }
  };

  // 9. Logout
  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
      router.push('/admin/login');
      router.refresh();
    } catch {
      router.push('/admin/login');
    }
  };

  return (
    <div className="min-h-screen bg-[#0c0d10] text-[#f2f1ed] selection:bg-[#9bb8ff] selection:text-[#0c0d10]">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-6 right-6 z-50 rounded-2xl px-5 py-3.5 text-xs font-semibold tracking-wider uppercase shadow-2xl flex items-center gap-3 animate-bounce-subtle border ${
            toast.type === 'error'
              ? 'bg-rose-950/90 text-rose-200 border-rose-500/40'
              : 'bg-[#12141a]/95 text-[#9bb8ff] border-[#9bb8ff]/50'
          }`}
        >
          <span>{toast.message}</span>
        </div>
      )}

      {/* TOP NAVBAR */}
      <header className="sticky top-0 z-40 bg-[#0c0d10]/90 backdrop-blur-xl border-b border-[rgba(242,241,237,0.1)] px-4 sm:px-8 py-4">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/admin/dashboard" className="flex items-center gap-2.5 group">
              <span className="font-display font-black text-2xl tracking-[0.04em] uppercase text-[#f2f1ed] group-hover:text-[#9bb8ff] transition-colors">
                DRAVON WEAR
              </span>
              <span className="bg-[#9bb8ff]/15 text-[#9bb8ff] border border-[#9bb8ff]/30 text-[10px] font-extrabold uppercase tracking-[0.16em] px-2.5 py-0.5 rounded-full">
                ADMIN CONSOLE
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <span className="hidden sm:inline-flex items-center gap-2 text-xs text-[#8b93a1]">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Logged in as <strong className="text-[#f2f1ed]">{adminUser}</strong>
            </span>

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(242,241,237,0.18)] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#8b93a1] transition hover:border-[#f2f1ed] hover:text-[#f2f1ed]"
            >
              <span>View Store</span>
              <span className="text-[10px]">↗</span>
            </Link>

            <Link
              href="/admin/gallery"
              className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[rgba(242,241,237,0.18)] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#8b93a1] transition hover:border-[#9bb8ff] hover:text-[#9bb8ff]"
            >
              Gallery Manager
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full bg-rose-500/15 border border-rose-500/30 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-rose-300 transition hover:bg-rose-500 hover:text-white"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* HEADER & ADD BUTTON */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.3em] text-[#9bb8ff] font-bold">
              Catalog Management
            </p>
            <h1 className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tight text-[#f2f1ed]">
              Products & Inventory
            </h1>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#f2f1ed] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#0c0d10] transition-all hover:bg-[#9bb8ff] hover:shadow-[0_0_20px_rgba(155,184,255,0.4)]"
          >
            <span className="text-base font-normal">+</span>
            <span>Add New Product</span>
          </button>
        </div>

        {/* METRICS STRIP */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="rounded-[22px] border border-[rgba(242,241,237,0.1)] bg-[#12141a] p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8b93a1]">Total Products</p>
            <p className="font-display font-black text-3xl sm:text-4xl text-[#f2f1ed] mt-1">{metrics.total}</p>
          </div>
          <div className="rounded-[22px] border border-emerald-500/20 bg-emerald-500/5 p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-400">In Stock</p>
            <p className="font-display font-black text-3xl sm:text-4xl text-emerald-300 mt-1">{metrics.inStock}</p>
          </div>
          <div className="rounded-[22px] border border-rose-500/20 bg-rose-500/5 p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-rose-400">Out of Stock</p>
            <p className="font-display font-black text-3xl sm:text-4xl text-rose-300 mt-1">{metrics.outOfStock}</p>
          </div>
          <div className="rounded-[22px] border border-[rgba(242,241,237,0.1)] bg-[#12141a] p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#9bb8ff]">Categories</p>
            <p className="font-display font-black text-3xl sm:text-4xl text-[#9bb8ff] mt-1">{metrics.categoriesCount}</p>
          </div>
        </div>

        {/* STORAGE STATUS BANNER */}
        {storageStatus && (
          <div className="rounded-2xl border border-[rgba(242,241,237,0.12)] bg-[#12141a]/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <span className={`h-2.5 w-2.5 rounded-full ${storageStatus.configured ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'bg-amber-400'}`} />
              <span className="font-bold text-[#f2f1ed]">{storageStatus.label}:</span>
              <span className="text-[#8b93a1]">{storageStatus.details}</span>
            </div>
            {!storageStatus.configured && (
              <span className="text-[11px] text-[#9bb8ff]">
                Tip: Add JSONBIN_BIN_ID to .env.local for zero-cost cloud persistence.
              </span>
            )}
          </div>
        )}

        {/* FILTERS & SEARCH ROW */}
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products by title, description, or #ID..."
              className="w-full rounded-2xl border border-[rgba(242,241,237,0.14)] bg-[#12141a] px-4 py-3 text-xs text-[#f2f1ed] placeholder-[#5a6270] focus:border-[#9bb8ff] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#8b93a1] hover:text-white"
              >
                ✕
              </button>
            )}
          </div>

          {/* Category & Stock Dropdowns */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Category Select */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-2xl border border-[rgba(242,241,237,0.14)] bg-[#12141a] px-4 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#c9ccd3] focus:border-[#9bb8ff] focus:outline-none"
            >
              <option value="all">All Categories</option>
              {allCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {/* Stock Select */}
            <select
              value={selectedStockFilter}
              onChange={(e) => setSelectedStockFilter(e.target.value)}
              className="rounded-2xl border border-[rgba(242,241,237,0.14)] bg-[#12141a] px-4 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#c9ccd3] focus:border-[#9bb8ff] focus:outline-none"
            >
              <option value="all">All Stock Status</option>
              <option value="in_stock">In Stock Only</option>
              <option value="out_of_stock">Out of Stock Only</option>
            </select>
          </div>
        </div>

        {/* PRODUCTS LIST TABLE / CARDS */}
        {loading ? (
          <div className="py-20 text-center space-y-3">
            <div className="inline-block animate-spin h-8 w-8 rounded-full border-2 border-[#9bb8ff] border-t-transparent" />
            <p className="text-xs uppercase tracking-widest text-[#8b93a1]">Loading Catalog...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-[28px] border border-dashed border-[rgba(242,241,237,0.15)] p-12 text-center space-y-4">
            <p className="font-display font-bold text-2xl uppercase text-[#f2f1ed]">No products found</p>
            <p className="text-sm text-[#8b93a1] max-w-sm mx-auto">
              No products match your search or filter criteria. Add a product or reset your filters.
            </p>
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 rounded-full bg-[#f2f1ed] px-6 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#0c0d10]"
            >
              + Create Product
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-[28px] border border-[rgba(242,241,237,0.12)] bg-[#12141a]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[rgba(242,241,237,0.1)] bg-[#0c0d10]/60 text-[11px] font-bold uppercase tracking-[0.16em] text-[#8b93a1]">
                  <tr>
                    <th className="py-4 px-6">Product</th>
                    <th className="py-4 px-6">Category</th>
                    <th className="py-4 px-6">Pricing</th>
                    <th className="py-4 px-6">Available Sizes</th>
                    <th className="py-4 px-6">Availability</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(242,241,237,0.06)]">
                  {filteredProducts.map((product) => {
                    const isInStock = product.inStock !== false;
                    return (
                      <tr
                        key={product.id}
                        className="transition-colors hover:bg-white/[0.02]"
                      >
                        {/* Product Thumbnail & Name */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-4">
                            <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#0c0d10]">
                              <img
                                src={product.image || FALLBACK_IMAGE}
                                alt={product.name}
                                className="h-full w-full object-contain p-1"
                                onError={(e) => {
                                  e.currentTarget.src = FALLBACK_IMAGE;
                                }}
                              />
                            </div>
                            <div className="space-y-1">
                              <span className="text-[10px] uppercase tracking-wider text-[#8b93a1]">
                                ID #{product.id}
                              </span>
                              <p className="font-display font-extrabold text-base text-[#f2f1ed] leading-tight">
                                {product.name}
                              </p>
                              {product.additionalImages && product.additionalImages.length > 0 && (
                                <span className="inline-block text-[10px] text-[#9bb8ff]">
                                  +{product.additionalImages.length} extra view(s)
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="py-4 px-6 font-semibold uppercase tracking-wider text-[#c9ccd3]">
                          {product.category}
                        </td>

                        {/* Pricing */}
                        <td className="py-4 px-6">
                          <div className="space-y-0.5">
                            <div className="font-display font-black text-lg text-[#f2f1ed]">
                              ₹{product.discountPrice}
                            </div>
                            {product.originalPrice > product.discountPrice && (
                              <div className="text-[11px] text-[#8b93a1] line-through">
                                ₹{product.originalPrice}
                              </div>
                            )}
                          </div>
                        </td>

                        {/* Sizes */}
                        <td className="py-4 px-6">
                          <div className="flex flex-wrap gap-1.5 max-w-[200px]">
                            {product.sizes && product.sizes.length > 0 ? (
                              product.sizes.map((s) => (
                                <span
                                  key={s}
                                  className="rounded-md border border-[rgba(242,241,237,0.18)] bg-[#0c0d10] px-2 py-0.5 text-[10px] font-bold text-[#c9ccd3]"
                                >
                                  {s}
                                </span>
                              ))
                            ) : (
                              <span className="text-gray-500">None</span>
                            )}
                          </div>
                        </td>

                        {/* Availability / In Stock */}
                        <td className="py-4 px-6">
                          <button
                            type="button"
                            onClick={() => handleToggleStock(product)}
                            title="Click to toggle status"
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider transition-all ${
                              isInStock
                                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25'
                                : 'bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500/25'
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isInStock ? 'bg-emerald-400' : 'bg-rose-400'
                              }`}
                            />
                            <span>{isInStock ? 'In Stock' : 'Out of Stock'}</span>
                          </button>
                        </td>

                        {/* Action Buttons */}
                        <td className="py-4 px-6 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Link
                              href={`/products/${product.id}`}
                              target="_blank"
                              className="rounded-xl border border-[rgba(242,241,237,0.12)] bg-[#0c0d10] p-2 text-[#8b93a1] hover:text-[#f2f1ed] hover:border-[#f2f1ed] transition-colors"
                              title="View on Live Store"
                            >
                              ↗
                            </Link>
                            <button
                              type="button"
                              onClick={() => openEditModal(product)}
                              className="rounded-xl border border-[rgba(242,241,237,0.15)] bg-[#0c0d10] px-3 py-1.5 font-bold text-[#f2f1ed] hover:border-[#9bb8ff] hover:text-[#9bb8ff] transition-colors"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteCandidate(product)}
                              className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 font-bold text-rose-300 hover:bg-rose-500 hover:text-white transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* =========================================================================
          ADD / EDIT PRODUCT MODAL
          ========================================================================= */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-[28px] border border-[rgba(242,241,237,0.16)] bg-[#12141a] p-6 sm:p-8 shadow-[0_30px_60px_rgba(0,0,0,0.8)] my-8">
            <div className="flex items-center justify-between pb-6 border-b border-[rgba(242,241,237,0.1)]">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-[#9bb8ff] font-bold">
                  {editingProduct ? `Edit Product #${editingProduct.id}` : 'Catalog Management'}
                </p>
                <h2 className="font-display font-black text-2xl sm:text-3xl uppercase tracking-tight text-[#f2f1ed]">
                  {editingProduct ? 'Update Product Details' : 'Add New Streetwear Product'}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-full h-9 w-9 flex items-center justify-center text-[#8b93a1] hover:text-white hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/15 p-3.5 text-xs text-rose-200">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="space-y-6 pt-6">
              {/* Product Name */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#c9ccd3]">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Carpenters Graphic Oversized Tee"
                  className="w-full rounded-2xl border border-[rgba(242,241,237,0.14)] bg-[#0c0d10] px-4 py-3 text-sm text-[#f2f1ed] placeholder-[#5a6270] focus:border-[#9bb8ff] focus:outline-none"
                />
              </div>

              {/* Category & Stock Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#c9ccd3]">
                      Category *
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomCategory(!isCustomCategory);
                        if (!isCustomCategory) {
                          setCustomCategoryInput('');
                        }
                      }}
                      className="text-[11px] font-bold text-[#9bb8ff] hover:text-[#f2f1ed] transition-colors"
                    >
                      {isCustomCategory ? '← Choose Existing' : '+ Add New Category'}
                    </button>
                  </div>

                  {isCustomCategory ? (
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={customCategoryInput}
                        onChange={(e) => setCustomCategoryInput(e.target.value)}
                        placeholder="Type new category (e.g. Acid Wash Tees, Cargoes)..."
                        className="w-full rounded-2xl border border-[#9bb8ff]/60 bg-[#0c0d10] px-4 py-3 text-sm text-[#f2f1ed] placeholder-[#5a6270] focus:border-[#9bb8ff] focus:outline-none focus:ring-1 focus:ring-[#9bb8ff]"
                        autoFocus
                      />
                    </div>
                  ) : (
                    <select
                      value={formCategory}
                      onChange={(e) => {
                        if (e.target.value === '__add_new__') {
                          setIsCustomCategory(true);
                          setCustomCategoryInput('');
                        } else {
                          setFormCategory(e.target.value);
                        }
                      }}
                      className="w-full rounded-2xl border border-[rgba(242,241,237,0.14)] bg-[#0c0d10] px-4 py-3 text-sm text-[#f2f1ed] focus:border-[#9bb8ff] focus:outline-none"
                    >
                      {allCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                      <option value="__add_new__" className="text-[#9bb8ff] font-bold bg-[#12141a]">
                        + Create New Category...
                      </option>
                    </select>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#c9ccd3]">
                    Inventory Availability
                  </label>
                  <div className="flex items-center h-[46px]">
                    <label className="relative flex items-center gap-3 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={formInStock}
                        onChange={(e) => setFormInStock(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-[#0c0d10] border border-[rgba(242,241,237,0.2)] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#9bb8ff]" />
                      <span className="text-xs font-bold uppercase tracking-wider text-[#f2f1ed]">
                        {formInStock ? 'In Stock (Ready to Order)' : 'Out of Stock'}
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Pricing Row: MRP & Selling Price */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#c9ccd3]">
                    Original Price / MRP (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formOriginalPrice}
                    onChange={(e) => setFormOriginalPrice(e.target.value)}
                    placeholder="799"
                    className="w-full rounded-2xl border border-[rgba(242,241,237,0.14)] bg-[#0c0d10] px-4 py-3 text-sm text-[#f2f1ed] placeholder-[#5a6270] focus:border-[#9bb8ff] focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#c9ccd3]">
                    Selling / Sale Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formDiscountPrice}
                    onChange={(e) => setFormDiscountPrice(e.target.value)}
                    placeholder="449"
                    className="w-full rounded-2xl border border-[rgba(242,241,237,0.14)] bg-[#0c0d10] px-4 py-3 text-sm text-[#f2f1ed] placeholder-[#5a6270] focus:border-[#9bb8ff] focus:outline-none"
                  />
                </div>
              </div>

              {/* Available Sizes Picker */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#c9ccd3]">
                  Available Sizes * (Click to toggle)
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {AVAILABLE_SIZES.map((size) => {
                    const isSelected = formSizes.includes(size);
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => toggleSize(size)}
                        className={`rounded-xl px-4 py-2 text-xs font-extrabold uppercase tracking-wider transition-all ${
                          isSelected
                            ? 'bg-[#9bb8ff] text-[#0c0d10] shadow-[0_0_12px_rgba(155,184,255,0.4)]'
                            : 'bg-[#0c0d10] border border-[rgba(242,241,237,0.15)] text-[#8b93a1] hover:border-white'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary Image URL & Live Preview */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#c9ccd3]">
                  Primary Product Image URL *
                </label>
                <div className="flex gap-4 items-center">
                  <input
                    type="text"
                    required
                    value={formImage}
                    onChange={(e) => setFormImage(e.target.value)}
                    placeholder="https://res.cloudinary.com/... or /images/products/..."
                    className="flex-1 rounded-2xl border border-[rgba(242,241,237,0.14)] bg-[#0c0d10] px-4 py-3 text-sm text-[#f2f1ed] placeholder-[#5a6270] focus:border-[#9bb8ff] focus:outline-none"
                  />
                  {formImage && (
                    <div className="h-12 w-12 rounded-xl overflow-hidden border border-white/20 bg-[#0c0d10] flex-shrink-0">
                      <img
                        src={formImage}
                        alt="Preview"
                        className="h-full w-full object-contain p-0.5"
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_IMAGE;
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Additional Images (Angles, Colors) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#c9ccd3]">
                    Additional Views & Colorways (Optional URLs)
                  </label>
                  <button
                    type="button"
                    onClick={addAdditionalImageField}
                    className="text-[11px] font-bold text-[#9bb8ff] hover:underline"
                  >
                    + Add Image URL
                  </button>
                </div>

                <div className="space-y-2">
                  {formAdditionalImages.map((url, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <input
                        type="text"
                        value={url}
                        onChange={(e) => handleAdditionalImageChange(idx, e.target.value)}
                        placeholder={`View #${idx + 2} URL (e.g. back view, alternate color)`}
                        className="flex-1 rounded-xl border border-[rgba(242,241,237,0.12)] bg-[#0c0d10] px-3.5 py-2.5 text-xs text-[#f2f1ed] placeholder-[#5a6270] focus:border-[#9bb8ff] focus:outline-none"
                      />
                      {url && (
                        <div className="h-9 w-9 rounded-lg overflow-hidden border border-white/20 bg-[#0c0d10] flex-shrink-0">
                          <img
                            src={url}
                            alt={`Preview ${idx + 2}`}
                            className="h-full w-full object-contain p-0.5"
                            onError={(e) => {
                              e.currentTarget.src = FALLBACK_IMAGE;
                            }}
                          />
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => removeAdditionalImageField(idx)}
                        className="rounded-lg p-2 text-[#8b93a1] hover:text-rose-400"
                        title="Remove URL"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#c9ccd3]">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Describe fit, fabric GSM, print details, and styling advice..."
                  className="w-full rounded-2xl border border-[rgba(242,241,237,0.14)] bg-[#0c0d10] px-4 py-3 text-sm text-[#f2f1ed] placeholder-[#5a6270] focus:border-[#9bb8ff] focus:outline-none resize-none"
                />
              </div>

              {/* Custom WhatsApp Template */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#c9ccd3]">
                  Custom WhatsApp Order Inquiry Message (Optional)
                </label>
                <input
                  type="text"
                  value={formWhatsappMessage}
                  onChange={(e) => setFormWhatsappMessage(e.target.value)}
                  placeholder={`Hi, I want to order ${formName || 'this item'} from DRAVON WEAR.`}
                  className="w-full rounded-2xl border border-[rgba(242,241,237,0.14)] bg-[#0c0d10] px-4 py-3 text-xs text-[#f2f1ed] placeholder-[#5a6270] focus:border-[#9bb8ff] focus:outline-none"
                />
              </div>

              {/* Modal Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[rgba(242,241,237,0.1)]">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-full border border-[rgba(242,241,237,0.2)] px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#8b93a1] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-[#f2f1ed] px-7 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#0c0d10] transition-all hover:bg-[#9bb8ff] hover:shadow-[0_0_20px_rgba(155,184,255,0.4)] disabled:opacity-50"
                >
                  {saving ? 'Saving Changes...' : editingProduct ? 'Save Updates' : 'Publish Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          DELETE CONFIRMATION MODAL
          ========================================================================= */}
      {deleteCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-[28px] border border-rose-500/30 bg-[#12141a] p-6 sm:p-8 shadow-2xl text-center space-y-4">
            <div className="mx-auto h-12 w-12 rounded-full bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 text-xl font-bold">
              !
            </div>
            <div className="space-y-1">
              <h3 className="font-display font-black text-2xl uppercase text-[#f2f1ed]">
                Confirm Deletion
              </h3>
              <p className="text-sm text-[#8b93a1]">
                Are you sure you want to permanently delete{' '}
                <strong className="text-white">&ldquo;{deleteCandidate.name}&rdquo;</strong> (ID #{deleteCandidate.id})?
              </p>
            </div>
            <p className="text-xs text-rose-300/80 bg-rose-500/10 p-3 rounded-xl">
              This item will immediately disappear from your customer-facing storefront and cannot be restored.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteCandidate(null)}
                disabled={saving}
                className="rounded-full border border-[rgba(242,241,237,0.2)] px-6 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#8b93a1] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteProduct}
                disabled={saving}
                className="rounded-full bg-rose-500 px-6 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-white hover:bg-rose-600 shadow-[0_0_20px_rgba(244,63,94,0.4)] disabled:opacity-50"
              >
                {saving ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

