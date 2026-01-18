# Design Guidelines: نظام نقاط البيع (POS System)

## Brand Identity
**Purpose**: A professional Arabic-language POS system for retail businesses to manage sales, inventory, and track profits efficiently.

**Aesthetic Direction**: Clean, professional, data-focused interface with a bold primary color for CTAs. The design emphasizes efficiency and speed for retail environments.

**Memorable Element**: Lightning-fast barcode scanning that auto-detects and adds products without manual intervention - the camera opens, finds the barcode, extracts it, and closes automatically.

**Language & Direction**: Full RTL (Right-to-Left) Arabic interface. All text, layouts, and navigation must flow right-to-left.

---

## Navigation Architecture

**Root Navigation**: Tab Bar (3 tabs)
1. **المبيعات (Sales)** - Primary selling interface
2. **المخزون (Inventory)** - Product management
3. **لوحة التحكم (Dashboard)** - Analytics & settings (password-protected)

**Modal Screens**:
- Password entry (for Dashboard access)
- Barcode camera scanner
- Invoice receipt (post-sale)
- Settings panel

---

## Screen-by-Screen Specifications

### 1. المبيعات (Sales Screen)
**Purpose**: Fast product entry and checkout

**Layout**:
- Header: Standard navigation, title "المبيعات", right button "إتمام البيع" (green, prominent)
- Content: Scrollable
- Top inset: headerHeight + Spacing.xl
- Bottom inset: tabBarHeight + Spacing.xl

**Components**:
- **Barcode Input Section** (card at top):
  - Text input field for manual barcode entry (رمز الباركود)
  - Button "مسح الباركود" (camera icon) - opens camera modal
  - When camera detects barcode: auto-fills field, closes camera, validates against inventory
  - If product found: shows product preview (name, price, available quantity)
  - If not found: error message "المنتج غير موجود في المخزون"

- **Shopping Cart** (سلة المشتريات):
  - List/table of added products
  - Each row: product name, unit price, quantity (+/- buttons), subtotal, delete icon
  - Empty state: illustration + "السلة فارغة"

- **Order Summary Card** (fixed at bottom before "إتمام البيع"):
  - إجمالي العناصر (total items count)
  - إجمالي الكميات (total quantities)
  - المجموع النهائي (grand total with currency symbol)

**Interactions**:
- Pressing "إتمام البيع" → saves sale to database, deducts from inventory, shows invoice modal

### 2. Invoice Modal (فاتورة بيع)
**Purpose**: Receipt display and print

**Layout**: Native modal, centered, white background

**Content**:
- Header: "فاتورة بيع"
- Date and time
- Table: المنتج | الكمية | السعر
- Summary section:
  - إجمالي العناصر
  - إجمالي الكميات
  - المجموع (with currency)
- Footer: "شكراً لزيارتكم"
- Buttons: "طباعة الفاتورة" (primary), "إغلاق" (secondary)

### 3. المخزون (Inventory Screen)
**Purpose**: Product catalog management

**Layout**:
- Header: Standard, title "المخزون", right button "إضافة منتج +" (primary color)
- Content: Scrollable grid/list of product cards
- Top inset: headerHeight + Spacing.xl
- Bottom inset: tabBarHeight + Spacing.xl

**Components**:
- Product cards showing: name, barcode number, purchase price, selling price
- Each card has edit/delete icons
- Empty state: "لا توجد منتجات" + illustration

**Add/Edit Product Modal**:
- Form fields:
  - اسم المنتج (product name)
  - رمز الباركود + "مسح باستخدام الكاميرا" button
  - سعر الشراء (purchase price)
  - سعر البيع (selling price)
  - الكمية (quantity)
- Buttons: "حفظ" (primary), "إلغاء" (secondary)
- Form validation required

**Barcode Types Supported**: EAN-13, EAN-8, UPC-A, Code 128, Code 39, ITF-14, Codabar, GS1-128

