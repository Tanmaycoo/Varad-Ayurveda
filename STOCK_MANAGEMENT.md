# Stock Management

The admin can put stock into the system in three ways:

1. **Manual entry** through a form
2. **Bulk import** from a CSV or Excel (.xlsx) file
3. **Stock adjustment** for corrections, damage and returns

Every change creates a row in the stock ledger so nothing is lost or silently overwritten.

## 1. Core Concepts

| Term | Meaning |
|------|---------|
| **SKU** | Unique code for one sellable pack, for example TRI-100 |
| **Batch** | One lot from a supplier with its own batch number and expiry date |
| **Quantity** | Units remaining in that batch |
| **Available stock** | Sum of quantity across non-expired batches of the SKU |
| **Low-stock threshold** | When available stock falls to this number the item is flagged |
| **FEFO** | First Expiry, First Out: sales take from the batch that expires soonest |

## 2. Manual Entry

Screen: **Admin > Stock > Add Stock**

| Field | Required | Rules |
|-------|----------|-------|
| Product / SKU | Yes | Searchable dropdown; SKU must exist |
| Batch number | Yes | Max 50 characters. If the batch already exists for this SKU the quantity is **added** to it |
| Quantity | Yes | Whole number, 1 or more |
| Manufacture date | No | Cannot be in the future |
| Expiry date | Yes | Must be after today and after manufacture date |
| Purchase price (per unit) | No | 0 or more |
| Supplier | No | Free text |
| Received on | No | Defaults to today |

Buttons: **Save**, **Save and add another**.

On save, the system:
1. Creates or updates the batch
2. Inserts a ledger row of type `purchase`
3. Recalculates the SKU's available stock

## 3. Bulk Import from CSV or Excel

Screen: **Admin > Stock > Import**

### 3.1 Supported files

- `.csv` (UTF-8, comma separated), `.xlsx` (first sheet only)
- Maximum 5 MB or 5,000 rows per file
- First row must be the header row

### 3.2 Columns

| Column | Required | Format | Notes |
|--------|----------|--------|-------|
| **sku** | Yes | Text | Must match an existing variant SKU, unless auto-create is turned on |
| **batch_no** | Yes | Text, max 50 | |
| **quantity** | Yes | Whole number, 0 or more | |
| **expiry_date** | Yes | YYYY-MM-DD (DD-MM-YYYY also accepted) | Must be in the future |
| mfg_date | No | Same date formats | |
| purchase_price | No | Number | |
| supplier | No | Text | |
| mrp | No | Number | Updates the variant MRP if given |
| selling_price | No | Number | Updates the variant price if given |

**Optional auto-create columns** (used only when the SKU does not exist and the admin ticks **Create missing products**):

`product_name`, `category`, `brand`, `pack_size`, `form`, `gst_rate`, `hsn_code`, `description`

### 3.3 Sample file (stock_import_template.csv)

```
sku,batch_no,quantity,expiry_date,mfg_date,purchase_price,supplier,mrp,selling_price
TRI-100,B2401,100,2028-04-30,2026-05-01,95,Vedic Herbs Pvt Ltd,160,150
ASH-100,B2402,60,2028-02-28,2026-03-01,120,Vedic Herbs Pvt Ltd,225,180
BRA-200,B2398,40,2027-12-15,2026-01-10,140,Kerala Ayur Labs,260,220
CHY-500,B2405,25,2027-10-31,,310,Dabur Distributors,420,380
```

The template download button provides this file with the header row and one example row.

### 3.4 Import Modes

| Mode | Behaviour |
|------|-----------|
| **Add to existing stock** (default) | If the SKU and batch exist, quantity is **added**; otherwise a new batch is created |
| **Replace stock** | The batch quantity is **set** to the file value; the difference is logged as an adjustment. Use for stock-taking |

### 3.5 Import Flow

```
Upload file
   |
Parse (papaparse / SheetJS) and normalise headers
   |
Column mapping screen (auto-match by name, admin can fix)
   |
Validate every row
   |
Preview: valid rows, rows with errors, summary counts
   |
Admin chooses mode and confirms
   |
Commit valid rows in ONE database transaction
   |
Result page: success count, failed count, [Download error report]
```

Rows with errors are skipped and listed in the error report. The admin can fix the file and import only the failed rows again.

### 3.6 Validation Rules

| Check | Error message |
|-------|---------------|
| Header missing | Required column "expiry_date" not found |
| SKU empty | Row 5: SKU is required |
| SKU unknown | Row 7: SKU "XYZ-1" does not exist |
| Quantity not a whole number or negative | Row 9: Quantity must be a whole number, 0 or more |
| Expiry in the past | Row 9: Expiry date has already passed |
| Expiry before manufacture date | Row 12: Expiry date is before manufacture date |
| Bad date format | Row 14: Use YYYY-MM-DD |
| Price not a number | Row 15: Purchase price must be a number |
| Selling price above MRP | Row 16: Selling price cannot exceed MRP |
| Duplicate SKU and batch inside the same file | Row 20: Duplicate of row 11 |
| File too large or too many rows | File exceeds 5,000 rows |
| Wrong file type | Only .csv and .xlsx are allowed |

### 3.7 Error Report CSV

```
row,field,message,sku,batch_no
9,expiry_date,Expiry date has already passed,BRA-200,B2398
14,quantity,Quantity must be a whole number,ASH-100,B2402
```

### 3.8 Reference Logic (Node.js)

