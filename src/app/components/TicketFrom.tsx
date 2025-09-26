// components/TicketForm.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Ticket } from '@/app/types';
import React from 'react';

interface TicketFormProps {
  initialData?: Partial<Ticket>;
  onSubmit: (formData: Partial<Ticket>) => void;
  isLoading?: boolean;
}

export default function TicketForm({ initialData, onSubmit, isLoading }: TicketFormProps) {
  const [formData, setFormData] = useState<Partial<Ticket>>({
    title: '',
    description: '',
    priority: 'MEDIUM', // Set Default priority
    status: 'OPEN',     // Set Default status
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isTouched, setIsTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    // Only update if initialData exists and has changed (e.g., for edit mode)
    if (initialData && Object.keys(initialData).length > 0) {
      setFormData((prev) => ({ ...prev, ...initialData }));
      // When initial data is set, assume fields are "touched" for validation display
      setIsTouched((Object.keys(initialData) as Array<keyof Partial<Ticket>>).reduce((acc, key) => ({ ...acc, [key]: true }), {}))
    }
  }, [initialData]);

  const validateField = useCallback((name: keyof Ticket, value: string) => {
    let error = '';
    switch (name) {
      case 'title':
        if (!value.trim()) error = 'Title is required.';
        else if (value.trim().length < 3) error = 'Title must be at least 3 characters.';
        else if (value.trim().length > 100) error = 'Title cannot exceed 100 characters.';
        break;
      case 'description':
        if (!value.trim()) error = 'Description is required.';
        else if (value.trim().length < 10) error = 'Description must be at least 10 characters.';
        else if (value.trim().length > 1000) error = 'Description cannot exceed 1000 characters.';
        break;
      case 'priority':
        const allowedPriorities: Ticket['priority'][] = ['LOW', 'MEDIUM', 'HIGH'];
        if (!value) error = 'Priority is required.';
        else if (!allowedPriorities.includes(value as Ticket['priority'])) error = 'Invalid priority selected.';
        break;
      case 'status':
        const allowedStatuses: Ticket['status'][] = ['OPEN', 'IN_PROGRESS', 'RESOLVED'];
        if (!value) error = 'Status is required.';
        else if (!allowedStatuses.includes(value as Ticket['status'])) error = 'Invalid status selected.';
        break;
      default:
        break;
    }
    return error;
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value as any }));

    // Validate on change if already touched or is a select (to show feedback immediately)
    if (isTouched[name] || e.target.tagName === 'SELECT') {
      setErrors((prev) => ({ ...prev, [name]: validateField(name as keyof Ticket, value) }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setIsTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name as keyof Ticket, value) }));
  };

  const validateForm = useCallback(() => {
    const newErrors: Record<string, string> = {};
    (Object.keys(formData) as Array<keyof Partial<Ticket>>).forEach((key) => {
      const value = formData[key] as string; // Assert to string for validation
      const error = validateField(key as keyof Ticket, value);
      if (error) {
        newErrors[key] = error;
      }
    });
    setErrors(newErrors);
    // Mark all fields as touched to show errors on initial submit attempt
    setIsTouched(
      (Object.keys(formData) as Array<keyof Partial<Ticket>>).reduce((acc, key) => ({ ...acc, [key]: true }), {})
    );
    return Object.keys(newErrors).length === 0;
  }, [formData, validateField]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-lg shadow-md border border-gray-200">
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
          Title
        </label>
        <input
          type="text"
          id="title"
          name="title"
          value={formData.title || ''}
          onChange={handleChange}
          onBlur={handleBlur}
          className={`mt-1 block w-full px-3 py-2 border ${
            errors.title ? 'border-red-500' : 'border-gray-300'
          } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
          aria-invalid={!!errors.title}
          aria-describedby="title-error"
          disabled={isLoading}
        />
        {errors.title && <p id="title-error" className="mt-1 text-sm text-red-600">{errors.title}</p>}
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description || ''}
          onChange={handleChange}
          onBlur={handleBlur}
          rows={4}
          className={`mt-1 block w-full px-3 py-2 border ${
            errors.description ? 'border-red-500' : 'border-gray-300'
          } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
          aria-invalid={!!errors.description}
          aria-describedby="description-error"
          disabled={isLoading}
        ></textarea>
        {errors.description && <p id="description-error" className="mt-1 text-sm text-red-600">{errors.description}</p>}
      </div>

      <div>
        <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
          Priority
        </label>
        <select
          id="priority"
          name="priority"
          value={formData.priority || ''}
          onChange={handleChange}
          onBlur={handleBlur}
          className={`mt-1 block w-full px-3 py-2 border ${
            errors.priority ? 'border-red-500' : 'border-gray-300'
          } bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
          aria-invalid={!!errors.priority}
          aria-describedby="priority-error"
          disabled={isLoading}
        >
          <option value="">Select Priority</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
        {errors.priority && <p id="priority-error" className="mt-1 text-sm text-red-600">{errors.priority}</p>}
      </div>

      <div>
        <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
          Status
        </label>
        <select
          id="status"
          name="status"
          value={formData.status || ''}
          onChange={handleChange}
          onBlur={handleBlur}
          className={`mt-1 block w-full px-3 py-2 border ${
            errors.status ? 'border-red-500' : 'border-gray-300'
          } bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
          aria-invalid={!!errors.status}
          aria-describedby="status-error"
          disabled={isLoading}
        >
          <option value="">Select Status</option>
          <option value="New">New</option>
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
          <option value="Closed">Closed</option>
        </select>
        {errors.status && <p id="status-error" className="mt-1 text-sm text-red-600">{errors.status}</p>}
      </div>

      <button
        type="submit"
        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        disabled={isLoading}
      >
        {isLoading ? (initialData ? 'Updating...' : 'Creating...') : (initialData ? 'Update Ticket' : 'Create Ticket')}
      </button>
    </form>
  );
}