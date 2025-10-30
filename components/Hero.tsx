
import React from 'react';

interface HeroProps {
  onNavigate: (page: string) => void;
}

const Hero: React.FC<HeroProps> = ({ onNavigate }) => {
  return (
    <section className="bg-[#FFFBFB]">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="text-center md:text-left">
            <h1 className="text-5xl font-light text-gray-800 leading-tight mb-4">
              Handcrafted Elegance
            </h1>
            <p className="text-gray-600 mb-8 max-w-md mx-auto md:mx-0">
              Products from SHGs - Meticulously Created by Skilled Artisans Bringing Tradition & Beauty, Straight to your Door.
            </p>
            <button 
              onClick={() => onNavigate('products')}
              className="bg-[#D9232D] text-white font-bold py-3 px-8 rounded hover:bg-red-700 transition duration-300"
            >
              Shop Now
            </button>
          </div>
          <div className="flex justify-center">
            <div className="w-full max-w-md bg-white p-4 shadow-xl rounded-lg overflow-hidden">
                <img 
                    src="https://picsum.photos/id/1018/600/600" 
                    alt="Modern living room with yellow chair" 
                    className="w-full h-full object-cover rounded-md"
                />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;