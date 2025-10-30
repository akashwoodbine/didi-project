import React, { useState, useMemo } from 'react';
import type { Product } from '../../types';
import { EditIcon, DeleteIcon } from '../icons/Icons';

// --- Reusable Components defined outside InventoryManagement ---

const StatCard: React.FC<{ title: string; value: string | number; }> = ({ title, value }) => (
    <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-sm font-medium text-gray-500">{title}</h3>
        <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
    </div>
);

const PieChart: React.FC<{ data: { name: string; value: number }[] }> = ({ data }) => {
    const colors = ['#D9232D', '#F97316', '#FBBF24', '#10B981', '#3B82F6', '#8B5CF6'];
    const total = data.reduce((acc, item) => acc + item.value, 0);
    if (total === 0) return <div className="text-center text-gray-500 py-10">No stock data to display.</div>;

    let cumulativePercent = 0;
    const segments = data.map((item, index) => {
        const percent = (item.value / total) * 100;
        const startAngle = (cumulativePercent / 100) * 360;
        cumulativePercent += percent;
        const endAngle = (cumulativePercent / 100) * 360;

        const startX = 50 + 40 * Math.cos((startAngle * Math.PI) / 180);
        const startY = 50 + 40 * Math.sin((startAngle * Math.PI) / 180);
        const endX = 50 + 40 * Math.cos((endAngle * Math.PI) / 180);
        const endY = 50 + 40 * Math.sin((endAngle * Math.PI) / 180);
        const largeArcFlag = percent > 50 ? 1 : 0;

        return {
            path: `M 50,50 L ${startX},${startY} A 40,40 0 ${largeArcFlag},1 ${endX},${endY} Z`,
            color: colors[index % colors.length],
            name: item.name,
            value: item.value,
        };
    });

    return (
        <div className="flex flex-col md:flex-row items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-48 h-48">
                {segments.map((segment, index) => (
                    <path key={index} d={segment.path} fill={segment.color} />
                ))}
            </svg>
            <div className="mt-4 md:mt-0 md:ml-8 space-y-2">
                {segments.map((segment, index) => (
                    <div key={index} className="flex items-center">
                        <span className="w-4 h-4 rounded-full mr-2" style={{ backgroundColor: segment.color }}></span>
                        <span className="text-sm text-gray-700">{segment.name} ({segment.value} items)</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

const BarChart: React.FC<{ data: { month: string, stockIn: number, stockOut: number }[] }> = ({ data }) => {
    const maxValue = Math.max(...data.flatMap(d => [d.stockIn, d.stockOut]));
    if (maxValue === 0) return <div className="text-center text-gray-500 py-10">No stock movement data.</div>;
    const chartHeight = 200;

    return (
        <div className="w-full flex justify-around items-end" style={{ height: chartHeight + 30 }}>
            {data.map((d, i) => (
                <div key={i} className="flex flex-col items-center">
                    <div className="flex items-end space-x-1 h-full">
                        <div className="w-6 bg-green-500 hover:bg-green-600" title={`In: ${d.stockIn}`} style={{ height: `${(d.stockIn / maxValue) * 100}%` }}></div>
                        <div className="w-6 bg-red-400 hover:bg-red-500" title={`Out: ${d.stockOut}`} style={{ height: `${(d.stockOut / maxValue) * 100}%` }}></div>
                    </div>
                    <span className="text-xs text-gray-500 mt-2">{d.month}</span>
                </div>
            ))}
        </div>
    );
};

type ProductFormState = Omit<Partial<Product>, 'imageUrls'> & {
    imageUrls?: string;
};

interface ProductModalProps {
    currentProduct: ProductFormState | null;
    categories: string[];
    onClose: () => void;
    onSave: () => void;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
}

const ProductModal: React.FC<ProductModalProps> = ({ currentProduct, categories, onClose, onSave, onChange }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
        <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-lg max-h-full overflow-y-auto">
            <h2 className="text-2xl font-bold mb-6">{currentProduct?.id ? 'Edit Item' : 'Add New Item'}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input name="name" value={currentProduct?.name || ''} onChange={onChange} placeholder="Item Name" className="w-full p-2 border rounded md:col-span-2"/>
                <textarea name="description" value={currentProduct?.description || ''} onChange={onChange} placeholder="Description" className="w-full p-2 border rounded md:col-span-2" rows={3}/>
                <input name="price" type="number" value={currentProduct?.price || 0} onChange={onChange} placeholder="Price" className="w-full p-2 border rounded"/>
                <input name="stock" type="number" value={currentProduct?.stock || 0} onChange={onChange} placeholder="Quantity (Stock)" className="w-full p-2 border rounded"/>
                <select name="category" value={currentProduct?.category || 'Fashion'} onChange={onChange} className="w-full p-2 border rounded">
                    {categories.slice(1).map(c => <option key={c}>{c}</option>)}
                </select>
                 <input name="seller" value={currentProduct?.seller || ''} onChange={onChange} placeholder="Supplier/Seller" className="w-full p-2 border rounded"/>
                 <textarea name="imageUrls" value={currentProduct?.imageUrls || ''} onChange={onChange} placeholder="Image URLs (comma-separated)" className="w-full p-2 border rounded md:col-span-2" rows={2}/>
            </div>
            <div className="flex justify-end space-x-4 mt-8">
                <button onClick={onClose} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">Cancel</button>
                <button onClick={onSave} className="px-4 py-2 bg-[#D9232D] text-white rounded hover:bg-red-700">Save</button>
            </div>
        </div>
    </div>
);

// --- Main InventoryManagement Component ---

interface InventoryManagementProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
}

const InventoryManagement: React.FC<InventoryManagementProps> = ({ products, setProducts }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentProduct, setCurrentProduct] = useState<ProductFormState | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    const [filterStatus, setFilterStatus] = useState('All');
    const [showLowStockAlert, setShowLowStockAlert] = useState(true);

    const categories = ['All', ...Array.from(new Set(products.map(p => p.category)))];
    const statuses = ['All', 'In Stock', 'Low Stock', 'Out of Stock'];

    const { totalItems, lowStockCount, outOfStockCount } = useMemo(() => {
        return {
            totalItems: products.reduce((sum, p) => sum + p.stock, 0),
            lowStockCount: products.filter(p => p.stock > 0 && p.stock <= (p.lowStockThreshold || 10)).length,
            outOfStockCount: products.filter(p => p.stock === 0).length,
        };
    }, [products]);

    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const status = p.stock === 0 ? 'Out of Stock' : (p.stock <= (p.lowStockThreshold || 10) ? 'Low Stock' : 'In Stock');
            return (
                p.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
                (filterCategory === 'All' || p.category === filterCategory) &&
                (filterStatus === 'All' || status === filterStatus)
            );
        });
    }, [products, searchTerm, filterCategory, filterStatus]);

    // --- Mock Data for Charts ---
    const stockByCategory = useMemo(() => {
        const categoryMap = new Map<string, number>();
        products.forEach(p => {
            categoryMap.set(p.category, (categoryMap.get(p.category) || 0) + p.stock);
        });
        return Array.from(categoryMap.entries()).map(([name, value]) => ({ name, value }));
    }, [products]);
    
    const monthlyStockFlow = [
        { month: 'Feb', stockIn: 150, stockOut: 80 }, { month: 'Mar', stockIn: 200, stockOut: 120 },
        { month: 'Apr', stockIn: 180, stockOut: 150 }, { month: 'May', stockIn: 250, stockOut: 180 },
        { month: 'Jun', stockIn: 220, stockOut: 200 }, { month: 'Jul', stockIn: 300, stockOut: 210 },
    ];

    // --- CRUD Handlers ---
    const openModal = (product: Partial<Product> | null = null) => {
        if (product) {
            setCurrentProduct({ ...product, imageUrls: (product.imageUrls || []).join(', ') });
        } else {
            setCurrentProduct({ name: '', price: 0, category: 'Fashion', seller: 'Admin', stock: 0, imageUrls: '', description: '', approved: true, lowStockThreshold: 10, dateAdded: new Date().toISOString().split('T')[0] });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => setIsModalOpen(false);

    const handleSave = () => {
        if (!currentProduct) return;
        const productToSave: Partial<Product> = {
            ...currentProduct,
            imageUrls: (currentProduct.imageUrls || '').split(',').map(s => s.trim()).filter(Boolean),
        };

        if (productToSave.id) {
            setProducts(products.map(p => p.id === productToSave.id ? productToSave as Product : p));
        } else {
            setProducts([...products, { ...productToSave, id: Date.now() } as Product]);
        }
        closeModal();
    };

    const handleDelete = (id: number) => {
        if (window.confirm('Are you sure?')) {
            setProducts(products.filter(p => p.id !== id));
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        if (!currentProduct) return;
        const { name, value, type } = e.target;
        const isNumber = type === 'number';
        setCurrentProduct({ ...currentProduct, [name]: isNumber ? Number(value) : value });
    };

    const handleDownload = () => {
        const headers = ["ID", "Name", "Category", "Price", "Stock", "Seller"];
        const csvContent = [
            headers.join(','),
            ...filteredProducts.map(p => [p.id, p.name, p.category, p.price, p.stock, p.seller].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute("href", url);
            link.setAttribute("download", "inventory_report.csv");
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    const getStatusBadge = (product: Product) => {
        if (product.stock === 0) return <span className="px-2 py-1 text-xs font-semibold text-red-800 bg-red-200 rounded-full">Out of Stock</span>;
        if (product.stock <= (product.lowStockThreshold || 10)) return <span className="px-2 py-1 text-xs font-semibold text-yellow-800 bg-yellow-200 rounded-full">Low Stock</span>;
        return <span className="px-2 py-1 text-xs font-semibold text-green-800 bg-green-200 rounded-full">In Stock</span>;
    };
    
    return (
        <div className="p-4 md:p-8">
            {isModalOpen && <ProductModal currentProduct={currentProduct} categories={categories} onClose={closeModal} onSave={handleSave} onChange={handleChange} />}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Inventory Dashboard</h1>
                    <p className="text-gray-500">Manage and analyze your product stock.</p>
                </div>
                <button onClick={handleDownload} className="mt-4 md:mt-0 bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 text-sm">Download Report</button>
            </div>

            {lowStockCount > 0 && showLowStockAlert && (
                 <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-6 rounded-md flex justify-between items-center" role="alert">
                    <p>
                        <strong className="font-bold">Alert: </strong>
                        You have {lowStockCount} item(s) running low on stock.
                    </p>
                     <button onClick={() => setShowLowStockAlert(false)} className="text-xl font-bold">&times;</button>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <StatCard title="Total Items in Stock" value={totalItems.toLocaleString()} />
                <StatCard title="Low Stock Items" value={lowStockCount} />
                <StatCard title="Out of Stock Items" value={outOfStockCount} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-bold mb-4 text-gray-800">Stock by Category</h2>
                    <PieChart data={stockByCategory} />
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-bold mb-4 text-gray-800">Monthly Stock Flow (Simulated)</h2>
                    <BarChart data={monthlyStockFlow} />
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
                    <div className="w-full md:w-auto flex-grow grid grid-cols-1 md:grid-cols-3 gap-4">
                        <input type="text" placeholder="Search by name..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="p-2 border rounded w-full"/>
                        <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="p-2 border rounded w-full">
                            {categories.map(c => <option key={c}>{c}</option>)}
                        </select>
                        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="p-2 border rounded w-full">
                            {statuses.map(s => <option key={s}>{s}</option>)}
                        </select>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full table-auto">
                        <thead>
                            <tr className="bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
                                <th className="py-3 px-6 text-left">Name</th>
                                <th className="py-3 px-6 text-left">Category</th>
                                <th className="py-3 px-6 text-center">Quantity</th>
                                <th className="py-3 px-6 text-right">Price</th>
                                <th className="py-3 px-6 text-center">Status</th>
                                <th className="py-3 px-6 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="text-gray-600 text-sm font-light">
                            {filteredProducts.map(p => (
                                <tr key={p.id} className="border-b border-gray-200 hover:bg-gray-100">
                                    <td className="py-3 px-6 text-left font-medium">{p.name}</td>
                                    <td className="py-3 px-6 text-left">{p.category}</td>
                                    <td className="py-3 px-6 text-center font-bold">{p.stock}</td>
                                    <td className="py-3 px-6 text-right">₹{p.price.toLocaleString('en-IN')}</td>
                                    <td className="py-3 px-6 text-center">{getStatusBadge(p)}</td>
                                    <td className="py-3 px-6 text-center">
                                        <div className="flex item-center justify-center space-x-4">
                                            <button onClick={() => openModal(p)} className="text-gray-500 hover:text-purple-500"><EditIcon /></button>
                                            <button onClick={() => handleDelete(p.id)} className="text-gray-500 hover:text-red-500"><DeleteIcon /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredProducts.length === 0 && (
                                <tr><td colSpan={6} className="text-center py-6 text-gray-500">No items match your criteria.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default InventoryManagement;