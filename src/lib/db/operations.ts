import { db, buyers, buyerHistory, users } from './index';
import { eq, and, desc, asc, like, or, count, sql } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import type { CreateBuyerInput, UpdateBuyerInput, BuyerFilters } from '../validations/buyer';

export async function createBuyer(data: CreateBuyerInput, ownerId: string) {
  const buyerId = nanoid();
  const now = new Date();
  
  const buyerData = {
    id: buyerId,
    ...data,
    tags: data.tags ? JSON.stringify(data.tags) : null,
    ownerId,
    createdAt: now,
    updatedAt: now,
  };

  const [buyer] = await db.insert(buyers).values(buyerData).returning();
  
  // Create history entry
  await db.insert(buyerHistory).values({
    id: nanoid(),
    buyerId,
    changedBy: ownerId,
    changedAt: now,
    diff: JSON.stringify({ action: 'created', fields: Object.keys(data) }),
  });

  return buyer;
}

export async function updateBuyer(id: string, data: UpdateBuyerInput, userId: string) {
  const now = new Date();
  
  // Get current buyer to check ownership and get old values
  const [currentBuyer] = await db.select().from(buyers).where(eq(buyers.id, id)).limit(1);
  
  if (!currentBuyer) {
    throw new Error('Buyer not found');
  }
  
  if (currentBuyer.ownerId !== userId) {
    throw new Error('Unauthorized: You can only edit your own buyers');
  }

  // Check for concurrency conflicts
  if (data.updatedAt && currentBuyer.updatedAt.getTime() !== data.updatedAt.getTime()) {
    throw new Error('Record has been modified by another user. Please refresh and try again.');
  }

  const updateData = {
    ...data,
    tags: data.tags ? JSON.stringify(data.tags) : currentBuyer.tags,
    updatedAt: now,
  };

  const [updatedBuyer] = await db.update(buyers)
    .set(updateData)
    .where(eq(buyers.id, id))
    .returning();

  // Create history entry with diff
  const changes: Record<string, { old: any; new: any }> = {};
  Object.keys(data).forEach(key => {
    if (key !== 'id' && key !== 'updatedAt' && data[key as keyof UpdateBuyerInput] !== undefined) {
      changes[key] = {
        old: currentBuyer[key as keyof typeof currentBuyer],
        new: data[key as keyof UpdateBuyerInput],
      };
    }
  });

  if (Object.keys(changes).length > 0) {
    await db.insert(buyerHistory).values({
      id: nanoid(),
      buyerId: id,
      changedBy: userId,
      changedAt: now,
      diff: JSON.stringify(changes),
    });
  }

  return updatedBuyer;
}

export async function getBuyer(id: string, userId: string) {
  const [buyer] = await db.select().from(buyers).where(eq(buyers.id, id)).limit(1);
  
  if (!buyer) {
    throw new Error('Buyer not found');
  }

  // Parse tags
  const buyerWithParsedTags = {
    ...buyer,
    tags: buyer.tags ? JSON.parse(buyer.tags) : [],
  };

  return buyerWithParsedTags;
}

export async function getBuyers(filters: BuyerFilters, userId: string) {
  const { page, limit, search, city, propertyType, status, timeline, sortBy, sortOrder } = filters;
  const offset = (page - 1) * limit;

  let query = db.select().from(buyers);
  const conditions = [];

  // Search filter
  if (search) {
    conditions.push(
      or(
        like(buyers.fullName, `%${search}%`),
        like(buyers.email, `%${search}%`),
        like(buyers.phone, `%${search}%`)
      )!
    );
  }

  // Other filters
  if (city) conditions.push(eq(buyers.city, city));
  if (propertyType) conditions.push(eq(buyers.propertyType, propertyType));
  if (status) conditions.push(eq(buyers.status, status));
  if (timeline) conditions.push(eq(buyers.timeline, timeline));

  if (conditions.length > 0) {
    query = query.where(and(...conditions));
  }

  // Sorting
  const orderBy = sortOrder === 'asc' ? asc : desc;
  query = query.orderBy(orderBy(buyers[sortBy]));

  // Pagination
  query = query.limit(limit).offset(offset);

  const results = await query;
  
  // Parse tags for each buyer
  const buyersWithParsedTags = results.map(buyer => ({
    ...buyer,
    tags: buyer.tags ? JSON.parse(buyer.tags) : [],
  }));

  // Get total count
  let countQuery = db.select({ count: count() }).from(buyers);
  if (conditions.length > 0) {
    countQuery = countQuery.where(and(...conditions));
  }
  const [{ count: totalCount }] = await countQuery;

  return {
    buyers: buyersWithParsedTags,
    pagination: {
      page,
      limit,
      total: totalCount,
      totalPages: Math.ceil(totalCount / limit),
    },
  };
}

export async function getBuyerHistory(buyerId: string, limit = 5) {
  const history = await db
    .select({
      id: buyerHistory.id,
      changedBy: buyerHistory.changedBy,
      changedAt: buyerHistory.changedAt,
      diff: buyerHistory.diff,
      userName: users.name,
      userEmail: users.email,
    })
    .from(buyerHistory)
    .leftJoin(users, eq(buyerHistory.changedBy, users.id))
    .where(eq(buyerHistory.buyerId, buyerId))
    .orderBy(desc(buyerHistory.changedAt))
    .limit(limit);

  return history.map(entry => ({
    ...entry,
    diff: JSON.parse(entry.diff),
  }));
}

export async function deleteBuyer(id: string, userId: string) {
  const [buyer] = await db.select().from(buyers).where(eq(buyers.id, id)).limit(1);
  
  if (!buyer) {
    throw new Error('Buyer not found');
  }
  
  if (buyer.ownerId !== userId) {
    throw new Error('Unauthorized: You can only delete your own buyers');
  }

  await db.delete(buyers).where(eq(buyers.id, id));
  return true;
}
