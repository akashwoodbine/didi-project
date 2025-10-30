import React from 'react';
import type { Invoice } from '../../types';

interface InvoiceManagementProps {
  invoices: Invoice[];
  setInvoices: React.Dispatch<React.SetStateAction<Invoice[]>>;
}

const InvoiceManagement: React.FC<InvoiceManagementProps> = ({ invoices, setInvoices }) => {

  const handleStatusChange = (invoiceId: string, newStatus: Invoice['status']) => {
    setInvoices(invoices.map(invoice => invoice.id === invoiceId ? { ...invoice, status: newStatus } : invoice));
  };

  const getStatusColor = (status: Invoice['status']) => {
    switch (status) {
      case 'Paid': return 'bg-green-200 text-green-800';
      case 'Pending': return 'bg-yellow-200 text-yellow-800';
      case 'Overdue': return 'bg-red-200 text-red-800';
      default: return 'bg-gray-200 text-gray-800';
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Invoice Management</h1>
      <div className="bg-white shadow-md rounded-lg overflow-x-auto">
        <table className="w-full table-auto">
          <thead>
            <tr className="bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
              <th className="py-3 px-6 text-left">Invoice ID</th>
              <th className="py-3 px-6 text-left">Customer</th>
              <th className="py-3 px-6 text-center">Issue Date</th>
              <th className="py-3 px-6 text-center">Due Date</th>
              <th className="py-3 px-6 text-center">Total</th>
              <th className="py-3 px-6 text-center">Status</th>
              <th className="py-3 px-6 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="text-gray-600 text-sm font-light">
            {invoices.map(invoice => (
              <tr key={invoice.id} className="border-b border-gray-200 hover:bg-gray-100">
                <td className="py-3 px-6 text-left whitespace-nowrap">
                    <div className="font-medium">{invoice.id}</div>
                    <div className="text-xs text-gray-500">Order: {invoice.orderId}</div>
                </td>
                <td className="py-3 px-6 text-left">{invoice.customerName}</td>
                <td className="py-3 px-6 text-center">{invoice.issueDate}</td>
                <td className="py-3 px-6 text-center">{invoice.dueDate}</td>
                <td className="py-3 px-6 text-center">₹{invoice.totalAmount.toLocaleString('en-IN')}</td>
                <td className="py-3 px-6 text-center">
                  <select 
                    value={invoice.status} 
                    onChange={(e) => handleStatusChange(invoice.id, e.target.value as Invoice['status'])}
                    className={`py-1 px-3 rounded-full text-xs appearance-none border-0 focus:outline-none focus:ring-2 focus:ring-gray-400 ${getStatusColor(invoice.status)}`}
                  >
                    <option>Pending</option>
                    <option>Paid</option>
                    <option>Overdue</option>
                  </select>
                </td>
                <td className="py-3 px-6 text-center">
                    <button className="bg-gray-200 text-gray-700 text-xs px-3 py-1 rounded-md hover:bg-gray-300">
                      View
                    </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InvoiceManagement;
