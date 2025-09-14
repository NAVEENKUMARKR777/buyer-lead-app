import { Suspense } from 'react';
import { getBuyers } from '@/lib/db/operations';
import { requireAuth } from '@/lib/auth';
import { buyerFiltersSchema } from '@/lib/validations/buyer';
import BuyersList from './components/BuyersList';
import BuyersFilters from './components/BuyersFilters';

interface BuyersPageProps {
  searchParams: Promise<{
    page?: string;
    search?: string;
    city?: string;
    propertyType?: string;
    status?: string;
    timeline?: string;
    sortBy?: string;
    sortOrder?: string;
  }>;
}

export default async function BuyersPage({ searchParams }: BuyersPageProps) {
  const user = await requireAuth();
  const params = await searchParams;
  
  const filters = {
    page: parseInt(params.page || '1'),
    limit: 10,
    search: params.search || undefined,
    city: params.city || undefined,
    propertyType: params.propertyType || undefined,
    status: params.status || undefined,
    timeline: params.timeline || undefined,
    sortBy: (params.sortBy || 'updatedAt') as 'updatedAt' | 'createdAt' | 'fullName',
    sortOrder: (params.sortOrder || 'desc') as 'asc' | 'desc',
  };

  const validatedFilters = buyerFiltersSchema.parse(filters);
  const result = await getBuyers(validatedFilters, user.id);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Buyer Leads</h1>
          <p className="text-gray-600 mt-1">Manage and track your buyer leads</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <a
            href="/buyers/import"
            className="bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 px-6 py-3 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
            </svg>
            Import CSV
          </a>
          <a
            href="/buyers/export"
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 px-6 py-3 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export CSV
          </a>
        </div>
      </div>

      <Suspense fallback={
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="h-10 bg-gray-200 rounded"></div>
              <div className="h-10 bg-gray-200 rounded"></div>
              <div className="h-10 bg-gray-200 rounded"></div>
              <div className="h-10 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      }>
        <BuyersFilters currentFilters={params} />
      </Suspense>

      <Suspense fallback={
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      }>
        <BuyersList initialData={result} currentFilters={params} />
      </Suspense>
    </div>
  );
}
