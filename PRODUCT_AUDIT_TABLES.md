# Product Audit Tables Documentation

## Overview
Three audit tables have been added to track all product operations in the database:
- **add_pro** - Tracks when products are added
- **edit_pro** - Tracks when products are edited/updated
- **del_pro** - Tracks when products are deleted

## Database Tables

### 1. add_pro Table
Tracks product additions with the following fields:
- `id` (PRIMARY KEY) - Unique identifier
- `product_id` - ID of the product that was added
- `product_name` - Name of the product
- `product_description` - Description of the product
- `product_price` - Price of the product
- `product_stock` - Stock quantity
- `admin_id` - ID of the admin who added the product
- `admin_name` - Name of the admin who added the product
- `created_at` - Timestamp when the product was added

### 2. edit_pro Table
Tracks product edits/updates with the following fields:
- `id` (PRIMARY KEY) - Unique identifier
- `product_id` - ID of the product that was edited
- `old_name` - Previous name (before edit)
- `new_name` - New name (after edit)
- `old_description` - Previous description
- `new_description` - New description
- `old_price` - Previous price
- `new_price` - New price
- `old_stock` - Previous stock quantity
- `new_stock` - New stock quantity
- `admin_id` - ID of the admin who made the edit
- `admin_name` - Name of the admin who made the edit
- `created_at` - Timestamp when the product was edited

### 3. del_pro Table
Tracks product deletions with the following fields:
- `id` (PRIMARY KEY) - Unique identifier
- `product_id` - ID of the product that was deleted
- `product_name` - Name of the deleted product
- `product_description` - Description of the deleted product
- `product_price` - Price of the deleted product
- `product_stock` - Stock quantity of the deleted product
- `admin_id` - ID of the admin who deleted the product
- `admin_name` - Name of the admin who deleted the product
- `created_at` - Timestamp when the product was deleted

## How It Works

### When a Product is Added:
1. Product is created in the `product` table
2. A record is automatically added to the `add_pro` table with:
   - All product details
   - Admin information (who added it)
   - Timestamp

### When a Product is Edited:
1. Old values are stored before update
2. Product is updated in the `product` table
3. A record is automatically added to the `edit_pro` table with:
   - Old and new values for all changed fields
   - Admin information (who made the edit)
   - Timestamp
   - Only logs if something actually changed

### When a Product is Deleted:
1. Product data is stored before deletion
2. A record is added to the `del_pro` table with:
   - All product details (preserved for audit)
   - Admin information (who deleted it)
   - Timestamp
3. Product is then deleted from the `product` table

## API Endpoints

### View Audit Logs (Admin Only)
- `GET /api/products/audit/add` - Get all product additions
- `GET /api/products/audit/edit` - Get all product edits
- `GET /api/products/audit/delete` - Get all product deletions
- `GET /api/products/audit/all` - Get all audit logs (additions, edits, deletions)

## Viewing the Tables

### Using SQLite Viewer Extension:
1. Open `backend/brightbuy.db` in Cursor
2. Navigate to the tables: `add_pro`, `edit_pro`, `del_pro`
3. View all records with timestamps and admin information

### Using Python Script:
```bash
py backend/view_db.py
```

This will show all tables including the new audit tables.

### Using Database Viewer:
The tables are now visible in the database:
- **add_pro** - Product addition history
- **edit_pro** - Product edit history
- **del_pro** - Product deletion history

## Benefits

1. **Audit Trail**: Complete history of all product operations
2. **Accountability**: Track which admin performed which operation
3. **Data Recovery**: Deleted product information is preserved
4. **Change Tracking**: See exactly what changed in each edit
5. **Security**: Only admins can view audit logs

## Example Usage

When you:
1. **Add a product** → Record created in `add_pro` table
2. **Edit a product** → Record created in `edit_pro` table with old/new values
3. **Delete a product** → Record created in `del_pro` table with product details

All operations are automatically logged with:
- Who performed the action (admin)
- When it was performed (timestamp)
- What was changed (product details)

## Database Location
The database file is located at: `backend/brightbuy.db`

All audit tables are automatically created when you start the backend server.

