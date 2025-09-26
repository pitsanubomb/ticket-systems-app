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
    search: debouncedSearchTerm,
    status: localStatusFilter,
    priority: localPriorityFilter,
  }), [searchParams, debouncedSearchTerm, localStatusFilter, localPriorityFilter]);

  const { tickets, loading, error, totalPages, currentPage, refetch } = useTickets(currentQueryParams);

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
    <div className="container mx-auto p-4 max-w-7xl">

      {/* Header with Create Button */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Tickets Dashboard</h1>
          <p className="text-gray-600">Manage and track your support tickets</p>
        </div>
        <Link 
          href="/new-ticket" 
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-2 whitespace-nowrap"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Create New Ticket
        </Link>
      </div>

      {/* Filters Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search Input */}
          <div className="flex-1 min-w-0">
            <label htmlFor="search-input" className="block text-sm font-medium text-gray-700 mb-2">
              Search Tickets
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                id="search-input"
                type="text"
                placeholder="Search titles or descriptions..."
                value={localSearchTerm}
                onChange={handleSearchChange}
                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors placeholder-gray-500 text-gray-900"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div className="w-full lg:w-48">
            <label htmlFor="status-filter" className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              id="status-filter"
              value={localStatusFilter}
              onChange={handleStatusChange}
              className="block w-full py-3 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white text-gray-900"
            >
              <option value="">All Status</option>
              <option value="OPEN">Open</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLVED">Resolved</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div className="w-full lg:w-48">
            <label htmlFor="priority-filter" className="block text-sm font-medium text-gray-700 mb-2">
              Priority
            </label>
            <select
              id="priority-filter"
              value={localPriorityFilter}
              onChange={handlePriorityChange}
              className="block w-full py-3 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white text-gray-900"
            >
              <option value="">All Priorities</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>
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
            <TicketCard key={ticket.id} ticket={ticket} onDelete={refetch} />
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