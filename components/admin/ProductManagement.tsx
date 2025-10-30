import React, { useState, useEffect } from 'react';
import type { Product, ClothingDepartment, SizeChart } from '../../types';
import { EditIcon, DeleteIcon } from '../icons/Icons';
import { apiAdminUpdateProduct } from '../../api/apiService';

type ProductFormState = Omit<Partial<Product>, 'imageUrls' | 'sizes' | 'deliveryLocations'> & {
    imageUrls?: string;
    sizes?: string;
    deliveryLocations?: string;
};

const clothingCategories: Record<ClothingDepartment, string[]> = {
  Men: ['T-Shirts', 'Jeans', 'Shirts', 'Jackets'],
  Women: ['Tops', 'Sarees', 'Dresses', 'Kurtis'],
  Kids: ['T-Shirts', 'Frocks', 'Shorts', 'Jackets'],
};

interface ProductModalProps {
    currentProduct: ProductFormState | null;
    onClose: () => void;
    onSave: () => void;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
    onSizeChartDelete: (fileUrl: string) => void;
}

const ProductModal: React.FC<ProductModalProps> = ({ currentProduct, onClose, onSave, onChange, onSizeChartDelete }) => {
    const isClothingCategory = currentProduct?.category === 'Fashion' || currentProduct?.category === 'Clothing';
    const availableClothingCategories = isClothingCategory && currentProduct?.department ? clothingCategories[currentProduct.department] : [];

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white p-6 rounded-lg shadow-2xl w-full max-w-3xl">
                <h2 className="text-2xl font-bold mb-4 border-b pb-4">{currentProduct?.id ? 'Edit Product' : 'Add New Product'}</h2>
                <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-4">
                    <input name="name" value={currentProduct?.name} onChange={onChange} placeholder="Product Name" className="w-full p-2 border rounded"/>
                    <textarea name="description" value={currentProduct?.description} onChange={onChange} placeholder="Product Description" className="w-full p-2 border rounded" rows={3}/>
                    <input name="price" type="number" value={currentProduct?.price} onChange={onChange} placeholder="Price" className="w-full p-2 border rounded"/>
                    <input name="stock" type="number" value={currentProduct?.stock} onChange={onChange} placeholder="Stock" className="w-full p-2 border rounded"/>
                    <input name="lowStockThreshold" type="number" value={currentProduct?.lowStockThreshold} onChange={onChange} placeholder="Low Stock Threshold" className="w-full p-2 border rounded"/>
                    <input name="hsnCode" value={currentProduct?.hsnCode || ''} onChange={onChange} placeholder="HSN Code" className="w-full p-2 border rounded"/>
                    <select name="category" value={currentProduct?.category} onChange={onChange} className="w-full p-2 border rounded">
                        <option>Fashion</option> <option>Handicraft</option> <option>Food & Beverages</option> <option>Home Decor</option> <option>Clothing</option>
                    </select>
                     {isClothingCategory && (
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="department" className="text-sm font-medium text-gray-700">Department</label>
                                <select id="department" name="department" value={currentProduct?.department} onChange={onChange} className="mt-1 w-full p-2 border rounded-md">
                                    <option value="">Select Department</option>
                                    <option>Men</option><option>Women</option><option>Kids</option>
                                </select>
                            </div>
                            {currentProduct?.department && (
                                <div>
                                    <label htmlFor="clothingCategory" className="text-sm font-medium text-gray-700">Clothing Type</label>
                                    <select id="clothingCategory" name="clothingCategory" value={currentProduct?.clothingCategory} onChange={onChange} className="mt-1 w-full p-2 border rounded-md">
                                        <option value="">Select Type</option>
                                        {availableClothingCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                                    </select>
                                </div>
                            )}
                        </div>
                    )}

                    {isClothingCategory && currentProduct?.department === 'Kids' && (
                        <div className="grid grid-cols-2 gap-4 border-t pt-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Gender</label>
                                <div className="mt-2 flex space-x-4">
                                    <label className="flex items-center">
                                        <input type="radio" name="gender" value="Boy" checked={currentProduct.gender === 'Boy'} onChange={onChange} className="h-4 w-4 text-red-600 border-gray-300"/>
                                        <span className="ml-2 text-sm">Boy</span>
                                    </label>
                                    <label className="flex items-center">
                                        <input type="radio" name="gender" value="Girl" checked={currentProduct.gender === 'Girl'} onChange={onChange} className="h-4 w-4 text-red-600 border-gray-300"/>
                                        <span className="ml-2 text-sm">Girl</span>
                                    </label>
                                </div>
                            </div>
                            <div>
                                <label htmlFor="ageGroup" className="block text-sm font-medium text-gray-700">Age Group</label>
                                <select id="ageGroup" name="ageGroup" value={currentProduct.ageGroup || ''} onChange={onChange} className="mt-1 w-full p-2 border rounded-md">
                                    <option value="">Select Age Group</option>
                                    <option>0–2 years</option>
                                    <option>3–5 years</option>
                                    <option>6–10 years</option>
                                    <option>11–14 years</option>
                                </select>
                            </div>
                        </div>
                    )}

                    <input name="seller" value={currentProduct?.seller} onChange={onChange} placeholder="Seller" className="w-full p-2 border rounded"/>
                    <textarea name="imageUrls" value={currentProduct?.imageUrls || ''} onChange={onChange} placeholder="Image URLs (comma-separated)" className="w-full p-2 border rounded" rows={2}/>
                
                    {isClothingCategory && currentProduct?.sizeCharts && currentProduct.sizeCharts.length > 0 && (
                         <div className="border-t pt-4">
                            <label className="block text-sm font-medium text-gray-700">Uploaded Size Charts</label>
                             <div className="mt-2 space-y-2">
                                {currentProduct.sizeCharts.map(chart => (
                                    <div key={chart.fileUrl} className="flex items-center justify-between bg-gray-100 p-2 rounded-md text-sm">
                                        <a href={chart.fileUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                                            <strong>{chart.category}:</strong> {chart.fileName}
                                        </a>
                                        <button type="button" onClick={() => onSizeChartDelete(chart.fileUrl)} className="text-red-600 font-bold text-lg">&times;</button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
                <div className="flex justify-end space-x-4 mt-8">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">Cancel</button>
                    <button onClick={onSave} className="px-4 py-2 bg-[#D9232D] text-white rounded hover:bg-red-700">Save</button>
                </div>
            </div>
        </div>
    )
};


interface ProductManagementProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
}

const ProductManagement: React.FC<ProductManagementProps> = ({ products, setProducts }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<ProductFormState | null>(null);
  const [isUpdating, setIsUpdating] = useState<number | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (notification) {
      timer = setTimeout(() => {
        setNotification(null);
      }, 3000);
    }
    return () => clearTimeout(timer);
  }, [notification]);

  const openModal = (product: Partial<Product> | null = null) => {
     if (product) {
        const editableProduct: ProductFormState = {
            ...product,
            imageUrls: (product.imageUrls || []).join(', '),
            sizes: (product.sizes || []).join(', '),
            deliveryLocations: (product.deliveryLocations || []).join(', '),
        };
        setCurrentProduct(editableProduct);
    } else {
      setCurrentProduct({ name: '', price: 0, category: 'Fashion', seller: '', stock: 0, imageUrls: '', sizes: '', deliveryLocations: '', description: '', approved: false, lowStockThreshold: 10, hsnCode: '' });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentProduct(null);
  };
  
  const handleSave = () => {
    if (!currentProduct) return;
    
    const processedProduct: Partial<Product> = {
        ...currentProduct,
        imageUrls: (currentProduct.imageUrls || '').split(',').map(s => s.trim()).filter(Boolean),
        sizes: (currentProduct.sizes || '').split(',').map(s => s.trim()).filter(Boolean),
        deliveryLocations: (currentProduct.deliveryLocations || '').split(',').map(s => s.trim()).filter(Boolean),
    };

    if (processedProduct.id) { // Editing existing product
      setProducts(products.map(p => p.id === processedProduct.id ? processedProduct as Product : p));
    } else { // Adding new product
      const newProduct: Product = {
        ...processedProduct,
        id: Date.now(),
      } as Product;
      setProducts([...products, newProduct]);
    }
    closeModal();
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
        setProducts(products.filter(p => p.id !== id));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    if (!currentProduct) return;
    const { name, value, type } = e.target;
     if (type === 'checkbox') {
        const { checked } = e.target as HTMLInputElement;
        setCurrentProduct({ ...currentProduct, [name]: checked });
    } else {
        setCurrentProduct({ ...currentProduct, [name]: type === 'number' ? Number(value) : value });
    }
  };
  
   const handleSizeChartDelete = (fileUrl: string) => {
        if (!currentProduct) return;
        const updatedCharts = currentProduct.sizeCharts?.filter(sc => sc.fileUrl !== fileUrl);
        setCurrentProduct({ ...currentProduct, sizeCharts: updatedCharts });
  };
  
  const handleApprovalChange = async (productToUpdate: Product) => {
    setIsUpdating(productToUpdate.id);
    const updatedProduct = { ...productToUpdate, approved: !productToUpdate.approved };

    try {
      const savedProduct = await apiAdminUpdateProduct(updatedProduct);
      setProducts(products.map(p => p.id === productToUpdate.id ? savedProduct : p));
      setNotification({ message: 'Product status updated successfully!', type: 'success' });
    } catch (error) {
      setNotification({ message: 'Failed to update product status.', type: 'error' });
    } finally {
      setIsUpdating(null);
    }
  };


  return (
    <div className="p-8">
      {notification && (
        <div className={`fixed top-24 right-8 z-50 p-4 rounded-lg shadow-xl text-white transition-opacity duration-300 ${notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
          {notification.message}
        </div>
      )}
      {isModalOpen && <ProductModal currentProduct={currentProduct} onClose={closeModal} onSave={handleSave} onChange={handleChange} onSizeChartDelete={handleSizeChartDelete} />}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Product Management</h1>
      </div>
      <div className="bg-white shadow-md rounded-lg overflow-x-auto">
        <table className="w-full table-auto">
          <thead>
            <tr className="bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
              <th className="py-3 px-6 text-left">Product Name</th>
              <th className="py-3 px-6 text-left">Seller</th>
              <th className="py-3 px-6 text-left">HSN Code</th>
              <th className="py-3 px-6 text-center">Stock</th>
              <th className="py-3 px-6 text-center">Approval</th>
              <th className="py-3 px-6 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="text-gray-600 text-sm font-light">
            {products.map(product => (
              <tr key={product.id} className="border-b border-gray-200 hover:bg-gray-100">
                <td className="py-3 px-6 text-left whitespace-nowrap">{product.name}</td>
                <td className="py-3 px-6 text-left">{product.seller}</td>
                <td className="py-3 px-6 text-left">{product.hsnCode || 'N/A'}</td>
                <td className="py-3 px-6 text-center">{product.stock}</td>
                <td className="py-3 px-6 text-center">
                    <button
                        onClick={() => handleApprovalChange(product)}
                        disabled={isUpdating === product.id}
                        className={`px-3 py-1 text-xs font-bold rounded-full transition-colors disabled:opacity-50 ${
                            product.approved 
                                ? 'bg-green-200 text-green-800 hover:bg-green-300' 
                                : 'bg-yellow-200 text-yellow-800 hover:bg-yellow-300'
                        }`}
                    >
                        {isUpdating === product.id ? '...' : (product.approved ? 'Approved' : 'Pending')}
                    </button>
                </td>
                <td className="py-3 px-6 text-center">
                  <div className="flex item-center justify-center space-x-4">
                    <button onClick={() => openModal(product)} className="text-gray-500 hover:text-purple-500">
                      <EditIcon />
                    </button>
                    <button onClick={() => handleDelete(product.id)} className="text-gray-500 hover:text-red-500">
                      <DeleteIcon />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductManagement;