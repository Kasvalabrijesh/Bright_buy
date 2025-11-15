from flask import Flask, jsonify, request, send_from_directory, abort
from flask_cors import CORS
from models import db, Product, User, CartItem, Order, OrderItem, AddPro, EditPro, DelPro
from models import Notification
import os
from datetime import datetime
from werkzeug.utils import secure_filename
import uuid
from sqlalchemy import text

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
# FRONTEND_DIR is relative to the project root
FRONTEND_DIR = os.path.abspath(os.path.join(BASE_DIR, "..", "final-brightbuy/static-bright-cart/dist"))

app = Flask(__name__, static_folder=FRONTEND_DIR, static_url_path='/')
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(BASE_DIR, 'brightbuy.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = 'your-secret-key-here-change-in-production'
app.config['UPLOAD_FOLDER'] = os.path.join(BASE_DIR, 'uploads')
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size
app.config['ALLOWED_EXTENSIONS'] = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
CORS(app, supports_credentials=True)

# Initialize database
db.init_app(app)

# Helper function to get user from request
def get_user_from_request():
    user_id = request.headers.get('X-User-Id')
    if not user_id:
        return None
    try:
        return User.query.get(int(user_id))
    except:
        return None

# Helper function to check if user is admin
def require_admin():
    user = get_user_from_request()
    if not user or not user.is_admin:
        abort(403, 'Admin access required')
    return user

# Helper function to check allowed file extensions
def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in app.config['ALLOWED_EXTENSIONS']

# Helper function to save uploaded file
def save_uploaded_file(file):
    if file and allowed_file(file.filename):
        # Create uploads directory if it doesn't exist
        os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
        
        # Generate unique filename
        filename = secure_filename(file.filename)
        unique_filename = f"{uuid.uuid4()}_{filename}"
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], unique_filename)
        
        # Save file
        file.save(filepath)
        
        # Return relative URL for the image
        return f"/uploads/{unique_filename}"
    return None

# Products API
@app.route('/api/products', methods=['GET'])
def list_products():
    user = get_user_from_request()
    # Non-admin users only see visible products
    if user and user.is_admin:
        products = Product.query.all()
    else:
        products = Product.query.filter_by(is_visible=True).all()
    return jsonify([p.to_dict() for p in products])

@app.route('/api/products/<int:product_id>', methods=['GET'])
def get_product(product_id):
    p = Product.query.get_or_404(product_id)
    return jsonify(p.to_dict())

@app.route('/api/products', methods=['POST'])
def create_product():
    admin = require_admin()  # Only admin can create products
    
    # Handle both JSON and form data with files
    if request.content_type and 'multipart/form-data' in request.content_type:
        # Handle form data with file upload
        data = request.form
        image_url = None
        
        # Handle image upload
        if 'image' in request.files:
            file = request.files['image']
            if file.filename != '':
                image_url = save_uploaded_file(file)
        # Parse visibility from form data (true/false/on/1)
        is_visible_str = (data.get('is_visible') or '').lower()
        is_visible = is_visible_str in ['true', '1', 'on', 'yes']
        # Additional fields
        category = data.get('category')
        try:
            rating = float(data.get('rating') or 0.0)
        except Exception:
            rating = 0.0
        try:
            quantity = int(data.get('quantity') or 0)
        except Exception:
            quantity = 0
        in_stock_str = (data.get('in_stock') or '').lower()
        in_stock = in_stock_str in ['true', '1', 'on', 'yes'] if data.get('in_stock') is not None else True
    else:
        # Handle JSON data
        data = request.get_json() or {}
        image_url = data.get('image_url')
        is_visible = bool(data.get('is_visible', False))
        category = data.get('category')
        rating = float(data.get('rating', 0.0) or 0.0)
        quantity = int(data.get('quantity', 0) or 0)
        in_stock = bool(data.get('in_stock', True))
    
    required = ['name', 'price']
    if not all(k in data for k in required):
        abort(400, 'Missing name or price')
    
    # Create product
    p = Product(
        name=data['name'], 
        description=data.get('description',''), 
        price=float(data['price']), 
        stock=int(data.get('stock',0)),
        image_url=image_url,
        is_visible=is_visible,
        category=category,
        rating=rating,
        quantity=quantity,
        in_stock=in_stock
    )
    db.session.add(p)
    db.session.flush()  # Get product.id before commit
    
    # Log to add_pro table
    add_log = AddPro(
        product_id=p.id,
        product_name=p.name,
        product_description=p.description,
        product_price=p.price,
        product_stock=p.stock,
        admin_id=admin.id,
        admin_name=admin.name
    )
    db.session.add(add_log)
    db.session.commit()
    
    return jsonify(p.to_dict()), 201

