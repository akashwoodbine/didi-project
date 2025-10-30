import React from 'react';

interface Category {
  name: string;
  imageUrl: string;
}

const categoriesData: Category[] = [
  { name: 'Fashion', imageUrl: 'https://picsum.photos/seed/fashion/200' },
  { name: 'Handicraft', imageUrl: 'https://picsum.photos/seed/handicraft/200' },
  { name: 'Food Items', imageUrl: 'https://picsum.photos/seed/food/200' },
  { name: 'Home Decor', imageUrl: 'https://picsum.photos/seed/decor/200' },
  { name: 'Clothing', imageUrl: 'https://picsum.photos/seed/clothing/200' },
  { name: 'Beverages', imageUrl: 'https://picsum.photos/seed/beverages/200' },
];

interface CategoriesProps {
    onNavigate: (page: string, options?: { category?: string }) => void;
}

const CategoryItem: React.FC<{ category: Category, onNavigate: CategoriesProps['onNavigate'] }> = ({ category, onNavigate }) => {
    // The product data has a 'Food & Beverages' category. The homepage displays 'Food Items' and 'Beverages' separately.
    // This maps them to the correct filter category.
    const categoryMap: { [key: string]: string } = {
        'Food Items': 'Food & Beverages',
        'Beverages': 'Food & Beverages',
    };
    const productCategory = categoryMap[category.name] || category.name;

    return (
        <div 
            className="flex flex-col items-center space-y-3 cursor-pointer group"
            onClick={() => onNavigate('products', { category: productCategory })}
            onKeyPress={(e) => e.key === 'Enter' && onNavigate('products', { category: productCategory })}
            tabIndex={0}
            role="button"
            aria-label={`Shop for ${category.name}`}
        >
            <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-gray-200 shadow-sm group-hover:shadow-lg group-hover:border-[#D9232D] transition-all duration-300">
                <img src={category.imageUrl} alt={category.name} className="w-full h-full object-cover" />
            </div>
            <span className="text-gray-700 font-medium group-hover:text-[#D9232D] transition-colors">{category.name}</span>
        </div>
    );
};

const Categories: React.FC<CategoriesProps> = ({ onNavigate }) => {
  return (
    <section className="bg-white py-20">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-light text-gray-800">Shop by Category</h2>
          <p className="text-gray-500 mt-2">Discover our wide range of products from Self Help Groups (SHGs) and trusted sellers</p>
        </div>
        <div className="flex justify-center items-center flex-wrap gap-x-16 gap-y-8">
          {categoriesData.map((category) => (
            <CategoryItem key={category.name} category={category} onNavigate={onNavigate} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Categories;