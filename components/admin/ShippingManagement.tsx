import React, { useState, useEffect } from 'react';
import type { AdminShippingSettings, ShippingZone, CourierService } from '../../types';
import { apiAdminFetchShippingSettings, apiAdminUpdateShippingSettings } from '../../api/apiService';
import { DeleteIcon, EditIcon } from '../icons/Icons';
import LoadingSpinner from '../LoadingSpinner';

const ShippingManagement: React.FC = () => {
    const [settings, setSettings] = useState<AdminShippingSettings | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [notification, setNotification] = useState('');

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                setLoading(true);
                const data = await apiAdminFetchShippingSettings();
                setSettings(data);
            } catch (err) {
                setError('Failed to load shipping settings.');
            } finally {
                setLoading(false);
            }
        };
        fetchSettings();
    }, []);
    
    useEffect(() => {
        if (notification) {
            const timer = setTimeout(() => setNotification(''), 3000);
            return () => clearTimeout(timer);
        }
    }, [notification]);

    const handleSave = async () => {
        if (!settings) return;
        setSaving(true);
        try {
            await apiAdminUpdateShippingSettings(settings);
            setNotification('Settings saved successfully!');
        } catch (err) {
            setError('Failed to save settings.');
        } finally {
            setSaving(false);
        }
    };

    const handleZoneChange = (zoneId: string, field: 'name' | 'pinCodes', value: string | string[]) => {
        if (!settings) return;
        const updatedZones = settings.zones.map(zone => 
            zone.id === zoneId ? { ...zone, [field]: value } : zone
        );
        setSettings({ ...settings, zones: updatedZones });
    };

    const addZone = () => {
        if (!settings) return;
        const newZone: ShippingZone = { id: `zone_${Date.now()}`, name: 'New Zone', pinCodes: [] };
        setSettings({ ...settings, zones: [...settings.zones, newZone] });
    };

    const deleteZone = (zoneId: string) => {
        if (!settings) return;
        setSettings({ ...settings, zones: settings.zones.filter(z => z.id !== zoneId) });
    };
    
    const handleCourierChange = (courierId: string, field: keyof CourierService, value: string | boolean) => {
        if (!settings) return;
        const updatedCouriers = settings.couriers.map(c => 
            c.id === courierId ? { ...c, [field]: value } : c
        );
        setSettings({ ...settings, couriers: updatedCouriers });
    };

    if (loading) return <div className="flex justify-center items-center h-full"><LoadingSpinner size={12} /></div>;
    if (error) return <p className="text-center text-red-500 p-8">{error}</p>;
    if (!settings) return null;

    return (
        <div className="p-8 space-y-8">
            {notification && (
                <div className="fixed top-24 right-8 z-50 p-4 rounded-lg shadow-xl text-white bg-green-500">
                    {notification}
                </div>
            )}
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800">Shipping Management</h1>
                <button onClick={handleSave} disabled={saving} className="bg-[#D9232D] text-white px-6 py-2 rounded-md hover:bg-red-700 disabled:opacity-50">
                    {saving ? 'Saving...' : 'Save All Changes'}
                </button>
            </div>

            {/* Cost Rules */}
            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Shipping Cost Rules</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Free Shipping Threshold (₹)</label>
                        <input
                            type="number"
                            value={settings.freeShippingThreshold}
                            onChange={e => setSettings({ ...settings, freeShippingThreshold: Number(e.target.value) })}
                            className="mt-1 w-full p-2 border rounded-md"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Flat Rate Shipping (₹)</label>
                        <input
                            type="number"
                            value={settings.flatRate}
                            onChange={e => setSettings({ ...settings, flatRate: Number(e.target.value) })}
                            className="mt-1 w-full p-2 border rounded-md"
                        />
                    </div>
                </div>
            </div>

            {/* Delivery Zones */}
            <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-gray-800">Delivery Zones</h2>
                    <button onClick={addZone} className="text-sm bg-gray-700 text-white px-3 py-1 rounded-md hover:bg-gray-800">+ Add Zone</button>
                </div>
                <div className="space-y-4">
                    {settings.zones.map(zone => (
                        <div key={zone.id} className="border p-4 rounded-md space-y-2">
                            <div className="flex items-center justify-between">
                                <input
                                    value={zone.name}
                                    onChange={e => handleZoneChange(zone.id, 'name', e.target.value)}
                                    className="font-semibold text-lg border-b-2 border-transparent focus:border-gray-400 focus:outline-none"
                                />
                                <button onClick={() => deleteZone(zone.id)} className="text-gray-500 hover:text-red-500"><DeleteIcon /></button>
                            </div>
                            <textarea
                                value={zone.pinCodes.join(', ')}
                                onChange={e => handleZoneChange(zone.id, 'pinCodes', e.target.value.split(',').map(p => p.trim()))}
                                placeholder="Enter Pin Codes, separated by commas"
                                className="w-full p-2 border rounded-md text-sm"
                                rows={2}
                            />
                        </div>
                    ))}
                </div>
            </div>
            
            {/* Courier Services */}
            <div className="bg-white p-6 rounded-lg shadow-md">
                 <h2 className="text-xl font-bold text-gray-800 mb-4">Courier Services</h2>
                 <div className="space-y-2">
                    {settings.couriers.map(courier => (
                        <div key={courier.id} className="flex items-center justify-between p-2 border-b">
                           <input 
                                value={courier.name}
                                onChange={e => handleCourierChange(courier.id, 'name', e.target.value)}
                                className="font-medium border-b-2 border-transparent focus:border-gray-400 focus:outline-none"
                           />
                           <div className="flex items-center space-x-4">
                               <label className="flex items-center space-x-2 cursor-pointer">
                                   <input 
                                        type="checkbox"
                                        checked={courier.active}
                                        onChange={e => handleCourierChange(courier.id, 'active', e.target.checked)}
                                        className="h-4 w-4 rounded text-red-600 focus:ring-red-500"
                                   />
                                   <span className="text-sm">Active</span>
                               </label>
                           </div>
                        </div>
                    ))}
                 </div>
            </div>

        </div>
    );
};

export default ShippingManagement;