@app.route('/api/products/<int:product_id>', methods=['PUT'])
def update_product(product_id):
    admin = require_admin()  # Only admin can update products
    product = Product.query.get_or_404(product_id)
    
    # Handle both JSON and form data with files
    if request.content_type and 'multipart/form-data' in request.content_type:
        # Handle form data with file upload
        data = request.form
        
        # Handle image upload
        if 'image' in request.files:
            file = request.files['image']
            if file.filename != '':
                product.image_url = save_uploaded_file(file)
        # Parse visibility
        if 'is_visible' in data:
            is_visible_str = (data.get('is_visible') or '').lower()
            product.is_visible = is_visible_str in ['true', '1', 'on', 'yes']
        # Additional fields
        if 'category' in data:
            product.category = data.get('category')
        if 'rating' in data:
            try:
                product.rating = float(data.get('rating') or 0.0)
            except Exception:
                product.rating = 0.0
        if 'quantity' in data:
            try:
                product.quantity = int(data.get('quantity') or 0)
            except Exception:
                product.quantity = 0
        if 'in_stock' in data:
            in_stock_str = (data.get('in_stock') or '').lower()
            product.in_stock = in_stock_str in ['true', '1', 'on', 'yes']
    else:
        # Handle JSON data
        data = request.get_json() or {}
        if 'image_url' in data:
            product.image_url = data['image_url']
        if 'is_visible' in data:
            product.is_visible = bool(data['is_visible'])
        if 'category' in data:
            product.category = data.get('category')
        if 'rating' in data:
            try:
                product.rating = float(data.get('rating') or 0.0)
            except Exception:
                product.rating = 0.0
        if 'quantity' in data:
            try:
                product.quantity = int(data.get('quantity') or 0)
            except Exception:
                product.quantity = 0
        if 'in_stock' in data:
            product.in_stock = bool(data.get('in_stock'))
    
    # Store old values for logging
    old_name = product.name
    old_description = product.description
    old_price = product.price
    old_stock = product.stock
    old_image_url = product.image_url
    
    # Update product
    new_name = old_name
    new_description = old_description
    new_price = old_price
    new_stock = old_stock
    new_image_url = product.image_url
    
    if 'name' in data:
        new_name = data['name']
        product.name = new_name
    if 'description' in data:
        new_description = data.get('description', '')
        product.description = new_description
    if 'price' in data:
        new_price = float(data['price'])
        product.price = new_price
    if 'stock' in data:
        new_stock = int(data['stock'])
        product.stock = new_stock
    
    # Log to edit_pro table (only if something changed)
    if (old_name != new_name or old_description != new_description or 
        old_price != new_price or old_stock != new_stock):
        edit_log = EditPro(
            product_id=product.id,
            old_name=old_name,
            new_name=new_name,
            old_description=old_description,
            new_description=new_description,
            old_price=old_price,
            new_price=new_price,
            old_stock=old_stock,
            new_stock=new_stock,
            admin_id=admin.id,
            admin_name=admin.name
        )
        db.session.add(edit_log)
    
    db.session.commit()
    return jsonify(product.to_dict())

@app.route('/api/products/<int:product_id>', methods=['DELETE'])
def delete_product(product_id):
    admin = require_admin()  # Only admin can delete products
    product = Product.query.get_or_404(product_id)
    
    # Store product data for logging before deletion
    product_data = {
        'id': product.id,
        'name': product.name,
        'description': product.description,
        'price': product.price,
        'stock': product.stock
    }
    
    # Log to del_pro table before deleting
    del_log = DelPro(
        product_id=product_data['id'],
        product_name=product_data['name'],
        product_description=product_data['description'],
        product_price=product_data['price'],
        product_stock=product_data['stock'],
        admin_id=admin.id,
        admin_name=admin.name
    )
    db.session.add(del_log)
    
    # Delete product
    db.session.delete(product)
    db.session.commit()
    
    return jsonify({'message': 'Product deleted successfully'}), 200

