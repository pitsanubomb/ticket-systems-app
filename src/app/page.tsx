'use client';

import { useState, Suspense, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import TicketCard from '@/app/components/TicketCard';
import TicketCardSkeleton from '@/app/components/TicketCardSkeleton';
import LoadingSpinner from '@/app/components/LoadingSpinner'; // Used for initial client component load
import ErrorMessage from '@/app/components/ErrorMessage';
import Pagination from '@/app/components/Pagination';
import { useTickets } from '@/app/hooks/useTickets';
import { useDebounce } from '@/app/hooks/useDebounce';
import { TicketQueryParams } from '@/app/types';
import React from 'react'; // Import React

function TicketsListContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Local state for filter inputs
  const [localSearchTerm, setLocalSearchTerm] = useState(searchParams.get('search') || '');
  const [localStatusFilter, setLocalStatusFilter] = useState(searchParams.get('status') || '');
  const [localPriorityFilter, setLocalPriorityFilter] = useState(searchParams.get('priority') || '');

  // Debounce the search term to prevent rapid API calls
  const debouncedSearchTerm = useDebounce(localSearchTerm, 500);

  // Memoize queryParams to ensure useTickets only re-fetches when actual parameters change
  const currentQueryParams: TicketQueryParams = React.useMemo(() => ({
    page: parseInt(searchParams.get('page') || '1'),
    pageSize: parseInt(searchParams.get('pageSize') || '10'),
    sortBy: searchParams.get('sortBy') || 'createdAt',
    sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc',
    search: debouncedSearchTerm,
    status: localStatusFilter,
    priority: localPriorityFilter,
  }), [searchParams, debouncedSearchTerm, localStatusFilter, localPriorityFilter]);

  const { tickets, loading, error, totalPages, currentPage } = useTickets(currentQueryParams);

  // Function to build and push new URLSearchParams
  const updateUrl = useCallback((newQueryParams: Partial<TicketQueryParams>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(newQueryParams).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.set(key, String(value));
      } else {
        params.delete(key);
      }
    });
    router.push(`/?${params.toString()}`);
    // No router.refresh() here, as useTickets hook will refetch when currentQueryParams change,
    // which in turn happens when searchParams change from router.push().
  }, [router, searchParams]);

  // Handle input changes
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalSearchTerm(e.target.value);
    // Debounce takes care of when to actually update the URL
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value;
    setLocalStatusFilter(newStatus);
    updateUrl({ status: newStatus, page: 1 }); // Reset to page 1 on filter change
  };

  const handlePriorityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newPriority = e.target.value;
    setLocalPriorityFilter(newPriority);
    updateUrl({ priority: newPriority, page: 1 }); // Reset to page 1 on filter change
  };

  const handlePageChange = (pageNumber: number) => {
    updateUrl({ page: pageNumber });
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Tickets Dashboard</h1>

      <div className="flex flex-col md:flex-row justify-between items-center mb-6 space-y-4 md:space-y-0 md:space-x-4">
        <Link href="/new-ticket" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded shadow-lg transition-all duration-300 w-full md:w-auto text-center">
          Create New Ticket
        </Link>
        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4 w-full md:w-auto">
          <input
            type="text"
            placeholder="Search titles or descriptions..."
            value={localSearchTerm}
            onChange={handleSearchChange}
            className="p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 w-full sm:w-auto transition-colors"
          />
          <select
            value={localStatusFilter}
            onChange={handleStatusChange}
            className="p-2 border border-gray-300 rounded-md w-full sm:w-auto focus:ring-blue-500 focus:border-blue-500 transition-colors"
          >
            <option value="">All Statuses</option>
            <option value="New">New</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
          <select
            value={localPriorityFilter}
            onChange={handlePriorityChange}
            className="p-2 border border-gray-300 rounded-md w-full sm:w-auto focus:ring-blue-500 focus:border-blue-500 transition-colors"
          >
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>
      </div>

      <ErrorMessage message={error} />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: currentQueryParams.pageSize || 10 }).map((_, i) => (
            <TicketCardSkeleton key={i} />
          ))}
        </div>
      ) : tickets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {tickets.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} />
          ))}
        </div>
      ) : (
        <p className="text-gray-600 col-span-full text-center py-8">No tickets found matching your criteria.</p>
      )}

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
      />
    </div>
  );
}

// Main Page Component, uses Suspense to defer client component rendering
export default function DashboardPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}> {/* Shows spinner while client component is hydrating */}
      <TicketsListContent />
    </Suspense>
  );
}