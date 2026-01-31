-- PakResto ERP: Inventory & Operations Schema (Cloudflare D1 Optimized)

-- 1. Suppliers Table
CREATE TABLE suppliers (
    id TEXT PRIMARY KEY, -- SQLite uses TEXT for UUIDs
    name TEXT NOT NULL,
    ntn_number TEXT,
    contact_person TEXT,
    phone TEXT NOT NULL,
    email TEXT,
    address TEXT,
    city TEXT DEFAULT 'Lahore',
    payment_terms TEXT,
    outstanding_balance REAL DEFAULT 0.00, -- DECIMAL becomes REAL
    created_at TEXT DEFAULT CURRENT_TIMESTAMP -- TIMESTAMP becomes TEXT
);

-- 2. Inventory Items (Master Data)
CREATE TABLE inventory_items (
    id TEXT PRIMARY KEY,
    sku TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    category TEXT,
    unit TEXT NOT NULL,
    min_stock_level REAL DEFAULT 0,
    current_stock REAL DEFAULT 0,
    average_unit_cost REAL DEFAULT 0,
    is_active INTEGER DEFAULT 1, -- BOOLEAN becomes INTEGER (1/0)
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- 3. Stock Batches (FIFO Tracking)
CREATE TABLE stock_batches (
    id TEXT PRIMARY KEY,
    item_id TEXT REFERENCES inventory_items(id),
    batch_number TEXT,
    supplier_id TEXT REFERENCES suppliers(id),
    quantity_received REAL NOT NULL,
    quantity_remaining REAL NOT NULL,
    unit_cost REAL NOT NULL,
    received_at TEXT DEFAULT CURRENT_TIMESTAMP,
    expiry_date TEXT, -- DATE becomes TEXT
    po_reference TEXT
);

-- 4. Recipe Management
CREATE TABLE menu_items (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT,
    selling_price REAL NOT NULL,
    tax_category TEXT,
    is_active INTEGER DEFAULT 1
);

CREATE TABLE recipe_ingredients (
    id TEXT PRIMARY KEY,
    menu_item_id TEXT REFERENCES menu_items(id),
    ingredient_id TEXT REFERENCES inventory_items(id),
    quantity_required REAL NOT NULL,
    wastage_allowance REAL DEFAULT 0
);

-- 5. Wastage Tracking
CREATE TABLE wastage_logs (
    id TEXT PRIMARY KEY,
    item_id TEXT REFERENCES inventory_items(id),
    quantity REAL NOT NULL,
    reason_code TEXT,
    logged_by TEXT,
    logged_at TEXT DEFAULT CURRENT_TIMESTAMP,
    theoretical_cost_impact REAL
);

-- 6. Local Compliance (FBR Logs)
CREATE TABLE fbr_pos_logs (
    id TEXT PRIMARY KEY,
    invoice_number TEXT UNIQUE,
    fbr_invoice_number TEXT,
    total_amount REAL,
    tax_amount REAL,
    status TEXT,
    response_payload TEXT, -- JSONB becomes TEXT (store as JSON string)
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);