# User API
@app.route('/api/users/register', methods=['POST'])
def register_user():
    data = request.get_json() or {}
    required = ['email', 'password', 'name']
    if not all(k in data for k in required):
        abort(400, 'Missing required fields: email, password, name')
    
    # Check if user already exists
    if User.query.filter_by(email=data['email']).first():
        abort(400, 'Email already exists')
    
    user = User(
        email=data['email'],
        name=data['name'],
        phone=data.get('phone', ''),
        address=data.get('address', ''),
        is_admin=data.get('email') == 'admin@brightbuy.com'  # Make admin@brightbuy.com admin
    )
    user.set_password(data['password'])
    
    db.session.add(user)
    db.session.commit()
    
    return jsonify(user.to_dict()), 201

@app.route('/api/users/login', methods=['POST'])
def login_user():
    data = request.get_json() or {}
    email = data.get('email')
    password = data.get('password')
    
    if not email or not password:
        abort(400, 'Email and password required')
    
    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        abort(401, 'Invalid email or password')
    
    return jsonify(user.to_dict())

@app.route('/api/users/me', methods=['GET'])
def get_current_user():
    user = get_user_from_request()
    if not user:
        abort(401, 'Authentication required')
    return jsonify(user.to_dict())

@app.route('/api/users/me', methods=['PUT'])
def update_current_user():
    user = get_user_from_request()
    if not user:
        abort(401, 'Authentication required')
    
    data = request.get_json() or {}
    if 'name' in data:
        user.name = data['name']
    if 'phone' in data:
        user.phone = data['phone']
    if 'address' in data:
        user.address = data['address']
    
    db.session.commit()
    return jsonify(user.to_dict())

@app.route('/api/users', methods=['GET'])
def get_all_users():
    require_admin()  # Only admin can see all users
    users = User.query.all()
    return jsonify([u.to_dict() for u in users])

@app.route('/api/users/<int:user_id>', methods=['PUT'])
def update_user(user_id):
    require_admin()  # Only admin can update users
    user = User.query.get_or_404(user_id)
    data = request.get_json() or {}
    
    # Prevent admin from removing their own admin status
    current_admin = get_user_from_request()
    if current_admin and current_admin.id == user_id and data.get('is_admin') == False:
        abort(400, 'Cannot remove your own admin status')
    
    if 'name' in data:
        user.name = data['name']
    if 'email' in data:
        # Check if email is already taken by another user
        existing_user = User.query.filter_by(email=data['email']).first()
        if existing_user and existing_user.id != user_id:
            abort(400, 'Email already exists')
        user.email = data['email']
    if 'phone' in data:
        user.phone = data['phone']
    if 'address' in data:
        user.address = data['address']
    if 'is_admin' in data:
        user.is_admin = bool(data['is_admin'])
    if 'password' in data and data['password']:
        user.set_password(data['password'])
    
    db.session.commit()
    return jsonify(user.to_dict())

@app.route('/api/users/<int:user_id>', methods=['DELETE'])
def delete_user(user_id):
    require_admin()  # Only admin can delete users
    user = User.query.get_or_404(user_id)
    
    # Prevent admin from deleting themselves
    current_admin = get_user_from_request()
    if current_admin and current_admin.id == user_id:
        abort(400, 'Cannot delete your own account')
    
    # Delete all orders and order items for this user
    orders = Order.query.filter_by(user_id=user_id).all()
    for order in orders:
        OrderItem.query.filter_by(order_id=order.id).delete()
        db.session.delete(order)
    
    db.session.delete(user)
    db.session.commit()
    return jsonify({'message': 'User deleted successfully'}), 200

# Orders API
@app.route('/api/orders', methods=['POST'])
def create_order():
    user = get_user_from_request()
    if not user:
        abort(401, 'Authentication required')
    
    data = request.get_json() or {}
    required = ['items', 'total', 'shipping']
    if not all(k in data for k in required):
        abort(400, 'Missing required fields: items, total, shipping')
    
    # Create order
    order = Order(
        user_id=user.id,
        total=float(data['total']),
        status='Processing',
        payment_status=data.get('payment_status', 'Pending'),
        delivery_status=data.get('delivery_status', 'Processing'),
        payment_method=data.get('payment_method'),
        shipping_address=data['shipping'].get('address', ''),
        shipping_city=data['shipping'].get('city', ''),
        shipping_zip=data['shipping'].get('zip', ''),
        shipping_phone=data['shipping'].get('phone', '')
    )
    db.session.add(order)
    db.session.flush()  # Get order.id
    
    # Create order items
    for item in data['items']:
        order_item = OrderItem(
            order_id=order.id,
            product_id=item.get('id') or item.get('product_id'),
            product_name=item.get('name', ''),
            product_price=float(item.get('price', 0)),
            quantity=int(item.get('quantity', 1))
        )
        db.session.add(order_item)
    
    db.session.commit()

    notif = Notification(
        user_id=user.id,
        title='Order Confirmed',
        message=f'Your order #{order.id} has been placed successfully',
        type='order_confirmed'
    )
    db.session.add(notif)
    db.session.commit()
    return jsonify(order.to_dict()), 201

