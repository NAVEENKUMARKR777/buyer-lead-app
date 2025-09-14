# Buyer Lead Intake App

A comprehensive CRM application for capturing, managing, and tracking buyer leads with advanced filtering, search capabilities, and CSV import/export functionality.

## Features

### Core Functionality
- ✅ **Lead Management**: Create, view, edit, and delete buyer leads
- ✅ **Advanced Filtering**: Filter by city, property type, status, timeline, and more
- ✅ **Real-time Search**: Debounced search across name, phone, and email
- ✅ **Pagination**: Server-side pagination with URL-synced state
- ✅ **Sorting**: Sort by name, creation date, or last updated
- ✅ **CSV Import/Export**: Bulk import with validation and filtered export
- ✅ **Change History**: Track all modifications with user attribution
- ✅ **Concurrency Control**: Prevent conflicts with optimistic locking

### Data Model
- **Buyers**: Complete lead information with validation
- **History**: Audit trail for all changes
- **Users**: Simple authentication system

### Quality Features
- ✅ **Validation**: Client and server-side validation with Zod
- ✅ **Rate Limiting**: API protection against abuse
- ✅ **Error Boundaries**: Graceful error handling
- ✅ **Accessibility**: ARIA labels, keyboard navigation, screen reader support
- ✅ **Testing**: Unit tests for validation logic
- ✅ **Type Safety**: Full TypeScript coverage

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Database**: SQLite with Drizzle ORM
- **Validation**: Zod
- **Styling**: Tailwind CSS
- **Forms**: React Hook Form
- **Testing**: Jest
- **UI Components**: Custom components with Radix UI primitives

## Setup Instructions

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd buyer-lead-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up the database**
   ```bash
   # Generate database migrations
   npm run db:generate
   
   # Run migrations to create tables
   npm run db:migrate
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Environment Variables

Create a `.env.local` file in the root directory:

```env
# Database
DATABASE_URL="file:./local.db"
DATABASE_AUTH_TOKEN=""

# Auth (for demo purposes)
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"

