import { Ticket, ApiResponse, PaginatedTicketsResponse } from '@/app/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

// Simple check to ensure API_BASE_URL is defined early
if (typeof window !== 'undefined' && !API_BASE_URL) {
  console.error("NEXT_PUBLIC_API_URL is not defined. Please check your .env.local file.");
  // In a real app, you might want to throw an error or show a global message
}

// Helper to handle API responses
async function handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
  // const isJson = response.headers.get('content-type')?.includes('application/json');
  // const data = isJson ? await response.json() : null;
  const { data } = await response.json()

  if (!response.ok) {
    // If API returns structured errors, use them
    const errorMessage = data?.message || response.statusText || 'An unknown error occurred.';
    const errors = data?.errors || [];
    return { success: false, message: errorMessage, errors };
  }
  return { success: true, data: data as T };
}

// --- Tickets API Functions ---
export const ticketApi = {
  // GET /tickets (List + filter)
  getTickets: async (params?: URLSearchParams): Promise<ApiResponse<PaginatedTicketsResponse>> => {
    if (!API_BASE_URL) return { success: false, message: "API_BASE_URL is not configured." };
    try {
      const queryString = params ? `?${params.toString()}` : '';
      const response = await fetch(`${API_BASE_URL}/tickets${queryString}`, {
        cache: 'no-store', // Ensures data is always fresh for the dashboard
      });
      return handleResponse<PaginatedTicketsResponse>(response);
    } catch (error) {
      console.error('Network error in getTickets:', error);
      return { success: false, message: "Network error: Unable to connect to the API server." };
    }
  },

  // GET /tickets/:id (Read)
  getTicketById: async (id: string): Promise<ApiResponse<Ticket>> => {
    if (!API_BASE_URL) return { success: false, message: "API_BASE_URL is not configured." };
    try {
      const response = await fetch(`${API_BASE_URL}/tickets/${id}`, {
        cache: 'no-store', // Always fetch fresh data for editing
      });
      return handleResponse<Ticket>(response);
    } catch (error) {
      console.error('Network error in getTicketById:', error);
      return { success: false, message: "Network error: Unable to connect to the API server." };
    }
  },

  // POST /tickets (Create)
  createTicket: async (ticketData: Partial<Ticket>): Promise<ApiResponse<Ticket>> => {
    if (!API_BASE_URL) return { success: false, message: "API_BASE_URL is not configured." };
    try {
      const response = await fetch(`${API_BASE_URL}/tickets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ticketData),
      });
      return handleResponse<Ticket>(response);
    } catch (error) {
      console.error('Network error in createTicket:', error);
      return { success: false, message: "Network error: Unable to connect to the API server." };
    }
  },

  // PATCH /tickets/:id (Update)
  updateTicket: async (id: string, ticketData: Partial<Ticket>): Promise<ApiResponse<Ticket>> => {
    if (!API_BASE_URL) return { success: false, message: "API_BASE_URL is not configured." };
    try {
      const response = await fetch(`${API_BASE_URL}/tickets/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ticketData),
      });
      return handleResponse<Ticket>(response);
    } catch (error) {
      console.error('Network error in updateTicket:', error);
      return { success: false, message: "Network error: Unable to connect to the API server." };
    }
  },

  // DELETE /tickets/:id (Delete)
  deleteTicket: async (id: string): Promise<ApiResponse<null>> => {
    if (!API_BASE_URL) return { success: false, message: "API_BASE_URL is not configured." };
    try {
      const response = await fetch(`${API_BASE_URL}/tickets/${id}`, {
        method: 'DELETE',
      });
      // For delete, backend might return empty body or just a status.
      // handleResponse can still parse message if JSON is present.
      const isJson = response.headers.get('content-type')?.includes('application/json');
      const data = isJson ? await response.json() : null;

      if (response.ok) {
        return { success: true, message: data?.message || 'Ticket deleted successfully' };
      } else {
        return { success: false, message: data?.message || response.statusText || 'Failed to delete ticket.' };
      }
    } catch (error) {
      console.error('Network error in deleteTicket:', error);
      return { success: false, message: "Network error: Unable to connect to the API server." };
    }
  },
};