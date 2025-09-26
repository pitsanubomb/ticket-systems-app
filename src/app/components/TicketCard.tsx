'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FaEdit, FaTrash } from 'react-icons/fa';
import { Ticket } from '@/app/types';
import { ticketApi } from '@/app/lib/api';
import React from 'react';

interface TicketCardProps {
  ticket: Ticket;
  onDelete?: () => void;
}

const getPriorityColor = (priority: Ticket['priority']) => {
  switch (priority) {
    case 'HIGH':
      return 'bg-red-200 text-red-800';
    case 'MEDIUM':
      return 'bg-yellow-200 text-yellow-800';
    case 'LOW':
      return 'bg-green-200 text-green-800';
    default:
      return 'bg-gray-200 text-gray-800';
  }
};

const getStatusColor = (status: Ticket['status']) => {
  switch (status) {
    case 'OPEN':
      return 'bg-indigo-200 text-indigo-800';
    case 'IN_PROGRESS':
      return 'bg-purple-200 text-purple-800';
    case 'RESOLVED':
      return 'bg-teal-200 text-teal-800';
    default:
      return 'bg-gray-200 text-gray-800';
  }
};

export default function TicketCard({ ticket, onDelete }: TicketCardProps) {
  const router = useRouter();

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this ticket? This action cannot be undone.')) {
      try {
        const result = await ticketApi.deleteTicket(ticket.id);

        if (result.success) {
          // Call the onDelete callback to refresh the data
          if (onDelete) {
            onDelete();
          } else {
            // Fallback to router.refresh if no callback provided
            router.refresh();
          }
          alert(result.message);
        } else {
          alert(`Failed to delete ticket: ${result.message}`);
        }
      } catch (error) {
        console.error('Error deleting ticket:', error);
        alert('An unexpected error occurred during deletion.');
      }
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 flex flex-col justify-between h-full hover:shadow-lg transition-shadow duration-200">
      <div>
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-semibold text-gray-900 line-clamp-2">{ticket.title}</h3>
          <div className="flex space-x-3 ml-4"> {/* Increased space-x */}
            <Link href={`/edit-ticket/${ticket.id}`} className="text-blue-600 hover:text-blue-800 transform hover:scale-110 transition-transform duration-200" title="Edit Ticket">
              <FaEdit className="w-5 h-5" />
            </Link>
            <button onClick={handleDelete} className="text-red-600 hover:text-red-800 transform hover:scale-110 transition-transform duration-200" title="Delete Ticket">
              <FaTrash className="w-5 h-5" />
            </button>
          </div>
        </div>
        <p className="text-gray-600 mb-4 text-sm line-clamp-4">{ticket.description}</p>
      </div>
      <div className="mt-auto"> {/* Pushes priority/status to the bottom */}
        <div className="flex justify-between items-center text-sm mb-2">
          <span className={`px-3 py-1 rounded-full ${getPriorityColor(ticket.priority)} font-medium text-xs`}>
            {ticket.priority}
          </span>
          <span className={`px-3 py-1 rounded-full ${getStatusColor(ticket.status)} font-medium text-xs`}>
            {ticket.status}
          </span>
        </div>
      </div>
    </div>
  );
}