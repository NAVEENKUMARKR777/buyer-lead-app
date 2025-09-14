'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';

export default function ExportPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);

    try {
      // Build query string from current filters
      const params = new URLSearchParams();
      const filters = ['search', 'city', 'propertyType', 'status', 'timeline', 'sortBy', 'sortOrder'];
      
      filters.forEach(filter => {
        const value = searchParams.get(filter);
        if (value) {
          params.set(filter, value);
        }
      });

      const response = await fetch(`/api/buyers/export?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error('Export failed');
      }

      // Get the filename from the response headers
      const contentDisposition = response.headers.get('content-disposition');
      const filename = contentDisposition
        ? contentDisposition.split('filename=')[1]?.replace(/"/g, '')
        : 'buyers.csv';

      // Create blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export error:', error);
      alert('Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const getCurrentFilters = () => {
    const filters = [];
    if (searchParams.get('search')) filters.push(`Search: "${searchParams.get('search')}"`);
    if (searchParams.get('city')) filters.push(`City: ${searchParams.get('city')}`);
    if (searchParams.get('propertyType')) filters.push(`Property Type: ${searchParams.get('propertyType')}`);
    if (searchParams.get('status')) filters.push(`Status: ${searchParams.get('status')}`);
    if (searchParams.get('timeline')) filters.push(`Timeline: ${searchParams.get('timeline')}`);
    return filters;
  };

  const currentFilters = getCurrentFilters();

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Export Buyers to CSV</h1>
        <p className="mt-2 text-sm text-gray-600">
          Export your buyer data to a CSV file for analysis and reporting.
        </p>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-2">Export Options</h2>
              <p className="text-sm text-gray-600">
                The export will include all buyers matching your current filters and search criteria.
              </p>
            </div>

            {currentFilters.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">Current Filters:</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  {currentFilters.map((filter, index) => (
                    <li key={index}>• {filter}</li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Export Format:</h3>
              <p className="text-sm text-gray-600">
                CSV file with the following columns: fullName, email, phone, city, propertyType, bhk, purpose, budgetMin, budgetMax, timeline, source, status, notes, tags, createdAt, updatedAt
              </p>
            </div>

            <div className="flex space-x-3">
              <Button
                onClick={handleExport}
                disabled={isExporting}
                className="flex-1"
              >
                {isExporting ? 'Exporting...' : 'Export to CSV'}
              </Button>
              <Button
                variant="outline"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