@app.route('/api/orders', methods=['GET'])
def get_orders():
    user = get_user_from_request()
    if not user:
        abort(401, 'Authentication required')
    
    # If admin, return all orders; otherwise return user's orders
    if user.is_admin:
        orders = Order.query.order_by(Order.created_at.desc()).all()
    else:
        orders = Order.query.filter_by(user_id=user.id).order_by(Order.created_at.desc()).all()
    
    return jsonify([o.to_dict() for o in orders])

@app.route('/api/orders/<int:order_id>', methods=['GET'])
def get_order(order_id):
    user = get_user_from_request()
    if not user:
        abort(401, 'Authentication required')
    
    order = Order.query.get_or_404(order_id)
    
    # Check if user owns the order or is admin
    if order.user_id != user.id and not user.is_admin:
        abort(403, 'Access denied')
    
    return jsonify(order.to_dict())

@app.route('/api/orders/<int:order_id>/status', methods=['PUT'])
def update_order_status():
    require_admin()  # Only admin can update order status
    data = request.get_json() or {}
    status = data.get('status')
    
    if not status:
        abort(400, 'Status required')
    
    order = Order.query.get_or_404(request.view_args['order_id'])
    order.status = status
    db.session.commit()

    return jsonify(order.to_dict())

@app.route('/api/orders/<int:order_id>/delivery_status', methods=['PUT'])
def update_order_delivery_status(order_id):
    require_admin()
    data = request.get_json() or {}
    status = data.get('delivery_status')
    if not status:
        abort(400, 'delivery_status required')
    order = Order.query.get_or_404(order_id)
    order.delivery_status = status
    title = 'Order Update'
    message = f'Your order #{order.id} status updated to {status}'
    ntype = 'order_status_updated'
    if status == 'Shipped':
        title = 'Order Shipped'
        message = f'Your order #{order.id} has been shipped'
        ntype = 'order_shipped'
    elif status == 'Delivered':
        title = 'Order Delivered'
        message = f'Your order #{order.id} has been delivered'
        ntype = 'order_delivered'
    elif status == 'Cancelled':
        title = 'Order Cancelled'
        message = f'Your order #{order.id} has been cancelled'
        ntype = 'order_cancelled'
    notif = Notification(user_id=order.user_id, title=title, message=message, type=ntype)
    db.session.add(notif)
    db.session.commit()
    return jsonify(order.to_dict())

@app.route('/api/orders/<int:order_id>/payment_status', methods=['PUT'])
def update_order_payment_status(order_id):
    require_admin()
    data = request.get_json() or {}
    status = data.get('payment_status')
    if not status:
        abort(400, 'payment_status required')
    order = Order.query.get_or_404(order_id)
    order.payment_status = status
    db.session.commit()
    return jsonify(order.to_dict())

# Cart API
@app.route('/api/cart/items', methods=['GET'])
def get_cart_items():
    user = get_user_from_request()
    if not user:
        abort(401, 'Authentication required')
    items = CartItem.query.filter_by(user_id=user.id).order_by(CartItem.added_at.desc()).all()
    result = []
    for it in items:
        p = Product.query.get(it.product_id)
        result.append({
            'id': it.id,
            'product_id': it.product_id,
            'quantity': it.quantity,
            'total_price': it.total_price,
            'added_at': it.added_at.isoformat() if it.added_at else None,
            'product_name': p.name if p else None,
            'product_price': p.price if p else None,
            'image_url': p.image_url if p else None,
        })
    return jsonify(result)

