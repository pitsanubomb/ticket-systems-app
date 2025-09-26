// hooks/useTicket.ts
import { useState, useEffect, useCallback } from 'react';
import { Ticket } from '@/app/types';
import { ticketApi } from '@/app/lib/api';

interface UseTicketResult {
  ticket: Ticket | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useTicket(id: string | undefined): UseTicketResult {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTicket = useCallback(async () => {
    if (!id) {
      setLoading(false);
      setTicket(null); // Ensure ticket is null if no ID
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await ticketApi.getTicketById(id);
      if (result.success && result.data) {
        setTicket(result.data);
      } else {
        setTicket(null);
        setError(result.message || 'Ticket not found or failed to fetch.');
      }
    } catch (err) {
      console.error('Error in useTicket hook:', err);
      setTicket(null);
      setError('An unexpected network error occurred while fetching the ticket.');
    } finally {
      setLoading(false);
    }
  }, [id]); // Depend on ID to refetch when ID changes

  useEffect(() => {
    fetchTicket();
  }, [fetchTicket]);

  const refetch = () => {
    fetchTicket();
  };

  return { ticket, loading, error, refetch };
}