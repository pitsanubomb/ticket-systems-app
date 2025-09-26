export interface Ticket {
  id: string;
  title: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
}

// export interface PaginatedTicketsResponse {
//   data:{
//     tickets: Ticket[];
//     totalTickets: number;
//     page: number;
//     pageSize: number;
//     totalPages: number; 
//   }
// }

export interface PaginatedTicketsResponse {
  tickets: Ticket[];
  totalTickets: number;
  page: number;
  pageSize: number;
  totalPages: number; 
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: { field: string; message: string }[];
}

export interface TicketQueryParams {
  status?: string;
  priority?: string;
  search?: string;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}