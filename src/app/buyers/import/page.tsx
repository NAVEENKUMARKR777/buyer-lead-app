'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

export default function ImportPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState<{
    success: number;
    errors: Array<{ row: number; message: string }>;
  } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResult(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setIsUploading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/buyers/import', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Import failed');
      }

      setResult(data);
    } catch (error) {
      setResult({
        success: 0,
        errors: [{ row: 0, message: error instanceof Error ? error.message : 'Unknown error' }],
      });
    } finally {
      setIsUploading(false);
    }
  };

  const downloadTemplate = () => {
    const csvContent = [
      'fullName,email,phone,city,propertyType,bhk,purpose,budgetMin,budgetMax,timeline,source,notes,tags,status',
      'John Doe,john@example.com,9876543210,Chandigarh,Apartment,2,Buy,5000000,8000000,3-6m,Website,Interested in 2BHK apartment,urgent;premium,New',
      'Jane Smith,,9876543211,Mohali,Villa,3,Buy,10000000,15000000,0-3m,Referral,Looking for villa with garden,premium,Qualified'
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'buyers_template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Import Buyers from CSV</h1>
        <p className="mt-2 text-sm text-gray-600">
          Upload a CSV file to import multiple buyers at once. Maximum 200 rows allowed.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Upload CSV File</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="file" className="block text-sm font-medium text-gray-700 mb-2">
                  Select CSV File
                </label>
                <input
                  id="file"
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>

              <div className="flex space-x-3">
                <Button
                  type="submit"
                  disabled={!file || isUploading}
                  className="flex-1"
                >
                  {isUploading ? 'Importing...' : 'Import Buyers'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">CSV Format</h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">Required Headers:</h3>
                <p className="text-sm text-gray-600">
                  fullName, email, phone, city, propertyType, bhk, purpose, budgetMin, budgetMax, timeline, source, notes, tags, status
                </p>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">Required Fields:</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• fullName, phone, city, propertyType, purpose, timeline, source</li>
                  <li>• bhk (required for Apartment/Villa)</li>
                  <li>• email (optional)</li>
                  <li>• budgetMin, budgetMax (optional, but max ≥ min)</li>
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">Valid Values:</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• city: Chandigarh, Mohali, Zirakpur, Panchkula, Other</li>
                  <li>• propertyType: Apartment, Villa, Plot, Office, Retail</li>
                  <li>• bhk: 1, 2, 3, 4, Studio</li>
                  <li>• purpose: Buy, Rent</li>
                  <li>• timeline: 0-3m, 3-6m, &gt;6m, Exploring</li>
                  <li>• source: Website, Referral, Walk-in, Call, Other</li>
                  <li>• status: New, Qualified, Contacted, Visited, Negotiation, Converted, Dropped</li>
                </ul>
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={downloadTemplate}
                className="w-full"
              >
                Download Template
              </Button>
            </div>
          </div>
        </div>
      </div>

      {result && (
        <div className="mt-6 bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Import Results</h2>
            
            <div className="mb-4">
              <div className="flex items-center space-x-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">
                      {result.success} buyers imported successfully
                    </p>
                  </div>
                </div>
                
                {result.errors.length > 0 && (
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                        <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-900">
                        {result.errors.length} errors
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {result.errors.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">Errors:</h3>
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                  <div className="max-h-40 overflow-y-auto">
                    {result.errors.map((error, index) => (
                      <div key={index} className="text-sm text-red-600 mb-1">
                        Row {error.row}: {error.message}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-4 flex justify-end">
              <Button onClick={() => router.push('/buyers')}>
                View All Buyers
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