@app.route('/api/cart/items', methods=['POST'])
def add_cart_item():
    user = get_user_from_request()
    if not user:
        abort(401, 'Authentication required')
    data = request.get_json() or {}
    product_id = data.get('product_id')
    quantity = int(data.get('quantity') or 1)
    if not product_id:
        abort(400, 'product_id required')
    p = Product.query.get_or_404(int(product_id))
    total_price = float(p.price) * quantity
    item = CartItem(user_id=user.id, product_id=p.id, quantity=quantity, total_price=total_price)
    db.session.add(item)
    db.session.commit()
    return jsonify({'id': item.id}), 201

@app.route('/api/cart/items/<int:item_id>', methods=['PUT'])
def update_cart_item(item_id):
    user = get_user_from_request()
    if not user:
        abort(401, 'Authentication required')
    item = CartItem.query.get_or_404(item_id)
    if item.user_id != user.id:
        abort(403, 'Access denied')
    data = request.get_json() or {}
    quantity = int(data.get('quantity') or item.quantity)
    p = Product.query.get(item.product_id)
    item.quantity = quantity
    item.total_price = float(p.price) * quantity if p else item.total_price
    db.session.commit()
    return jsonify({'id': item.id, 'quantity': item.quantity, 'total_price': item.total_price})

@app.route('/api/cart/items/<int:item_id>', methods=['DELETE'])
def delete_cart_item(item_id):
    user = get_user_from_request()
    if not user:
        abort(401, 'Authentication required')
    item = CartItem.query.get_or_404(item_id)
    if item.user_id != user.id:
        abort(403, 'Access denied')
    db.session.delete(item)
    db.session.commit()
    return jsonify({'message': 'Cart item deleted'}), 200

# Notifications API
@app.route('/api/notifications', methods=['GET'])
def get_notifications():
    user = get_user_from_request()
    if not user:
        abort(401, 'Authentication required')
    notifs = Notification.query.filter_by(user_id=user.id).order_by(Notification.created_at.desc()).all()
    return jsonify([n.to_dict() for n in notifs])

@app.route('/api/notifications', methods=['POST'])
def create_notification():
    admin = require_admin()
    data = request.get_json() or {}
    user_id = int(data.get('user_id'))
    title = data.get('title')
    message = data.get('message')
    type = data.get('type')
    if not user_id or not title or not message:
        abort(400, 'user_id, title and message required')
    n = Notification(user_id=user_id, title=title, message=message, type=type, is_read=False)
    db.session.add(n)
    db.session.commit()
    return jsonify(n.to_dict()), 201

@app.route('/api/notifications/<int:notif_id>/read', methods=['PUT'])
def mark_notification_read(notif_id):
    user = get_user_from_request()
    if not user:
        abort(401, 'Authentication required')
    n = Notification.query.get_or_404(notif_id)
    if n.user_id != user.id:
        abort(403, 'Access denied')
    n.is_read = True
    db.session.commit()
    return jsonify(n.to_dict())

@app.route('/api/notifications/<int:notif_id>', methods=['DELETE'])
def delete_notification(notif_id):
    user = get_user_from_request()
    if not user:
        abort(401, 'Authentication required')
    n = Notification.query.get_or_404(notif_id)
    if n.user_id != user.id and not user.is_admin:
        abort(403, 'Access denied')
    db.session.delete(n)
    db.session.commit()
    return jsonify({'message': 'Notification deleted'}), 200

@app.route('/api/orders/<int:order_id>', methods=['DELETE'])
def delete_order(order_id):
    require_admin()  # Only admin can delete orders
    order = Order.query.get_or_404(order_id)
    
    # Delete all order items first (cascade should handle this, but being explicit)
    OrderItem.query.filter_by(order_id=order_id).delete()
    db.session.delete(order)
    db.session.commit()
    
    return jsonify({'message': 'Order deleted successfully'}), 200

@app.route('/api/products/audit/add', methods=['GET'])
def get_product_additions():
    require_admin()  # Only admin can view audit logs
    additions = AddPro.query.order_by(AddPro.created_at.desc()).all()
    return jsonify([a.to_dict() for a in additions])

@app.route('/api/products/audit/edit', methods=['GET'])
def get_product_edits():
    require_admin()  # Only admin can view audit logs
    edits = EditPro.query.order_by(EditPro.created_at.desc()).all()
    return jsonify([e.to_dict() for e in edits])

