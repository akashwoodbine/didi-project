
import React from 'react';
import { EmpowermentIcon, CraftsIcon, RuralDevIcon } from './icons/Icons';

interface InfoCardProps {
    icon: React.ReactNode;
    title: string;
    description: string;
}

const InfoCard: React.FC<InfoCardProps> = ({ icon, title, description }) => (
    <div className="bg-white p-8 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300 text-center flex flex-col items-center">
        <div className="mb-4">{icon}</div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">{title}</h3>
        <p className="text-gray-600 leading-relaxed">{description}</p>
    </div>
);


const About: React.FC = () => {
  return (
    <section className="bg-gray-50 py-24">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-light text-gray-800">About Self Help Groups (SHGs)</h2>
          <p className="text-gray-500 mt-2">Products from SHGs - Supporting rural women and traditional crafts</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <InfoCard 
                icon={<EmpowermentIcon />}
                title="Women Empowerment"
                description="Supporting women from Self Help Groups to become successful entrepreneurs and gain financial independence."
            />
            <InfoCard 
                icon={<CraftsIcon />}
                title="Traditional Crafts"
                description="Preserving and promoting traditional Indian handicrafts, textiles, and artisanal skills through SHG products."
            />
            <InfoCard 
                icon={<RuralDevIcon />}
                title="Rural Development"
                description="Creating sustainable livelihood opportunities in rural areas through the DAY-NRLM mission and SHG initiatives."
            />
        </div>
      </div>
    </section>
  );
};

export default About;
