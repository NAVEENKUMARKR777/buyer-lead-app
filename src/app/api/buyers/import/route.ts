import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { createBuyer } from '@/lib/db/operations';
import { createBuyerSchema } from '@/lib/validations/buyer';
import Papa from 'papaparse';

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    const text = await file.text();
    
    // Parse CSV
    const parseResult = Papa.parse(text, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim(),
    });

    if (parseResult.errors.length > 0) {
      return NextResponse.json(
        { error: 'Invalid CSV format', details: parseResult.errors },
        { status: 400 }
      );
    }

    const rows = parseResult.data as any[];
    
    if (rows.length > 200) {
      return NextResponse.json(
        { error: 'Maximum 200 rows allowed' },
        { status: 400 }
      );
    }

    const results = {
      success: 0,
      errors: [] as Array<{ row: number; message: string }>,
    };

    // Validate and import each row
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNumber = i + 1;

      try {
        // Transform the row data
        const buyerData = {
          fullName: row.fullName?.trim(),
          email: row.email?.trim() || undefined,
          phone: row.phone?.trim(),
          city: row.city?.trim(),
          propertyType: row.propertyType?.trim(),
          bhk: row.bhk?.trim() || undefined,
          purpose: row.purpose?.trim(),
          budgetMin: row.budgetMin ? parseInt(row.budgetMin) : undefined,
          budgetMax: row.budgetMax ? parseInt(row.budgetMax) : undefined,
          timeline: row.timeline?.trim(),
          source: row.source?.trim(),
          status: row.status?.trim() || 'New',
          notes: row.notes?.trim() || undefined,
          tags: row.tags ? row.tags.split(',').map((tag: string) => tag.trim()).filter(Boolean) : undefined,
        };

        // Validate the data
        const validatedData = createBuyerSchema.parse(buyerData);
        
        // Create the buyer
        await createBuyer(validatedData, user.id);
        results.success++;
        
      } catch (error) {
        let message = 'Unknown error';
        
        if (error instanceof Error) {
          if (error.message.includes('validation')) {
            message = error.message;
          } else {
            message = error.message;
          }
        }
        
        results.errors.push({
          row: rowNumber,
          message,
        });
      }
    }

    return NextResponse.json(results);
    
  } catch (error) {
    console.error('Error importing CSV:', error);
    return NextResponse.json(
      { error: 'Failed to import CSV' },
      { status: 500 }
    );
  }
}