### 4. لوحة التحكم (Dashboard Screen)
**Purpose**: Business analytics and settings (password-protected)

**Password Protection**:
- Default password: 12321
- On first access: show password modal
- Wrong password: error message and retry

**Layout**:
- Header: Standard, title "لوحة التحكم", right button "الإعدادات" (gear icon)
- Content: Scrollable
- Top inset: headerHeight + Spacing.xl
- Bottom inset: tabBarHeight + Spacing.xl

**Statistics Section**:
- Filter buttons: يومي | أسبوعي | شهري | تاريخ مخصص
- Metric cards:
  - إجمالي المبيعات (with currency)
  - عدد المنتجات المباعة
  - الربح الصافي = (سعر البيع - سعر الشراء) × الكمية
- List of sold products: name, barcode, quantity sold

**Settings Modal (الإعدادات)**:
- "تغيير كلمة السر" → requires old password + new password
- "تغيير العملة" → picker: ل.س | ₺ | $
- "تصفير الأرباح" → confirmation dialog
- All prices/profits update based on selected currency

### 5. Barcode Camera Modal
**Purpose**: Auto-detect and scan barcodes

**Behavior**:
- Opens camera view (full-screen modal)
- NO capture button - automatic detection
- Visual barcode frame overlay for targeting
- When barcode detected: extracts number, auto-fills parent field, closes modal immediately
- Fast and seamless experience

---

## Color Palette
**Primary**: #2563EB (professional blue)
**Success**: #16A34A (for completed sales, positive stats)
**Danger**: #DC2626 (for delete, errors)
**Background**: #F8F9FA (light neutral)
**Surface**: #FFFFFF
**Text Primary**: #1F2937
**Text Secondary**: #6B7280
**Border**: #E5E7EB

**Currency-specific accents** (subtle indicators):
- ل.س: Warm accent
- ₺: Red accent  
- $: Green accent

---

## Typography
**Font Family**: System Arabic fonts (optimal for RTL)
- iOS: SF Arabic
- Android: Roboto Arabic

**Type Scale**:
- Display: 32px Bold (dashboard totals)
- Title: 24px Bold (screen headers)
- Heading: 18px SemiBold (section titles)
- Body: 16px Regular (product names, descriptions)
- Label: 14px Medium (form labels, buttons)
- Caption: 12px Regular (secondary info)

**RTL Considerations**: All text must align right, numbers may display LTR within RTL context.

---

## Visual Design
- **Icons**: Feather icons from @expo/vector-icons
- **Buttons**: Rounded corners (8px), solid fills for primary actions
- **Cards**: Subtle border (1px #E5E7EB), 12px border radius, white background
- **Input fields**: Border style, 8px radius, focus state with primary color border
- **Floating buttons** (e.g., "إتمام البيع"): Use shadow (shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2)

---

## Assets to Generate

**Required**:
1. **icon.png** - App icon with Arabic POS theme (cash register or barcode symbol)
2. **splash-icon.png** - Launch screen icon
3. **empty-cart.png** - Empty shopping cart illustration (used in Sales screen when cart is empty)
4. **empty-inventory.png** - Empty box/shelf illustration (used in Inventory screen when no products)
5. **barcode-frame.png** - Visual overlay frame for camera scanning (white/translucent frame with corner guides)
6. **receipt-success.png** - Checkmark/receipt icon for successful sale confirmation

**Style**: Clean, minimal line illustrations in primary blue, matching professional POS aesthetic. Avoid cluttered or childish styles.

---

## Technical Requirements
- **Offline-first**: App must work without internet after initial load
- **Database**: Local storage (SQLite or similar) for products, sales, settings
- **Barcode Scanner**: Use expo-barcode-scanner with auto-detection (no manual capture)
- **Multi-device**: Responsive for phone, tablet, desktop
- **Performance**: Fast barcode detection (<1 second), smooth list scrolling with many products