@app.route('/api/products/audit/delete', methods=['GET'])
def get_product_deletions():
    require_admin()  # Only admin can view audit logs
    deletions = DelPro.query.order_by(DelPro.created_at.desc()).all()
    return jsonify([d.to_dict() for d in deletions])

@app.route('/api/products/audit/all', methods=['GET'])
def get_all_product_audits():
    require_admin()  # Only admin can view audit logs
    additions = AddPro.query.order_by(AddPro.created_at.desc()).all()
    edits = EditPro.query.order_by(EditPro.created_at.desc()).all()
    deletions = DelPro.query.order_by(DelPro.created_at.desc()).all()
    
    return jsonify({
        'additions': [a.to_dict() for a in additions],
        'edits': [e.to_dict() for e in edits],
        'deletions': [d.to_dict() for d in deletions]
    })

# Image upload serving
@app.route('/uploads/<filename>')
def uploaded_file(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify(status='ok', db=os.path.exists(os.path.join(BASE_DIR, 'brightbuy.db')))

# Basic static serving so frontend can be used (serves index.html for SPA)
@app.route('/', defaults={'path':''})
@app.route('/<path:path>')
def serve(path):
    # If requesting API, return 404 so API routes take precedence
    if path.startswith('api/'):
        abort(404)
    # serve files from the frontend build directory
    if path != "" and os.path.exists(os.path.join(app.static_folder, path)):
        return send_from_directory(app.static_folder, path)
    # default to index.html for SPA
    index_path = os.path.join(app.static_folder, 'index.html')
    if os.path.exists(index_path):
        return send_from_directory(app.static_folder, 'index.html')
    return jsonify(message='Frontend build not found. Place compiled frontend build (index.html) in the frontend folder.'), 404

if __name__ == '__main__':
    with app.app_context():
        # Create all tables including new audit tables (add_pro, edit_pro, del_pro)
        db.create_all()
        print('Database tables created/updated successfully!')
        print('Tables: user, product, order, order_item, cart_item, add_pro, edit_pro, del_pro')

        # Ensure schema compatibility: add missing columns if upgrading from older DB
        try:
            cols = db.session.execute(text("PRAGMA table_info(product)"))
            col_names = {row[1] for row in cols}
            if 'image_url' not in col_names:
                print('Migrating: adding image_url column to product table...')
                db.session.execute(text("ALTER TABLE product ADD COLUMN image_url VARCHAR(500)"))
                db.session.commit()
                print('Migration complete: image_url column added.')
            if 'is_visible' not in col_names:
                print('Migrating: adding is_visible column to product table...')
                db.session.execute(text("ALTER TABLE product ADD COLUMN is_visible INTEGER DEFAULT 0 NOT NULL"))
                db.session.commit()
                print('Migration complete: is_visible column added.')
            if 'category' not in col_names:
                print('Migrating: adding category column to product table...')
                db.session.execute(text("ALTER TABLE product ADD COLUMN category VARCHAR(100)"))
                db.session.commit()
                print('Migration complete: category column added.')
            if 'rating' not in col_names:
                print('Migrating: adding rating column to product table...')
                db.session.execute(text("ALTER TABLE product ADD COLUMN rating FLOAT DEFAULT 0.0 NOT NULL"))
                db.session.commit()
                print('Migration complete: rating column added.')
            if 'quantity' not in col_names:
                print('Migrating: adding quantity column to product table...')
                db.session.execute(text("ALTER TABLE product ADD COLUMN quantity INTEGER DEFAULT 0 NOT NULL"))
                db.session.commit()
                print('Migration complete: quantity column added.')
            if 'in_stock' not in col_names:
                print('Migrating: adding in_stock column to product table...')
                db.session.execute(text("ALTER TABLE product ADD COLUMN in_stock INTEGER DEFAULT 1 NOT NULL"))
                db.session.commit()
                print('Migration complete: in_stock column added.')
        except Exception as e:
            # Non-fatal: continue startup even if migration fails
            print(f'Warning: product table migration check failed: {e}')
        
        # Create admin user if it doesn't exist
        if not User.query.filter_by(email='admin@brightbuy.com').first():
            admin = User(
                email='admin@brightbuy.com',
                name='Admin',
                is_admin=True
            )
            admin.set_password('admin123')
            db.session.add(admin)
            db.session.commit()
            print('Admin user created: admin@brightbuy.com / admin123')
    app.run(host='0.0.0.0', port=5000, debug=True)
from models import Notification
