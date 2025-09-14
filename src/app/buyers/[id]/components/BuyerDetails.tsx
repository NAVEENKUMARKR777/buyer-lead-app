'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { updateBuyerSchema, type UpdateBuyerInput } from '@/lib/validations/buyer';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

interface Buyer {
  id: string;
  fullName: string;
  email?: string;
  phone: string;
  city: string;
  propertyType: string;
  bhk?: string;
  purpose: string;
  budgetMin?: number;
  budgetMax?: number;
  timeline: string;
  source: string;
  status: string;
  notes?: string;
  tags: string[];
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

interface BuyerDetailsProps {
  buyer: Buyer;
}

export default function BuyerDetails({ buyer }: BuyerDetailsProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<UpdateBuyerInput>({
    resolver: zodResolver(updateBuyerSchema),
    defaultValues: {
      ...buyer,
      updatedAt: buyer.updatedAt,
    },
  });

  const propertyType = watch('propertyType');

  const onSubmit = async (data: UpdateBuyerInput) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`/api/buyers/${buyer.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update buyer');
      }

      const updatedBuyer = await response.json();
      setIsEditing(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    reset();
    setIsEditing(false);
    setError(null);
  };

  const formatBudget = (min?: number, max?: number) => {
    if (!min && !max) return 'Not specified';
    if (min && max) return `${formatCurrency(min)} - ${formatCurrency(max)}`;
    if (min) return `${formatCurrency(min)}+`;
    if (max) return `Up to ${formatCurrency(max)}`;
    return 'Not specified';
  };

  if (isEditing) {
    return (
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-6">Edit Buyer</h2>

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <input type="hidden" {...register('id')} />
            <input type="hidden" {...register('updatedAt')} />

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <Label htmlFor="fullName">Full Name *</Label>
                <Input
                  id="fullName"
                  {...register('fullName')}
                  className={errors.fullName ? 'border-red-300' : ''}
                />
                {errors.fullName && (
                  <p className="mt-1 text-sm text-red-600">{errors.fullName.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  {...register('email')}
                  className={errors.email ? 'border-red-300' : ''}
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="phone">Phone *</Label>
              <Input
                id="phone"
                {...register('phone')}
                className={errors.phone ? 'border-red-300' : ''}
              />
              {errors.phone && (
                <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <Label htmlFor="city">City *</Label>
                <Select
                  id="city"
                  {...register('city')}
                  className={errors.city ? 'border-red-300' : ''}
                >
                  <option value="Chandigarh">Chandigarh</option>
                  <option value="Mohali">Mohali</option>
                  <option value="Zirakpur">Zirakpur</option>
                  <option value="Panchkula">Panchkula</option>
                  <option value="Other">Other</option>
                </Select>
                {errors.city && (
                  <p className="mt-1 text-sm text-red-600">{errors.city.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="propertyType">Property Type *</Label>
                <Select
                  id="propertyType"
                  {...register('propertyType')}
                  className={errors.propertyType ? 'border-red-300' : ''}
                >
                  <option value="Apartment">Apartment</option>
                  <option value="Villa">Villa</option>
                  <option value="Plot">Plot</option>
                  <option value="Office">Office</option>
                  <option value="Retail">Retail</option>
                </Select>
                {errors.propertyType && (
                  <p className="mt-1 text-sm text-red-600">{errors.propertyType.message}</p>
                )}
              </div>
            </div>

            {propertyType && ['Apartment', 'Villa'].includes(propertyType) && (
              <div>
                <Label htmlFor="bhk">BHK *</Label>
                <Select
                  id="bhk"
                  {...register('bhk')}
                  className={errors.bhk ? 'border-red-300' : ''}
                >
                  <option value="1">1 BHK</option>
                  <option value="2">2 BHK</option>
                  <option value="3">3 BHK</option>
                  <option value="4">4 BHK</option>
                  <option value="Studio">Studio</option>
                </Select>
                {errors.bhk && (
                  <p className="mt-1 text-sm text-red-600">{errors.bhk.message}</p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <Label htmlFor="purpose">Purpose *</Label>
                <Select
                  id="purpose"
                  {...register('purpose')}
                  className={errors.purpose ? 'border-red-300' : ''}
                >
                  <option value="Buy">Buy</option>
                  <option value="Rent">Rent</option>
                </Select>
                {errors.purpose && (
                  <p className="mt-1 text-sm text-red-600">{errors.purpose.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="timeline">Timeline *</Label>
                <Select
                  id="timeline"
                  {...register('timeline')}
                  className={errors.timeline ? 'border-red-300' : ''}
                >
                  <option value="0-3m">0-3 months</option>
                  <option value="3-6m">3-6 months</option>
                  <option value=">6m">More than 6 months</option>
                  <option value="Exploring">Exploring</option>
                </Select>
                {errors.timeline && (
                  <p className="mt-1 text-sm text-red-600">{errors.timeline.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <Label htmlFor="budgetMin">Minimum Budget (INR)</Label>
                <Input
                  id="budgetMin"
                  type="number"
                  {...register('budgetMin', { valueAsNumber: true })}
                  className={errors.budgetMin ? 'border-red-300' : ''}
                />
                {errors.budgetMin && (
                  <p className="mt-1 text-sm text-red-600">{errors.budgetMin.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="budgetMax">Maximum Budget (INR)</Label>
                <Input
                  id="budgetMax"
                  type="number"
                  {...register('budgetMax', { valueAsNumber: true })}
                  className={errors.budgetMax ? 'border-red-300' : ''}
                />
                {errors.budgetMax && (
                  <p className="mt-1 text-sm text-red-600">{errors.budgetMax.message}</p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="source">Source *</Label>
              <Select
                id="source"
                {...register('source')}
                className={errors.source ? 'border-red-300' : ''}
              >
                <option value="Website">Website</option>
                <option value="Referral">Referral</option>
                <option value="Walk-in">Walk-in</option>
                <option value="Call">Call</option>
                <option value="Other">Other</option>
              </Select>
              {errors.source && (
                <p className="mt-1 text-sm text-red-600">{errors.source.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="status">Status *</Label>
              <Select
                id="status"
                {...register('status')}
                className={errors.status ? 'border-red-300' : ''}
              >
                <option value="New">New</option>
                <option value="Qualified">Qualified</option>
                <option value="Contacted">Contacted</option>
                <option value="Visited">Visited</option>
                <option value="Negotiation">Negotiation</option>
                <option value="Converted">Converted</option>
                <option value="Dropped">Dropped</option>
              </Select>
              {errors.status && (
                <p className="mt-1 text-sm text-red-600">{errors.status.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                rows={4}
                {...register('notes')}
                className={errors.notes ? 'border-red-300' : ''}
              />
              {errors.notes && (
                <p className="mt-1 text-sm text-red-600">{errors.notes.message}</p>
              )}
            </div>

            <div className="flex justify-end space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <div className="flex justify-between items-start mb-6">
          <h2 className="text-lg font-medium text-gray-900">Buyer Information</h2>
          <Button onClick={() => setIsEditing(true)}>
            Edit
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <dt className="text-sm font-medium text-gray-500">Full Name</dt>
            <dd className="mt-1 text-sm text-gray-900">{buyer.fullName}</dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-gray-500">Email</dt>
            <dd className="mt-1 text-sm text-gray-900">{buyer.email || 'Not provided'}</dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-gray-500">Phone</dt>
            <dd className="mt-1 text-sm text-gray-900">{buyer.phone}</dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-gray-500">City</dt>
            <dd className="mt-1 text-sm text-gray-900">{buyer.city}</dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-gray-500">Property Type</dt>
            <dd className="mt-1 text-sm text-gray-900">
              {buyer.propertyType}
              {buyer.bhk && ` (${buyer.bhk} BHK)`}
            </dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-gray-500">Purpose</dt>
            <dd className="mt-1 text-sm text-gray-900">{buyer.purpose}</dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-gray-500">Budget</dt>
            <dd className="mt-1 text-sm text-gray-900">
              {formatBudget(buyer.budgetMin, buyer.budgetMax)}
            </dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-gray-500">Timeline</dt>
            <dd className="mt-1 text-sm text-gray-900">{buyer.timeline}</dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-gray-500">Source</dt>
            <dd className="mt-1 text-sm text-gray-900">{buyer.source}</dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-gray-500">Status</dt>
            <dd className="mt-1">
              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                buyer.status === 'New' ? 'bg-blue-100 text-blue-800' :
                buyer.status === 'Qualified' ? 'bg-green-100 text-green-800' :
                buyer.status === 'Contacted' ? 'bg-yellow-100 text-yellow-800' :
                buyer.status === 'Visited' ? 'bg-purple-100 text-purple-800' :
                buyer.status === 'Negotiation' ? 'bg-orange-100 text-orange-800' :
                buyer.status === 'Converted' ? 'bg-green-100 text-green-800' :
                'bg-red-100 text-red-800'
              }`}>
                {buyer.status}
              </span>
            </dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-gray-500">Created</dt>
            <dd className="mt-1 text-sm text-gray-900">{formatDate(buyer.createdAt)}</dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-gray-500">Last Updated</dt>
            <dd className="mt-1 text-sm text-gray-900">{formatDate(buyer.updatedAt)}</dd>
          </div>
        </div>

        {buyer.notes && (
          <div className="mt-6">
            <dt className="text-sm font-medium text-gray-500">Notes</dt>
            <dd className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">{buyer.notes}</dd>
          </div>
        )}

        {buyer.tags && buyer.tags.length > 0 && (
          <div className="mt-6">
            <dt className="text-sm font-medium text-gray-500">Tags</dt>
            <dd className="mt-1">
              <div className="flex flex-wrap gap-2">
                {buyer.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </dd>
          </div>
        )}
      </div>
    </div>
  );
}
