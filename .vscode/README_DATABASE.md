# Database Setup for Cursor/VS Code

## Install SQLite Extension

To view and manage your SQLite database in Cursor, install one of these recommended extensions:

### Option 1: SQLite Viewer (Recommended)
1. Open Cursor
2. Press `Ctrl+Shift+X` (or `Cmd+Shift+X` on Mac) to open Extensions
3. Search for: **"SQLite Viewer"** by alexcvzz
4. Click **Install**
5. After installation, you can:
   - Right-click on `backend/brightbuy.db` → **Open Database**
   - Or use Command Palette (`Ctrl+Shift+P`) → **SQLite: Open Database**

### Option 2: SQLite
1. Search for: **"SQLite"** by qwtel
2. Click **Install**
3. Open database files directly

### Option 3: Database Client (Advanced)
1. Search for: **"Database Client"** by Weijan Chen
2. Click **Install**
3. Supports multiple database types including SQLite

## View Database Structure

The database file is located at: `backend/brightbuy.db`

### Current Database Tables:
- **user** - Stores all user accounts (2 users currently)
- **product** - Stores product information (2 products currently)
- **order** - Stores order information (1 order currently)
- **order_item** - Stores individual items in each order (1 item currently)
- **cart_item** - Stores cart items (empty currently)

### Quick View Script

You can also view the database structure using the Python script:
```bash
py backend/view_db.py
```

This will show:
- All tables and their schemas
- Number of rows in each table
- Sample data from each table

## Database Details

### User Table
- Stores user information: email, name, phone, address
- Admin users are marked with `is_admin = 1`
- Default admin: `admin@brightbuy.com` / `admin123`

### Order Table
- Stores order information: user_id, total, status, shipping details
- Linked to user table via `user_id`
- Status can be: Processing, Shipped, Delivered, Cancelled

### Order Item Table
- Stores individual items in orders
- Linked to order table via `order_id`
- Contains: product_id, product_name, product_price, quantity

## Accessing the Database

1. **Via Extension**: Install SQLite Viewer extension and open `backend/brightbuy.db`
2. **Via Python Script**: Run `py backend/view_db.py` to see database structure
3. **Via Backend API**: Use the Flask API endpoints to access data programmatically

