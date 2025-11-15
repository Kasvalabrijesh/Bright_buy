import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), 'brightbuy.db')
conn = sqlite3.connect(db_path)
cur = conn.cursor()

def has_column(table, name):
    cur.execute(f"PRAGMA table_info(\"{table}\")")
    return any(row[1] == name for row in cur.fetchall())

def add_column(table, coldef):
    colname = coldef.split()[0]
    if not has_column(table, colname):
        cur.execute(f"ALTER TABLE \"{table}\" ADD COLUMN {coldef}")
        conn.commit()

add_column('order', 'payment_status VARCHAR(50) DEFAULT "Pending" NOT NULL')
add_column('order', 'delivery_status VARCHAR(50) DEFAULT "Processing" NOT NULL')
add_column('order', 'payment_method VARCHAR(50)')
add_column('cart_item', 'total_price FLOAT DEFAULT 0.0 NOT NULL')

conn.close()