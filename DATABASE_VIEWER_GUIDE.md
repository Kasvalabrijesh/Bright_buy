# Database Viewer Setup Guide

## Quick Setup for Cursor

### Step 1: Install SQLite Extension

1. **Open Cursor**
2. **Press `Ctrl+Shift+X`** (Windows) or `Cmd+Shift+X` (Mac) to open Extensions panel
3. **Search for:** `SQLite Viewer` by **alexcvzz**
4. **Click Install**

### Step 2: Open Database

After installation, you have multiple ways to open the database:

#### Method 1: Right-click (Easiest)
1. Navigate to `backend/brightbuy.db` in the file explorer
2. **Right-click** on the file
3. Select **"Open Database"** or **"SQLite: Open Database"**

#### Method 2: Command Palette
1. Press `Ctrl+Shift+P` (Windows) or `Cmd+Shift+P` (Mac)
2. Type: `SQLite: Open Database`
3. Select the command
4. Choose `backend/brightbuy.db`

#### Method 3: Extension Panel
1. Click on the SQLite icon in the sidebar (after installation)
2. Click **"Open Database"**
3. Navigate to `backend/brightbuy.db`

### Step 3: View Data

Once the database is open, you can:
- **Browse Tables**: See all tables (user, product, order, order_item, cart_item)
- **View Data**: Click on any table to see its data
- **Run Queries**: Write SQL queries to query the database
- **Edit Data**: Modify data directly (be careful!)

## Alternative: Use Python Script

You can also view the database structure using the provided Python script:

```bash
py backend/view_db.py
```

This script shows:
- All tables and their schemas
- Number of rows in each table  
- Sample data from each table

## Current Database Status

Based on the database inspection:

### Tables:
- ✅ **user** - 2 users (1 admin, 1 regular user)
- ✅ **product** - 2 products
- ✅ **order** - 1 order
- ✅ **order_item** - 1 order item
- ✅ **cart_item** - 0 items (empty)

### Sample Data:
- **Admin User**: admin@brightbuy.com
- **Regular User**: raj@gmail.com
- **Order**: 1 order placed by user (raj@gmail.com)
- **Products**: Sample T-Shirt, Sample Sneakers

## Recommended Extensions

The `.vscode/extensions.json` file has been configured with these recommended extensions:

1. **SQLite Viewer** (alexcvzz.vscode-sqlite) - Simple and easy to use
2. **SQLite** (qwtel.sqlite-viewer) - Alternative viewer
3. **SQLTools** (mtxr.sqltools) - Advanced database client
4. **Database Client** (weijanchen.database-client) - Multi-database support

## Troubleshooting

### Extension not appearing?
- Make sure you're in Cursor (not regular VS Code)
- Reload the window: `Ctrl+Shift+P` → "Reload Window"
- Check if the extension is compatible with Cursor

### Can't open database?
- Make sure the database file exists at `backend/brightbuy.db`
- Check file permissions
- Try using the Python script first to verify the database is accessible

### Database locked error?
- Make sure the Flask backend server is not running
- Close any other applications using the database
- Restart Cursor

## Next Steps

1. Install the SQLite Viewer extension
2. Open `backend/brightbuy.db`
3. Explore the tables and data
4. Use the User Panel in the app to see how data is displayed
5. Place orders through the app and see them appear in the database

## Database Schema

```
user
  - id (PRIMARY KEY)
  - email (UNIQUE, NOT NULL)
  - name
  - password_hash (NOT NULL)
  - phone
  - address
  - is_admin (BOOLEAN, NOT NULL)
  - created_at

product
  - id (PRIMARY KEY)
  - name (NOT NULL)
  - description
  - price (NOT NULL)
  - stock (NOT NULL)
  - created_at

order
  - id (PRIMARY KEY)
  - user_id (FOREIGN KEY → user.id, NOT NULL)
  - total (NOT NULL)
  - status (NOT NULL)
  - shipping_address
  - shipping_city
  - shipping_zip
  - shipping_phone
  - created_at

order_item
  - id (PRIMARY KEY)
  - order_id (FOREIGN KEY → order.id, NOT NULL)
  - product_id (NOT NULL)
  - product_name (NOT NULL)
  - product_price (NOT NULL)
  - quantity (NOT NULL)
  - created_at

cart_item
  - id (PRIMARY KEY)
  - user_id
  - product_id (NOT NULL)
  - quantity (NOT NULL)
  - added_at
```

