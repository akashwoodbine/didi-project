import React, { useState, useMemo, useEffect } from 'react';
import type { Product, User, ClothingDepartment, ShippingZone, CourierService, SizeChart } from '../../types';
import { EditIcon, DeleteIcon } from '../icons/Icons';
import { apiSellerAddProduct, apiSellerUpdateProduct, apiSellerDeleteProduct, apiSellerFetchShippingOptions } from '../../api/apiService';
import LoadingSpinner from '../LoadingSpinner';

// --- Form Helper Components ---

const FormInput = ({ name, label, value, onChange, placeholder, type = 'text', required = true }: any) => (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-gray-700">{label}</label>
      <input id={name} name={name} type={type} value={value} onChange={onChange} placeholder={placeholder || label} className="mt-1 w-full p-2 border rounded-md" required={required}/>
    </div>
);
  
const FormTextarea = ({ name, label, value, onChange, placeholder, rows = 3 }: any) => (
     <div>
        <label htmlFor={name} className="block text-sm font-medium text-gray-700">{label}</label>
        <textarea id={name} name={name} value={value} onChange={onChange} placeholder={placeholder || label} className="mt-1 w-full p-2 border rounded-md" rows={rows} />
    </div>
);

const clothingCategories: Record<ClothingDepartment, string[]> = {
  Men: ['T-Shirts', 'Jeans', 'Shirts', 'Jackets'],
  Women: ['Tops', 'Sarees', 'Dresses', 'Kurtis'],
  Kids: ['T-Shirts', 'Frocks', 'Shorts', 'Jackets'],
};


// --- Product Modal Component ---

type ManagedImage = {
    url: string; // Will now be a base64 data URL
};

type ProductFormState = Omit<Partial<Product>, 'imageUrls' | 'sizes' | 'deliveryLocations' | 'allowedZones' | 'allowedPinCodes'> & {
    sizes?: string;
    deliveryLocations?: string; // Kept for legacy compatibility if needed
    allowedZones?: string[]; // Use array of IDs for multi-select
    allowedPinCodes?: string;
};

interface ProductModalProps {
    currentProduct: ProductFormState | null;
    isSaving: boolean;
    onClose: () => void;
    onSave: () => void;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
    onMultiSelectChange: (name: string, selectedOptions: string[]) => void;
    managedImages: ManagedImage[];
    onImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onImageRemove: (url: string) => void;
    onSizeChartChange: (newCharts: SizeChart[]) => void;
}

