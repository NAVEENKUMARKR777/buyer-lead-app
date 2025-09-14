import { formatDate } from '@/lib/utils';

interface HistoryEntry {
  id: string;
  changedBy: string;
  changedAt: Date;
  diff: Record<string, { old: any; new: any }> | { action: string; fields: string[] };
  userName?: string;
  userEmail?: string;
}

interface BuyerHistoryProps {
  history: HistoryEntry[];
}

export default function BuyerHistory({ history }: BuyerHistoryProps) {
  if (history.length === 0) {
    return (
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">History</h3>
          <p className="text-sm text-gray-500">No history available.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Changes</h3>
        <div className="flow-root">
          <ul className="-mb-8">
            {history.map((entry, entryIdx) => (
              <li key={entry.id}>
                <div className="relative pb-8">
                  {entryIdx !== history.length - 1 ? (
                    <span
                      className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                      aria-hidden="true"
                    />
                  ) : null}
                  <div className="relative flex space-x-3">
                    <div>
                      <span className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center ring-8 ring-white">
                        <svg
                          className="h-5 w-5 text-white"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </span>
                    </div>
                    <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                      <div>
                        <p className="text-sm text-gray-500">
                          {entry.diff && 'action' in entry.diff ? (
                            <span>Buyer was created</span>
                          ) : (
                            <span>
                              Updated{' '}
                              {entry.diff && typeof entry.diff === 'object' && !('action' in entry.diff)
                                ? Object.keys(entry.diff).join(', ')
                                : 'fields'}
                            </span>
                          )}
                        </p>
                        {entry.diff && typeof entry.diff === 'object' && !('action' in entry.diff) && (
                          <div className="mt-2 space-y-1">
                            {Object.entries(entry.diff).map(([field, change]) => (
                              <div key={field} className="text-xs text-gray-600">
                                <span className="font-medium">{field}:</span>{' '}
                                <span className="text-red-600 line-through">
                                  {change.old === null || change.old === undefined ? 'empty' : String(change.old)}
                                </span>{' '}
                                →{' '}
                                <span className="text-green-600">
                                  {change.new === null || change.new === undefined ? 'empty' : String(change.new)}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="text-right text-sm whitespace-nowrap text-gray-500">
                        <div>{formatDate(entry.changedAt)}</div>
                        <div className="text-xs">
                          by {entry.userName || entry.userEmail || 'Unknown'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
