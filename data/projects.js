/* ------------------------------------------------------------------
   MK Portfolio — project data (the single source of truth).
   You can edit this file by hand, or use admin.html to publish changes.
   Each text field is bilingual: { ar: "...", en: "..." }.
------------------------------------------------------------------- */
window.MK_DATA = {
  "updatedAt": "2026-12-25T00:00:00.000Z",
  "projects": [
    {
      "id": "windows-sales-system",
      "accent": "#ffb224",
      "title": { "ar": "نظام مبيعات ويندوز", "en": "Windows Sales System" },
      "kicker": { "ar": "نظام نقطة بيع · تطبيق ويندوز", "en": "POS SYSTEM · WINDOWS APP" },
      "year": "2026",
      "tagline": { "ar": "كاشير كامل، من غير إنترنت.", "en": "A full cashier. No internet needed." },
      "body": {
        "ar": "نظام كاشير ومخزن وحسابات متكامل لمحلات البن والكافيهات. بيبيع بالوزن وبالمبلغ، بيدير الترابيزات والتلاجة، وبيطبع فواتير حرارية — وكل ده أوفلاين، على ويندوز أو كتطبيق PWA.",
        "en": "A complete POS, inventory and accounting system for coffee shops and cafés. It sells by weight or amount, manages tables and the fridge, prints thermal receipts — and runs offline on Windows or as an installable PWA."
      },
      "features": {
        "ar": [
          "بيع بالوزن أو بالمبلغ مع أوزان جاهزة (كيلو / نص / ربع / ثمن)",
          "تلاجة وجرد ومخزون وترابيزات ومصروفات وحساب آجل",
          "فواتير حرارية وتقارير يومية وأرباح وحضور وورديات",
          "نسخة Windows EXE + PWA + عمل بدون إنترنت"
        ],
        "en": [
          "Sell by weight or amount, with quick-weight buttons (kg / ½ / ¼ / ⅛)",
          "Fridge, stock, tables, expenses and credit ledger",
          "Thermal receipts, daily reports, profit, staff presence and shifts",
          "Windows EXE build + installable PWA + offline mode"
        ]
      },
      "stack": ["React 19", "TypeScript", "Vite", "Tailwind CSS", "Electron", "PWA", "Recharts"],
      "links": {
        "github": "https://github.com/mk1916844-debug/windows-sales-system",
        "live": ""
      },
      "cover": "assets/projects/windows-sales-system-1.webp",
      "second": "assets/projects/windows-sales-system-2.webp"
    },
    {
      "id": "esketocafe",
      "accent": "#ff7a45",
      "title": { "ar": "إسكيتو كافيه POS", "en": "Esketo Café POS" },
      "kicker": { "ar": "كاشير كافيهات · تطبيق ويب", "en": "CAFÉ POS · PWA" },
      "year": "2026",
      "tagline": { "ar": "خفيف، عربي، وجاهز للشغل.", "en": "Light, Arabic-first, ready to work." },
      "body": {
        "ar": "نظام نقطة بيع عملي للكافيهات ومحلات البن: بيع بالوزن والمبلغ، درجات تحميص، تلاجة وجرد، مصروفات وحساب آجل. واجهة عربية داكنة سريعة، بتشتغل أوفلاين وبتتثبّت كتطبيق.",
        "en": "A practical POS for cafés and coffee shops: weighted sales, roast levels, fridge stock, expenses and credit. A fast dark Arabic interface that works offline and installs like an app."
      },
      "features": {
        "ar": [
          "شاشة بيع بالوزن أو بالمبلغ مع أزرار أوزان جاهزة",
          "درجات تحميص وتصنيفات للبن والمشروبات والتلاجة",
          "باركود ومخزون أكواب وجرد ومصروفات وحساب آجل",
          "تقفيل يومي وتقارير أرباح وطباعة فواتير"
        ],
        "en": [
          "Sell by weight or amount with quick-weight buttons",
          "Roast levels and categories for coffee, drinks and fridge",
          "Barcode-ready, cup stock, inventory, expenses and credit ledger",
          "Daily closing, profit reports and receipt printing"
        ]
      },
      "stack": ["React 19", "TypeScript", "Vite", "Tailwind CSS", "PWA", "Recharts"],
      "links": {
        "github": "https://github.com/mk1916844-debug/esketocafe",
        "live": ""
      },
      "cover": "assets/projects/esketocafe-1.webp",
      "second": "assets/projects/esketocafe-2.webp"
    },
    {
      "id": "newshoes",
      "accent": "#b9c9ff",
      "title": { "ar": "نيو شوز", "en": "New Shoes" },
      "kicker": { "ar": "متجر إلكتروني · متجر أحذية", "en": "E-COMMERCE · SHOE STORE" },
      "year": "2026",
      "tagline": { "ar": "متجر أحذية عربي، من أول ضغطة لآخر طلب.", "en": "An Arabic shoe store, from first click to checkout." },
      "body": {
        "ar": "متجر إلكتروني كامل للأحذية الرياضية والكلاسيكية والصيفية. كتالوج بصور وفلاتر ومقارنة، سلة ودفع عند الاستلام، حسابات وتقييمات، ولوحة إدارة للطلبات والمخزون والتحليلات.",
        "en": "A full e-commerce store for sport, classic and summer shoes: a filterable catalogue, compare, cart, cash-on-delivery checkout, customer accounts, reviews and an admin dashboard for orders, stock and analytics."
      },
      "features": {
        "ar": [
          "كتالوج بفلاتر وبحث ومقارنة وأحدث المنتجات",
          "سلة ودفع عند الاستلام وكوبونات وتتبع طلبات",
          "تقييمات، مفضلة، مرتجعات وتنبيهات انخفاض الأسعار",
          "لوحة تحكم للطلبات والمخزون والتحليلات والمحاسبة"
        ],
        "en": [
          "Filterable catalogue, search, compare and recently viewed",
          "Cart, cash-on-delivery checkout, coupons and order tracking",
          "Reviews, wishlist, returns and price-drop alerts",
          "Admin dashboard for orders, stock, analytics and accounting"
        ]
      },
      "stack": ["React 19", "TypeScript", "Vite", "Tailwind CSS", "Firebase", "Recharts", "Motion"],
      "links": {
        "github": "https://github.com/mk1916844-debug/newshoes",
        "live": "https://newshoes-liard.vercel.app"
      },
      "cover": "assets/projects/newshoes-1.webp",
      "second": "assets/projects/newshoes-2.webp"
    }
  ]
};