const ProductModal: React.FC<ProductModalProps> = ({ currentProduct, isSaving, onClose, onSave, onChange, onMultiSelectChange, managedImages, onImageChange, onImageRemove, onSizeChartChange }) => {
    const isClothingCategory = currentProduct?.category === 'Fashion' || currentProduct?.category === 'Clothing';
    const availableClothingCategories = isClothingCategory && currentProduct?.department ? clothingCategories[currentProduct.department] : [];
    
    const [shippingOptions, setShippingOptions] = useState<{ zones: ShippingZone[] } | null>(null);
    const [loadingOptions, setLoadingOptions] = useState(true);
    const [sizeChartCategory, setSizeChartCategory] = useState<'Men' | 'Women' | 'Kids' | 'Custom'>('Men');
    const [sizeChartError, setSizeChartError] = useState('');

    useEffect(() => {
        const fetchOptions = async () => {
            try {
                setLoadingOptions(true);
                const options = await apiSellerFetchShippingOptions();
                setShippingOptions(options);
            } catch (err) {
                console.error("Failed to load shipping options");
            } finally {
                setLoadingOptions(false);
            }
        };
        fetchOptions();
    }, []);

    const fileToBase64 = (file: File): Promise<string> =>
        new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = error => reject(error);
        });
    
    const handleSizeChartUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setSizeChartError('');
        const MAX_SIZE_MB = 2;
        const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];

        if (file.size > MAX_SIZE_MB * 1024 * 1024) {
            setSizeChartError(`File size cannot exceed ${MAX_SIZE_MB}MB.`);
            return;
        }
        if (!ALLOWED_TYPES.includes(file.type)) {
            setSizeChartError('Invalid file type. Only JPG, PNG, and PDF are allowed.');
            return;
        }

        try {
            const base64Url = await fileToBase64(file);
            const newChart: SizeChart = {
                category: sizeChartCategory,
                fileName: file.name,
                fileUrl: base64Url,
            };
            
            onSizeChartChange([...(currentProduct?.sizeCharts || []), newChart]);
        } catch (err) {
            setSizeChartError('Failed to read file.');
            console.error(err);
        }
        
        // Reset file input
        e.target.value = '';
    };

    const handleSizeChartRemove = (fileUrl: string) => {
        onSizeChartChange((currentProduct?.sizeCharts || []).filter(sc => sc.fileUrl !== fileUrl));
    };


    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white p-6 rounded-lg shadow-2xl w-full max-w-3xl">
                <h2 className="text-2xl font-bold mb-4 border-b pb-4">{currentProduct?.id ? 'Edit Product' : 'Add New Product'}</h2>
                <form className="space-y-6 max-h-[75vh] overflow-y-auto pr-4">
                    <fieldset className="grid grid-cols-1 md:grid-cols-2 gap-4 border p-4 rounded-md">
                        <legend className="text-lg font-semibold px-2">Core Details</legend>
                        <div className="md:col-span-2"><FormInput name="name" label="Product Name" value={currentProduct?.name} onChange={onChange} /></div>
                        <div>
                            <label htmlFor="category" className="block text-sm font-medium text-gray-700">Category</label>
                            <select id="category" name="category" value={currentProduct?.category} onChange={onChange} className="mt-1 w-full p-2 border rounded-md">
                                <option>Fashion</option><option>Handicraft</option><option>Food & Beverages</option><option>Home Decor</option><option>Clothing</option>
                            </select>
                        </div>
                        <FormInput name="subcategory" label="Subcategory" value={currentProduct?.subcategory} onChange={onChange} />
                        
                        {isClothingCategory && (
                            <>
                                <div>
                                    <label htmlFor="department" className="block text-sm font-medium text-gray-700">Department</label>
                                    <select id="department" name="department" value={currentProduct?.department} onChange={onChange} className="mt-1 w-full p-2 border rounded-md">
                                        <option value="">Select Department</option>
                                        <option>Men</option><option>Women</option><option>Kids</option>
                                    </select>
                                </div>
                                {currentProduct?.department && (
                                    <div>
                                        <label htmlFor="clothingCategory" className="block text-sm font-medium text-gray-700">Clothing Type</label>
                                        <select id="clothingCategory" name="clothingCategory" value={currentProduct?.clothingCategory} onChange={onChange} className="mt-1 w-full p-2 border rounded-md">
                                            <option value="">Select Type</option>
                                            {availableClothingCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                                        </select>
                                    </div>
                                )}
                            </>
                        )}

                        {isClothingCategory && currentProduct?.department === 'Kids' && (
                            <>
                                <div className="md:col-span-2 grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Gender</label>
                                        <div className="mt-2 flex space-x-4">
                                            <label className="flex items-center">
                                                <input type="radio" name="gender" value="Boy" checked={currentProduct.gender === 'Boy'} onChange={onChange} className="h-4 w-4 text-red-600 border-gray-300 focus:ring-red-500"/>
                                                <span className="ml-2 text-sm">Boy</span>
                                            </label>
                                            <label className="flex items-center">
                                                <input type="radio" name="gender" value="Girl" checked={currentProduct.gender === 'Girl'} onChange={onChange} className="h-4 w-4 text-red-600 border-gray-300 focus:ring-red-500"/>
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
                            </>
                        )}

                        <div className="md:col-span-2"><FormTextarea name="description" label="About this Product (Description)" value={currentProduct?.description} onChange={onChange} /></div>
                    </fieldset>

                    <fieldset className="grid grid-cols-1 md:grid-cols-2 gap-4 border p-4 rounded-md">
                        <legend className="text-lg font-semibold px-2">Pricing & Stock</legend>
                        <FormInput name="price" label="Product Price" type="number" value={currentProduct?.price} onChange={onChange} />
                        <FormInput name="discount" label="Discount on Product (%)" type="number" value={currentProduct?.discount} onChange={onChange} required={false} />
                        <FormInput name="stock" label="Stock Quantity" type="number" value={currentProduct?.stock} onChange={onChange} />
                        <div>
                            <label htmlFor="isAvailable" className="block text-sm font-medium text-gray-700">Product Availability</label>
                            <select id="isAvailable" name="isAvailable" value={String(currentProduct?.isAvailable)} onChange={(e) => onChange({ target: { name: 'isAvailable', value: e.target.value === 'true' } } as any)} className="mt-1 w-full p-2 border rounded-md">
                                <option value="true">Available</option><option value="false">Unavailable</option>
                            </select>
                        </div>
                        <div className="md:col-span-2"><FormInput name="offers" label="Offers Option (e.g., 'Buy 2 get 1 free')" value={currentProduct?.offers} onChange={onChange} required={false} /></div>
                        <FormInput name="hsnCode" label="HSN Code (for tax)" type="text" value={currentProduct?.hsnCode} onChange={onChange} required={false} placeholder="e.g., 61091000"/>
                    </fieldset>

                    <fieldset className="grid grid-cols-1 gap-4 border p-4 rounded-md">
                        <legend className="text-lg font-semibold px-2">Media & Sizing</legend>
                         <div>
                            <label htmlFor="imageUpload" className="block text-sm font-medium text-gray-700">Product Images</label>
                            <p className="text-xs text-gray-500 mb-2">Upload one or more images. The first image will be the main display image.</p>
                            <div className="mt-2 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
                                {managedImages.map((image) => (
                                    <div key={image.url} className="relative group">
                                        <img src={image.url} alt="Product preview" className="w-24 h-24 object-cover rounded-md border" />
                                        <button
                                            type="button"
                                            onClick={() => onImageRemove(image.url)}
                                            className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full h-6 w-6 flex items-center justify-center text-lg leading-none opacity-0 group-hover:opacity-100 transition-opacity"
                                            aria-label="Remove image"
                                        >
                                            &times;
                                        </button>
                                    </div>
                                ))}
                                <label htmlFor="imageUpload" className="w-24 h-24 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-md cursor-pointer hover:border-red-500 hover:bg-gray-50">
                                    <span className="text-gray-500 text-3xl">+</span>
                                    <input id="imageUpload" type="file" multiple accept="image/*" onChange={onImageChange} className="sr-only" />
                                </label>
                            </div>
                        </div>
                        <FormInput name="sizes" label="Product Sizes (comma-separated)" value={currentProduct?.sizes} onChange={onChange} placeholder="S, M, L, XL" />
                        
                        {isClothingCategory && (
                            <div className="border-t pt-4">
                                <label className="block text-sm font-medium text-gray-700">Size Charts</label>
                                <p className="text-xs text-gray-500 mb-2">Upload size charts for different categories (JPG, PNG, PDF, max 2MB).</p>
                                
                                <div className="flex items-center space-x-2 p-2 bg-gray-50 rounded-md">
                                    <select value={sizeChartCategory} onChange={e => setSizeChartCategory(e.target.value as any)} className="p-2 border rounded-md">
                                        <option>Men</option><option>Women</option><option>Kids</option><option>Custom</option>
                                    </select>
                                    <label htmlFor="size-chart-upload" className="flex-grow text-center px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 cursor-pointer text-sm">
                                        Upload File
                                    </label>
                                    <input type="file" id="size-chart-upload" onChange={handleSizeChartUpload} className="sr-only" accept=".jpg,.jpeg,.png,.pdf" />
                                </div>
                                {sizeChartError && <p className="text-red-500 text-xs mt-1">{sizeChartError}</p>}
                                
                                <div className="mt-2 space-y-2">
                                    {(currentProduct?.sizeCharts || []).map(chart => (
                                        <div key={chart.fileUrl} className="flex items-center justify-between bg-gray-100 p-2 rounded-md text-sm">
                                            <span><strong>{chart.category}:</strong> {chart.fileName}</span>
                                            <button type="button" onClick={() => handleSizeChartRemove(chart.fileUrl)} className="text-red-600 font-bold text-lg">&times;</button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </fieldset>
                    
                    {/* NEW SHIPPING SECTION */}
                    <fieldset className="grid grid-cols-1 gap-4 border p-4 rounded-md">
                        <legend className="text-lg font-semibold px-2">Shipping</legend>
                        <FormInput name="dispatchTime" label="Dispatch Time" value={currentProduct?.dispatchTime} onChange={onChange} placeholder="e.g., Ships in 2-3 business days"/>
                        <FormTextarea name="packagingInfo" label="Packaging Information" value={currentProduct?.packagingInfo} onChange={onChange} required={false} rows={2}/>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Shipping Scope</label>
                            <div className="mt-2 flex space-x-4">
                                {['Nationwide', 'Zoned', 'PinCode'].map(type => (
                                    <label key={type} className="flex items-center">
                                        <input type="radio" name="shippingType" value={type} checked={currentProduct?.shippingType === type} onChange={onChange} className="h-4 w-4 text-red-600 border-gray-300 focus:ring-red-500" />
                                        <span className="ml-2 text-sm">{type}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                        {loadingOptions && <div className="flex justify-center"><LoadingSpinner size={6} /></div>}
                        {currentProduct?.shippingType === 'Zoned' && shippingOptions && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Allowed Zones</label>
                                <div className="mt-2 grid grid-cols-2 md:grid-cols-3 gap-2">
                                    {shippingOptions.zones.map(zone => (
                                        <label key={zone.id} className="flex items-center">
                                            <input
                                                type="checkbox"
                                                value={zone.id}
                                                checked={currentProduct.allowedZones?.includes(zone.id)}
                                                onChange={(e) => {
                                                    const selectedId = e.target.value;
                                                    const currentSelection = currentProduct.allowedZones || [];
                                                    const newSelection = e.target.checked
                                                        ? [...currentSelection, selectedId]
                                                        : currentSelection.filter(id => id !== selectedId);
                                                    onMultiSelectChange('allowedZones', newSelection);
                                                }}
                                                className="h-4 w-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                                            />
                                            <span className="ml-2 text-sm">{zone.name}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        )}
                         {currentProduct?.shippingType === 'PinCode' && (
                           <FormTextarea name="allowedPinCodes" label="Allowed Pin Codes (comma-separated)" value={currentProduct?.allowedPinCodes} onChange={onChange} rows={2}/>
                         )}
                    </fieldset>


                    <fieldset className="grid grid-cols-1 gap-4 border p-4 rounded-md">
                        <legend className="text-lg font-semibold px-2">Specifications</legend>
                        <FormTextarea name="returnPolicy" label="Return Policy" value={currentProduct?.returnPolicy} onChange={onChange} />
                        <FormInput name="warranty" label="Warranty Option" value={currentProduct?.warranty} onChange={onChange} />
                        <FormTextarea name="technicalDetails" label="Technical Details" value={currentProduct?.technicalDetails} onChange={onChange} />
                        <FormTextarea name="additionalInfo" label="Additional Information" value={currentProduct?.additionalInfo} onChange={onChange} required={false} />
                    </fieldset>
                </form>
                <p className="text-xs text-center text-gray-500 mt-4">Note: Saving changes will submit the product for admin approval.</p>
                <div className="flex justify-end space-x-4 mt-6 pt-4 border-t">
                    <button onClick={onClose} disabled={isSaving} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 disabled:opacity-50">Cancel</button>
                    <button onClick={onSave} disabled={isSaving} className="px-4 py-2 bg-[#D9232D] text-white rounded hover:bg-red-700 disabled:opacity-50">
                        {isSaving ? 'Saving...' : 'Save Product'}
                    </button>
                </div>
            </div>
        </div>
    )
};


// --- Main Management Component ---

interface SellerProductManagementProps {
  currentUser: User;
  allProducts: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
}

const SellerProductManagement: React.FC<SellerProductManagementProps> = ({ currentUser, allProducts, setProducts }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<ProductFormState | null>(null);
  const [managedImages, setManagedImages] = useState<ManagedImage[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (notification) {
      timer = setTimeout(() => setNotification(null), 3000);
    }
    return () => clearTimeout(timer);
  }, [notification]);

  const sellerProducts = useMemo(() => {
      return allProducts.filter(p => p.sellerId === currentUser.id);
  }, [allProducts, currentUser.id]);

  const openModal = (product: Partial<Product> | null = null) => {
    if (product) {
        const editableProduct: ProductFormState = {
            ...product,
            sizes: (product.sizes || []).join(', '),
            deliveryLocations: (product.deliveryLocations || []).join(', '),
            allowedPinCodes: (product.allowedPinCodes || []).join(', '),
        };
        setCurrentProduct(editableProduct);
        setManagedImages(product.imageUrls ? product.imageUrls.map(url => ({ url })) : []);
    } else {
        setCurrentProduct({
            name: '', price: 0, category: 'Fashion', subcategory: '', description: '',
            stock: 0, isAvailable: true, sizes: '',
            returnPolicy: '30-day return policy', warranty: 'No warranty',
            technicalDetails: '', additionalInfo: '', offers: '', freeDelivery: false,
            fastestDelivery: false, status: 'Draft', hsnCode: '',
            shippingType: 'Nationwide', dispatchTime: '', packagingInfo: '',
            allowedZones: [], allowedPinCodes: '', sizeCharts: [],
        });
        setManagedImages([]);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSaving) return;
    setIsModalOpen(false);
    setCurrentProduct(null);
  };
  
  const handleSave = async () => {
    if (!currentProduct) return;
    setIsSaving(true);
    setNotification(null);
    
    // The URLs are now base64 strings, which are persistent.
    const finalImageUrls = managedImages.map(img => img.url);
    const finalSizeCharts = currentProduct.sizeCharts?.map(sc => ({
        category: sc.category,
        fileName: sc.fileName,
        fileUrl: sc.fileUrl,
    })) || [];


    const processedProduct: Partial<Product> = {
        ...currentProduct,
        imageUrls: finalImageUrls,
        sizeCharts: finalSizeCharts,
        sizes: (currentProduct.sizes || '').split(',').map(s => s.trim()).filter(Boolean),
        deliveryLocations: (currentProduct.deliveryLocations || '').split(',').map(s => s.trim()).filter(Boolean),
        allowedPinCodes: (currentProduct.allowedPinCodes || '').split(',').map(s => s.trim()).filter(Boolean),
    };

    try {
        if (processedProduct.id) {
            const updatedProduct = await apiSellerUpdateProduct(processedProduct as Product);
            setProducts(allProducts.map(p => p.id === updatedProduct.id ? updatedProduct : p));
            setNotification({ message: 'Product updated successfully! It is now pending re-approval.', type: 'success' });
        } else {
            const newProductData = {
                ...processedProduct,
                sellerId: currentUser.id,
                seller: currentUser.storeName || currentUser.name,
                dateAdded: new Date().toISOString().split('T')[0],
                lowStockThreshold: 10,
            };
            const newProduct = await apiSellerAddProduct(newProductData);
            setProducts([...allProducts, newProduct]);
            setNotification({ message: 'Product added successfully! It is now pending approval.', type: 'success' });
        }
        closeModal();
    } catch (error) {
        setNotification({ message: 'Failed to save product. Please try again.', type: 'error' });
    } finally {
        setIsSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
        try {
            await apiSellerDeleteProduct(id);
            setProducts(allProducts.filter(p => p.id !== id));
            setNotification({ message: 'Product deleted successfully.', type: 'success' });
        } catch (error) {
            setNotification({ message: 'Failed to delete product.', type: 'error' });
        }
    }
  };

  const handleMultiSelectChange = (name: string, selectedOptions: string[]) => {
      if (!currentProduct) return;
      setCurrentProduct({ ...currentProduct, [name]: selectedOptions });
  }

  const fileToBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
    });
  
   const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const files = Array.from(e.target.files);
            try {
                const newImagesPromises = files.map(async file => {
                    const base64Url = await fileToBase64(file);
                    return { url: base64Url };
                });
                
                const newImages = await Promise.all(newImagesPromises);
                setManagedImages(prev => [...prev, ...newImages]);
            } catch (error) {
                setNotification({ message: 'Failed to read one or more image files.', type: 'error' });
                console.error(error);
            }
        }
    };

    const handleImageRemove = (urlToRemove: string) => {
        setManagedImages(prev => prev.filter(img => img.url !== urlToRemove));
    };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    if (!currentProduct) return;
    const { name, value, type } = e.target;
    
    const newProductState: ProductFormState = { ...currentProduct };

    if (type === 'checkbox') {
        const { checked } = e.target as HTMLInputElement;
        (newProductState as any)[name] = checked;
    } else {
        (newProductState as any)[name] = type === 'number' ? Number(value) : value;
    }

    if (name === 'department') {
        if (newProductState.clothingCategory) newProductState.clothingCategory = '';
        if (value !== 'Kids') {
            delete newProductState.gender;
            delete newProductState.ageGroup;
        }
    }
    
    if (name === 'category' && value !== 'Fashion' && value !== 'Clothing') {
        delete newProductState.department;
        delete newProductState.clothingCategory;
        delete newProductState.sizeCharts;
        delete newProductState.gender;
        delete newProductState.ageGroup;
    }

    setCurrentProduct(newProductState);
  };
  
  const handleSizeChartChange = (newCharts: SizeChart[]) => {
      if(!currentProduct) return;
      setCurrentProduct({...currentProduct, sizeCharts: newCharts });
  };
  
  const getStatusBadge = (product: Product) => {
      if (!product.approved) {
          return <span className="px-2 py-1 text-xs font-semibold text-yellow-800 bg-yellow-200 rounded-full">Pending Approval</span>;
      }
      switch(product.status) {
          case 'Published': return <span className="px-2 py-1 text-xs font-semibold text-green-800 bg-green-200 rounded-full">Published</span>;
          case 'Draft': return <span className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-200 rounded-full">Draft</span>;
          case 'Archived': return <span className="px-2 py-1 text-xs font-semibold text-purple-800 bg-purple-200 rounded-full">Archived</span>;
          default: return <span className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-200 rounded-full">Draft</span>;
      }
  }

  return (
    <div className="p-8">
      {notification && (
        <div className={`fixed top-24 right-8 z-50 p-4 rounded-lg shadow-xl text-white transition-opacity duration-300 ${notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
          {notification.message}
        </div>
      )}
      {isModalOpen && <ProductModal 
        currentProduct={currentProduct} 
        isSaving={isSaving} 
        onChange={handleChange} 
        onMultiSelectChange={handleMultiSelectChange} 
        onSave={handleSave} 
        onClose={closeModal} 
        managedImages={managedImages}
        onImageChange={handleImageChange}
        onImageRemove={handleImageRemove}
        onSizeChartChange={handleSizeChartChange}
      />}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">My Products</h1>
        <button onClick={() => openModal()} className="bg-[#D9232D] text-white px-4 py-2 rounded-md hover:bg-red-700">
          Add New Product
        </button>
      </div>
      <div className="bg-white shadow-md rounded-lg overflow-x-auto">
        <table className="w-full table-auto">
          <thead>
            <tr className="bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
              <th className="py-3 px-6 text-left">Product Name</th>
              <th className="py-3 px-6 text-left">Price</th>
              <th className="py-3 px-6 text-center">Stock</th>
              <th className="py-3 px-6 text-center">Status</th>
              <th className="py-3 px-6 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="text-gray-600 text-sm font-light">
            {sellerProducts.map(product => (
              <tr key={product.id} className="border-b border-gray-200 hover:bg-gray-100">
                <td className="py-3 px-6 text-left whitespace-nowrap">{product.name}</td>
                <td className="py-3 px-6 text-left">₹{product.price.toLocaleString('en-IN')}</td>
                <td className="py-3 px-6 text-center">{product.stock}</td>
                <td className="py-3 px-6 text-center">{getStatusBadge(product)}</td>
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
             {sellerProducts.length === 0 && (
                <tr><td colSpan={5} className="py-4 px-6 text-center text-gray-500">You haven't added any products yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SellerProductManagement;