```js
// services/csvImport.js (outline)
const Papa = require('papaparse');
const XLSX = require('xlsx');

function parseFile(file) {
  if (file.originalname.endsWith('.xlsx')) {
    const wb = XLSX.read(file.buffer, { type: 'buffer', cellDates: true });
    return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '' });
  }
  const text = file.buffer.toString('utf8');
  return Papa.parse(text, { header: true, skipEmptyLines: true,
    transformHeader: h => h.trim().toLowerCase().replace(/\s+/g, '_') }).data;
}

async function validateRows(rows, skuMap) {
  const errors = [], valid = [], seen = new Set();
  rows.forEach((r, i) => {
    const row = i + 2;                       // header is row 1
    const fail = (field, msg) => errors.push({ row, field, message: msg, raw: r });
    if (!r.sku) return fail('sku', 'SKU is required');
    if (!skuMap.has(r.sku)) return fail('sku', `SKU "${r.sku}" does not exist`);
    if (!r.batch_no) return fail('batch_no', 'Batch number is required');
    const qty = Number(r.quantity);
    if (!Number.isInteger(qty) || qty < 0) return fail('quantity', 'Quantity must be a whole number, 0 or more');
    const exp = toDate(r.expiry_date);
    if (!exp) return fail('expiry_date', 'Use YYYY-MM-DD');
    if (exp <= new Date()) return fail('expiry_date', 'Expiry date has already passed');
    const key = `${r.sku}|${r.batch_no}`;
    if (seen.has(key)) return fail('batch_no', 'Duplicate SKU and batch in file');
    seen.add(key);
    valid.push({ ...r, quantity: qty, expiry: exp, variantId: skuMap.get(r.sku) });
  });
  return { valid, errors };
}

async function commit(jobId, validRows, mode, userId) {
  await prisma.$transaction(async tx => {
    for (const r of validRows) {
      const batch = await tx.stockBatch.findUnique({
        where: { variantId_batchNo: { variantId: r.variantId, batchNo: r.batch_no } } });
      const before = batch?.quantity ?? 0;
      const after = mode === 'replace' ? r.quantity : before + r.quantity;
      await tx.stockBatch.upsert({
        where: { variantId_batchNo: { variantId: r.variantId, batchNo: r.batch_no } },
        update: { quantity: after, expiryDate: r.expiry },
        create: { variantId: r.variantId, batchNo: r.batch_no, quantity: after,
                  expiryDate: r.expiry, purchasePrice: r.purchase_price || null } });
      await tx.stockMovement.create({ data: {
        variantId: r.variantId, changeQty: after - before,
        type: 'import', reference: `import:${jobId}`, userId } });
    }
  });
}
```

## 4. Stock Adjustment

Screen: **Admin > Stock > Adjust**

| Reason | Effect | Note required |
|--------|--------|---------------|
| Count correction | Set quantity to counted number | Yes |
| Damaged | Reduce | Yes |
| Expired (written off) | Reduce, batch cleared | No |
| Customer return (restockable) | Increase | No |
| Lost or theft | Reduce | Yes |

An adjustment never edits history; it adds a new ledger row.

## 5. Stock Rules at Sale Time

1. On checkout the server re-checks available stock; if insufficient the order is blocked with a message naming the item.
2. On order creation, inside a transaction:
   - Select batches for the SKU where `expiry_date > today` and `quantity > 0`, ordered by `expiry_date` ascending (FEFO)
   - Lock the rows (`SELECT ... FOR UPDATE`) so two buyers cannot take the same unit
   - Deduct across batches until the ordered quantity is met
   - Write one ledger row (type `sale`) per batch used, and store `batch_id` on the order item
3. On cancellation before shipment: add the quantity back to the same batch and write a `cancel_restore` ledger row.
4. Batches within **30 days of expiry** can optionally be hidden from sale (setting: `min_days_before_expiry`).

## 6. Alerts and Automation

| Trigger | Action |
|---------|--------|
| Available stock at or below threshold | Show in dashboard Low Stock card; email admin once per day |
| Batch expires within 60 days | Show in Expiring Soon tab and dashboard card |
| Batch expired | Excluded from sale automatically; shown in Expired tab for write-off |
| Product reaches zero | Product page shows Out of Stock; Add to Cart disabled |

A nightly job (node-cron at 02:00) sends the daily summary email.

## 7. Export

**Admin > Stock > Export** downloads the current stock as CSV or XLSX with the same columns as the import template, plus `product_name`, `available_qty` and `stock_value` (quantity multiplied by purchase price). The exported file can be edited and imported back using **Replace** mode for stock-taking.

## 8. Permissions

| Action | Admin | Staff |
|--------|-------|-------|
| View stock | Yes | Yes |
| Add stock manually | Yes | Yes |
| Import CSV or Excel | Yes | Yes |
| Adjust, write off | Yes | No |
| Replace mode import | Yes | No |
| Delete a batch | Yes | No |
| View purchase prices | Yes | No |

## 9. Test Checklist

- Import a valid file: batches created, ledger rows written
- Import a file with 3 bad rows: only valid rows saved, error report lists the 3
- Import the same file twice in Add mode: quantities double (warn the admin if the file name was imported before)
- Replace mode: quantity set to file value, difference logged
- Duplicate SKU and batch inside one file is rejected
- Order of 10 units spanning two batches deducts from the earlier expiry first
- Two simultaneous orders for the last unit: one succeeds, one is blocked
- Cancelled order restores the correct batch
- Expired batch is never sold
- Opening an .xlsx with dates as real date cells and as text both import correctly