# Rate limiting
RATE_LIMIT_MAX_REQUESTS=10
RATE_LIMIT_WINDOW_MS=60000
```

## Usage

### Creating a Buyer Lead

1. Navigate to "Add Buyer" from the home page or navigation
2. Fill in the required fields:
   - **Full Name** (2-80 characters)
   - **Phone** (10-15 digits)
   - **City** (Chandigarh, Mohali, Zirakpur, Panchkula, Other)
   - **Property Type** (Apartment, Villa, Plot, Office, Retail)
   - **BHK** (required for Apartment/Villa: 1, 2, 3, 4, Studio)
   - **Purpose** (Buy, Rent)
   - **Timeline** (0-3m, 3-6m, >6m, Exploring)
   - **Source** (Website, Referral, Walk-in, Call, Other)
3. Optionally add budget range, notes, and tags
4. Click "Create Buyer"

### Managing Buyers

- **View All**: Browse all buyers with pagination
- **Search**: Use the search bar to find buyers by name, phone, or email
- **Filter**: Apply filters for city, property type, status, and timeline
- **Sort**: Click column headers to sort by name or date
- **Edit**: Click "View" on any buyer to edit their information
- **Status Updates**: Change buyer status through the edit form

### CSV Import/Export

#### Import
1. Go to "Import CSV" from the buyers list
2. Download the template CSV file
3. Fill in your buyer data following the format
4. Upload the CSV file (max 200 rows)
5. Review any validation errors and fix them
6. Re-upload if needed

#### Export
1. Apply any desired filters to your buyer list
2. Click "Export CSV" 
3. The export will respect your current filters and search criteria

## API Endpoints

### Buyers
- `GET /api/buyers` - List buyers with filtering and pagination
- `POST /api/buyers` - Create a new buyer
- `GET /api/buyers/[id]` - Get buyer details
- `PUT /api/buyers/[id]` - Update buyer
- `DELETE /api/buyers/[id]` - Delete buyer
- `GET /api/buyers/[id]/history` - Get buyer change history

### Import/Export
- `POST /api/buyers/import` - Import buyers from CSV
- `GET /api/buyers/export` - Export buyers to CSV

## Database Schema

### buyers table
```sql
- id (text, primary key)
- fullName (text, required, 2-80 chars)
- email (text, optional, valid email)
- phone (text, required, 10-15 digits)
- city (enum: Chandigarh|Mohali|Zirakpur|Panchkula|Other)
- propertyType (enum: Apartment|Villa|Plot|Office|Retail)
- bhk (enum: 1|2|3|4|Studio, optional for non-residential)
- purpose (enum: Buy|Rent)
- budgetMin (integer, optional)
- budgetMax (integer, optional, must be >= budgetMin)
- timeline (enum: 0-3m|3-6m|>6m|Exploring)
- source (enum: Website|Referral|Walk-in|Call|Other)
- status (enum: New|Qualified|Contacted|Visited|Negotiation|Converted|Dropped)
- notes (text, optional, max 1000 chars)
- tags (text, JSON array)
- ownerId (text, foreign key to users)
- createdAt (timestamp)
- updatedAt (timestamp)
```

### buyer_history table
```sql
- id (text, primary key)
- buyerId (text, foreign key to buyers)
- changedBy (text, foreign key to users)
- changedAt (timestamp)
- diff (text, JSON of changed fields)
```

### users table
```sql
- id (text, primary key)
- email (text, unique)
- name (text, optional)
- createdAt (timestamp)
```

## Validation Rules

### Client & Server Validation
- **Full Name**: 2-80 characters, required
- **Phone**: 10-15 digits, required
- **Email**: Valid email format when provided, optional
- **BHK**: Required for Apartment and Villa property types
- **Budget**: budgetMax must be >= budgetMin when both provided
- **Notes**: Maximum 1000 characters
- **Tags**: Array of strings

### Business Rules
- Users can only edit/delete their own buyers
- All users can view all buyers
- Concurrency control prevents conflicts during editing
- Rate limiting protects against abuse (5 requests/minute for creation)

## Testing

Run the test suite:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

Current test coverage includes:
- ✅ Buyer validation schema tests
- ✅ Required field validation
- ✅ Conditional field validation (BHK for residential)
- ✅ Budget range validation
- ✅ Email format validation

## Development

### Project Structure
```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   ├── buyers/            # Buyer management pages
│   └── page.tsx           # Home page
├── components/            # Reusable UI components
│   └── ui/               # Base UI components
├── lib/                  # Utility functions and configurations
│   ├── db/               # Database schema and operations
│   ├── validations/      # Zod schemas
│   └── __tests__/        # Test files
└── components/           # React components
```

### Key Design Decisions

1. **Server-Side Rendering**: All buyer lists use SSR for better SEO and performance
2. **URL State Management**: Filters and pagination are synced with URL for bookmarking
3. **Optimistic Locking**: Concurrency control prevents data conflicts
4. **Debounced Search**: Reduces API calls while typing
5. **Transaction-based Import**: CSV import uses database transactions for consistency
6. **Rate Limiting**: Simple in-memory rate limiter (use Redis in production)

### What's Implemented vs Skipped

#### ✅ Implemented
- Complete CRUD operations for buyers
- Advanced filtering and search
- CSV import/export with validation
- Change history tracking
- Concurrency control
- Rate limiting
- Error boundaries
- Accessibility features
- Unit tests
- Responsive design

#### ⚠️ Skipped (Nice-to-haves)
- Tag chips with typeahead
- Status quick-actions in table
- Full-text search on notes
- Optimistic edit with rollback
- File upload for attachments
- Admin role for editing all buyers
- Advanced authentication (using demo auth)

## Deployment

### Local Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
npm start
```

### Database Migrations
```bash
npm run db:generate  # Generate new migrations
npm run db:migrate   # Apply migrations
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Run the test suite
6. Submit a pull request

## License

This project is licensed under the MIT License.