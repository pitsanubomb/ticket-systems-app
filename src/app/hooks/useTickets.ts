// hooks/useTickets.ts
import { useState, useEffect, useCallback, useRef } from 'react';
import { Ticket, TicketQueryParams } from '@/app/types';
import { ticketApi } from '@/app/lib/api';

interface UseTicketsResult {
  tickets: Ticket[];
  loading: boolean;
  error: string | null;
  totalTickets: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  refetch: () => void; // Function to manually trigger a refetch
}

export function useTickets(params: TicketQueryParams): UseTicketsResult {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalTickets, setTotalTickets] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(params.page || 1);
  const [pageSize, setPageSize] = useState(params.pageSize || 10);

  // Use a ref to store the latest params without triggering effect on every render
  const latestParams = useRef(params);
  useEffect(() => {
    latestParams.current = params;
  }, [params]);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const queryParams = new URLSearchParams();
      if (latestParams.current.status) queryParams.append('status', latestParams.current.status);
      if (latestParams.current.priority) queryParams.append('priority', latestParams.current.priority);
      if (latestParams.current.search) queryParams.append('search', latestParams.current.search);
      queryParams.append('page', (latestParams.current.page || 1).toString());
      queryParams.append('page-size', (latestParams.current.pageSize || 10).toString());
      if (latestParams.current.sortBy) queryParams.append('sortBy', latestParams.current.sortBy);
      if (latestParams.current.sortOrder) queryParams.append('sortOrder', latestParams.current.sortOrder);

      const result = await ticketApi.getTickets(queryParams);

      if (result.success && result.data) {
        setTickets(result.data.tickets);
        setTotalTickets(result.data.totalTickets);
        setTotalPages(result.data.totalPages);
        setCurrentPage(result.data.page);
        setPageSize(result.data.pageSize);
      } else {
        setError(result.message || 'Failed to fetch tickets.');
        setTickets([]);
        setTotalTickets(0);
        setTotalPages(0);
      }
    } catch (err) {
      console.error('Error in useTickets hook:', err);
      setError('An unexpected network error occurred while fetching tickets.');
      setTickets([]);
      setTotalTickets(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, []); // Dependencies are stable because we use a ref for params

  useEffect(() => {
    // This ensures fetchTickets is called only when relevant params change
    fetchTickets();
  }, [params, fetchTickets]); // fetchTickets is stable due to useCallback

  const refetch = () => {
    fetchTickets();
  };

  return {
    tickets,
    loading,
    error,
    totalTickets,
    totalPages,
    currentPage,
    pageSize,
    refetch,
  };
}