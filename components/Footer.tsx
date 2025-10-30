import React, { useState } from 'react';

const FooterLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
    <li>
        <a href={href} className="text-gray-300 hover:text-white transition-colors duration-200">{children}</a>
    </li>
);

const Footer: React.FC = () => {
    const [email, setEmail] = useState('');

    const handleSubscribe = (e: React.FormEvent) => {
        e.preventDefault();
        if (email.trim() === '' || !email.includes('@')) {
            alert('Please enter a valid email address.');
            return;
        }
        alert(`Thank you for subscribing with ${email}!`);
        setEmail('');
    };

    return (
        <footer className="bg-[#D9232D] text-white">
            <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div>
                        <h4 className="font-bold text-lg mb-4">Top Categories</h4>
                        <ul className="space-y-2">
                            <FooterLink href="#">Fashion & Clothing</FooterLink>
                            <FooterLink href="#">Handicrafts</FooterLink>
                            <FooterLink href="#">Food & Beverages</FooterLink>
                            <FooterLink href="#">All Products</FooterLink>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold text-lg mb-4">About Store</h4>
                        <ul className="space-y-2">
                            <FooterLink href="#">About Us</FooterLink>
                            <FooterLink href="#">Contact</FooterLink>
                            <FooterLink href="#">Become a Seller</FooterLink>
                            <FooterLink href="#">Bulk Orders</FooterLink>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold text-lg mb-4">Social Media</h4>
                        <ul className="space-y-2">
                            <FooterLink href="#">Facebook</FooterLink>
                            <FooterLink href="#">Instagram</FooterLink>
                            <FooterLink href="#">Twitter</FooterLink>
                            <FooterLink href="#">YouTube</FooterLink>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold text-lg mb-4">Subscribe to our emails</h4>
                        <p className="text-gray-300 mb-4">Get the latest updates on new products and upcoming sales.</p>
                        <form className="flex" onSubmit={handleSubscribe}>
                            <input 
                                type="email" 
                                placeholder="Your email address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-4 py-2 text-gray-800 rounded-l-md focus:outline-none focus:ring-2 focus:ring-white"
                            />
                            <button type="submit" className="bg-gray-800 text-white font-semibold px-6 py-2 rounded-r-md hover:bg-black transition-colors duration-200">
                                Subscribe
                            </button>
                        </form>
                    </div>
                </div>
            </div>
            <div className="bg-[#B91C1C]">
                <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-4 text-center text-sm text-gray-200">
                    <p>© 2025 DIDI KI DUKAN. All rights reserved. | Products from SHGs - Empowering women entrepreneurs across India</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;