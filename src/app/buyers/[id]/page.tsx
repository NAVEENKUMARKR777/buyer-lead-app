import { Suspense } from 'react';
import { getBuyer, getBuyerHistory } from '@/lib/db/operations';
import { requireAuth } from '@/lib/auth';
import BuyerDetails from './components/BuyerDetails';
import BuyerHistory from './components/BuyerHistory';

interface BuyerPageProps {
  params: {
    id: string;
  };
}

export default async function BuyerPage({ params }: BuyerPageProps) {
  const user = await requireAuth();
  
  try {
    const [buyer, history] = await Promise.all([
      getBuyer(params.id, user.id),
      getBuyerHistory(params.id, 5)
    ]);

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Buyer Details</h1>
          <div className="flex space-x-3">
            <a
              href="/buyers"
              className="bg-gray-600 text-white hover:bg-gray-700 px-4 py-2 rounded-md text-sm font-medium"
            >
              Back to List
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Suspense fallback={<div>Loading buyer details...</div>}>
              <BuyerDetails buyer={buyer} />
            </Suspense>
          </div>
          
          <div>
            <Suspense fallback={<div>Loading history...</div>}>
              <BuyerHistory history={history} />
            </Suspense>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Buyer Not Found</h1>
        <p className="text-gray-600 mb-6">
          The buyer you're looking for doesn't exist or you don't have permission to view it.
        </p>
        <a
          href="/buyers"
          className="bg-blue-600 text-white hover:bg-blue-700 px-4 py-2 rounded-md text-sm font-medium"
        >
          Back to Buyers
        </a>
      </div>
    );
  }
}
