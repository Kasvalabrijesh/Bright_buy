BRIGHTBUY - Backend (Flask + SQLite)
==================================

This folder contains a minimal Flask backend configured to work with the frontend included in this archive.
The Flask server serves static frontend files and provides a small API at /api/* backed by SQLite.

How to run in PyCharm (recommended):
1. Open PyCharm -> Open (select the folder 'brightbuy_fullstack_project/backend' as the project root).
2. Create a Python interpreter (venv) and install requirements:
   - Open terminal in PyCharm and run: pip install -r requirements.txt
3. Run the app:
   - In terminal: python app.py
   - Or create a Run Configuration: Script path = app.py, Working directory = backend/

Default server: http://127.0.0.1:5000/
API endpoints:
 - GET /api/products
 - GET /api/products/<id>
 - POST /api/products (JSON: name, price, description?, stock?)
 - GET /api/health

Notes:
 - The backend expects the frontend build files (index.html etc.) to be at: final-brightbuy/static-bright-cart/dist
 - If your frontend is not compiled, build it and copy the build output into that folder.
