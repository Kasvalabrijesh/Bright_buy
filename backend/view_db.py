import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), 'brightbuy.db')

if os.path.exists(db_path):
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Get all tables
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
    tables = cursor.fetchall()
    
    print("=" * 60)
    print("BRIGHTBUY DATABASE STRUCTURE")
    print("=" * 60)
    print(f"\nDatabase: {db_path}\n")
    print(f"Tables found: {len(tables)}\n")
    
    for table in tables:
        table_name = table[0]
        print(f"\n{'=' * 60}")
        print(f"TABLE: {table_name}")
        print('=' * 60)
        
        # Get table schema (escape table name for reserved keywords)
        cursor.execute(f"PRAGMA table_info(\"{table_name}\")")
        columns = cursor.fetchall()
        
        print("\nColumns:")
        for col in columns:
            col_id, col_name, col_type, not_null, default_val, pk = col
            pk_str = " (PRIMARY KEY)" if pk else ""
            not_null_str = " NOT NULL" if not_null else ""
            default_str = f" DEFAULT {default_val}" if default_val else ""
            print(f"  - {col_name}: {col_type}{pk_str}{not_null_str}{default_str}")
        
        # Get row count (escape table name)
        cursor.execute(f'SELECT COUNT(*) FROM "{table_name}"')
        count = cursor.fetchone()[0]
        print(f"\nTotal rows: {count}")
        
        # Show sample data (first 5 rows)
        if count > 0:
            cursor.execute(f'SELECT * FROM "{table_name}" LIMIT 5')
            rows = cursor.fetchall()
            print(f"\nSample data (first {min(5, count)} rows):")
            for i, row in enumerate(rows, 1):
                print(f"  Row {i}: {row}")
    
    conn.close()
    print("\n" + "=" * 60)
    print("Database inspection complete!")
    print("=" * 60)
else:
    print(f"Database not found at: {db_path}")

