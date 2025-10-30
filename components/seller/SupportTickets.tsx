import React, { useState, useMemo } from 'react';
import type { User, SupportTicket, SupportTicketMessage } from '../../types';

interface SupportTicketsProps {
  currentUser: User;
  tickets: SupportTicket[];
  setTickets: React.Dispatch<React.SetStateAction<SupportTicket[]>>;
}

const SupportTickets: React.FC<SupportTicketsProps> = ({ currentUser, tickets, setTickets }) => {
  const [view, setView] = useState<'list' | 'new' | 'detail'>('list');
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [newTicketData, setNewTicketData] = useState({ subject: '', message: '' });

  const sellerTickets = useMemo(() => {
    return tickets
      .filter(t => t.sellerId === currentUser.id)
      .sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime());
  }, [tickets, currentUser.id]);

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const newTicket: SupportTicket = {
      id: `TKT${String(Date.now()).slice(-4)}`,
      sellerId: currentUser.id,
      subject: newTicketData.subject,
      status: 'Open',
      createdDate: new Date().toISOString().split('T')[0],
      lastUpdated: new Date().toISOString().split('T')[0],
      messages: [{
        sender: 'Seller',
        message: newTicketData.message,
        timestamp: new Date().toISOString()
      }]
    };
    setTickets(prev => [newTicket, ...prev]);
    setNewTicketData({ subject: '', message: '' });
    setView('list');
  };
  
  const handleViewTicket = (ticket: SupportTicket) => {
      setSelectedTicket(ticket);
      setView('detail');
  }

  const getStatusBadge = (status: SupportTicket['status']) => {
    switch (status) {
      case 'Open': return <span className="px-2 py-1 text-xs font-semibold text-blue-800 bg-blue-200 rounded-full">Open</span>;
      case 'In Progress': return <span className="px-2 py-1 text-xs font-semibold text-yellow-800 bg-yellow-200 rounded-full">In Progress</span>;
      case 'Resolved': return <span className="px-2 py-1 text-xs font-semibold text-green-800 bg-green-200 rounded-full">Resolved</span>;
      default: return null;
    }
  };

  const renderList = () => (
    <div className="bg-white shadow-md rounded-lg overflow-x-auto">
      <table className="w-full table-auto">
        <thead>
          <tr className="bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
            <th className="py-3 px-6 text-left">Ticket ID</th>
            <th className="py-3 px-6 text-left">Subject</th>
            <th className="py-3 px-6 text-center">Last Updated</th>
            <th className="py-3 px-6 text-center">Status</th>
            <th className="py-3 px-6 text-center">Action</th>
          </tr>
        </thead>
        <tbody className="text-gray-600 text-sm font-light">
          {sellerTickets.map(ticket => (
            <tr key={ticket.id} className="border-b border-gray-200 hover:bg-gray-100">
              <td className="py-3 px-6 text-left font-medium">{ticket.id}</td>
              <td className="py-3 px-6 text-left">{ticket.subject}</td>
              <td className="py-3 px-6 text-center">{ticket.lastUpdated}</td>
              <td className="py-3 px-6 text-center">{getStatusBadge(ticket.status)}</td>
              <td className="py-3 px-6 text-center">
                <button onClick={() => handleViewTicket(ticket)} className="bg-gray-200 text-gray-700 text-xs px-3 py-1 rounded-md hover:bg-gray-300">View</button>
              </td>
            </tr>
          ))}
          {sellerTickets.length === 0 && (
            <tr><td colSpan={5} className="text-center py-6 text-gray-500">You have no support tickets.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );

  const renderNewForm = () => (
    <div className="bg-white shadow-md rounded-lg p-6 max-w-2xl mx-auto">
      <form onSubmit={handleCreateTicket} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Subject</label>
          <input
            type="text"
            value={newTicketData.subject}
            onChange={e => setNewTicketData({ ...newTicketData, subject: e.target.value })}
            className="mt-1 w-full p-2 border rounded-md"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Message</label>
          <textarea
            value={newTicketData.message}
            onChange={e => setNewTicketData({ ...newTicketData, message: e.target.value })}
            className="mt-1 w-full p-2 border rounded-md"
            rows={5}
            required
          />
        </div>
        <div className="flex justify-end space-x-4">
          <button type="button" onClick={() => setView('list')} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">Cancel</button>
          <button type="submit" className="px-4 py-2 bg-[#D9232D] text-white rounded hover:bg-red-700">Submit Ticket</button>
        </div>
      </form>
    </div>
  );
  
  const renderDetailView = () => (
    <div className="bg-white shadow-md rounded-lg p-6">
        <div className="border-b pb-4 mb-4">
            <h2 className="text-xl font-bold">Ticket: {selectedTicket?.id}</h2>
            <p className="text-gray-700"><strong>Subject:</strong> {selectedTicket?.subject}</p>
            <p className="text-gray-600 text-sm"><strong>Status:</strong> {getStatusBadge(selectedTicket?.status || 'Open')}</p>
        </div>
        <div className="space-y-4 max-h-96 overflow-y-auto">
            {selectedTicket?.messages.map((msg, index) => (
                <div key={index} className={`p-4 rounded-lg ${msg.sender === 'Seller' ? 'bg-blue-50 text-blue-900' : 'bg-gray-100 text-gray-900'}`}>
                    <p className="font-bold text-sm">{msg.sender}</p>
                    <p className="text-sm">{msg.message}</p>
                    <p className="text-xs text-right text-gray-500 mt-2">{new Date(msg.timestamp).toLocaleString()}</p>
                </div>
            ))}
        </div>
    </div>
  );


  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Support Tickets</h1>
        {view === 'list' && (
          <button onClick={() => setView('new')} className="bg-[#D9232D] text-white px-4 py-2 rounded-md hover:bg-red-700">
            Create New Ticket
          </button>
        )}
        {(view === 'new' || view === 'detail') && (
            <button onClick={() => setView('list')} className="text-sm font-medium text-[#D9232D] hover:text-red-700">
                &larr; Back to All Tickets
            </button>
        )}
      </div>
      {view === 'list' && renderList()}
      {view === 'new' && renderNewForm()}
      {view === 'detail' && renderDetailView()}
    </div>
  );
};

export default SupportTickets;
