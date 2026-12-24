import {
  Clock,
  XCircle,
  ShieldOff,
  Store,
  Package,
  ShoppingCart,
  User,
  Lock,
  SlidersHorizontal,
  Repeat,
  ScanLine,
  Building2,
  TrendingUp,
  Tag,
  Warehouse,
  Wallet,
  Truck,
  LayoutDashboard,
  Users,
  BarChart2,
  Settings,
  ClipboardList,
  AlertTriangle,
  Plus,
  UserPlus,
} from "lucide-react";

export const heroGraph = [40, 65, 50, 80, 60, 95, 70];

export const managerProperties = [
  "Customizable organizational reporting dashboards",
  "Role-based access control for team members",
  "Cross-platform POS connectivity",
];

export const STATUS_CONFIG = {
  pending: {
    Icon: Clock,
    iconBg: "bg-amber-50",
    iconColor: "text-amber-500",
    ring: "ring-amber-100",
    bar: "bg-amber-400",
    badge: "bg-amber-50 text-amber-600 border-amber-200",
    accent: "text-amber-500",
    heading: "Account Pending",
  },
  rejected: {
    Icon: XCircle,
    iconBg: "bg-red-50",
    iconColor: "text-red-500",
    ring: "ring-red-100",
    bar: "bg-red-500",
    badge: "bg-red-50 text-red-600 border-red-200",
    accent: "text-red-500",
    heading: "Account Rejected",
  },
  suspended: {
    Icon: ShieldOff,
    iconBg: "bg-orange-50",
    iconColor: "text-orange-500",
    ring: "ring-orange-100",
    bar: "bg-orange-500",
    badge: "bg-orange-50 text-orange-600 border-orange-200",
    accent: "text-orange-500",
    heading: "Account Suspended",
  },
};

export const posProperties = [
  { label: "Multi-Store", icon: Store },
  { label: "Live Sync", icon: Repeat },
  { label: "Smart Scanning", icon: ScanLine },
];

export const wholesaleProperties = ["Volume-Based Pricing", "Pallet-Level Tracking", "Custom EDI Support"];

export const plans = [
  {
    name: "Starter",
    monthly: "$49",
    annual: "$39",
    period: "/mo",
    description: "Essential tools for small vendors to manage core inventory and basic sales.",
    features: ["Unlimited Daily Transactions", "Basic Receipt Customization", "Mobile POS Support"],
    ctaLabel: "Get Started",
    ctaTo: "/register",
    highlighted: false,
  },
  {
    name: "Professional",
    monthly: "$149",
    annual: "$119",
    period: "/mo",
    description: "Powerful automation and integrations for growing medium-sized businesses.",
    features: ["Offline Mode Sync", "Employee Shift Management", "Customer Loyalty Program", "Advanced Analytics"],
    ctaLabel: "Get Started",
    ctaTo: "/register",
    highlighted: true,
  },
  {
    name: "Enterprise",
    monthly: "Custom",
    annual: "Custom",
    period: null,
    description: "Tailored workflows, dedicated support, and enterprise-grade security controls.",
    features: ["Custom POS Hardware Integration", "Advanced Fraud Detection", "White-label Receipts", "24/7 Dedicated Support"],
    ctaLabel: "Contact Sales",
    ctaTo: "#",
    highlighted: false,
  },
];

export const comparisonRows = [
  { feature: "Offline Mode", starter: false, pro: true, enterprise: true },
  { feature: "Barcode Scanner Support", starter: true, pro: true, enterprise: true },
  { feature: "Receipt Printing", starter: true, pro: true, enterprise: true },
  { feature: "Split Payments", starter: false, pro: true, enterprise: true },
  { feature: "API Access", starter: "Restricted", pro: "Full POS API", enterprise: "Webhooks + SDKs" },
];

export const FAQS = [
  {
    question: "Can I change my plan later?",
    answer: "Absolutely. You can upgrade or downgrade your plan at any time from your billing settings. Changes take effect at the start of your next billing cycle.",
  },
  {
    question: "What payment methods do you accept?",
    answer: "We accept all major credit cards (Visa, Mastercard, Amex), as well as bank transfers for annual Enterprise plans.",
  },
  {
    question: "Is there a free trial?",
    answer: "Yes — all plans include a 14-day free trial with no credit card required. You'll have full access to every feature in your chosen tier.",
  },
  {
    question: "Do you offer discounts for non-profits?",
    answer: "Yes, we offer a 30% discount for registered non-profit organisations. Contact our sales team with your documentation to get started.",
  },
];

export const adminNavItems = [
  { label: "Dashboard", icon: LayoutDashboard, to: "/admin" },
  { label: "Vendors", icon: Users, to: "/admin/vendors" },
  { label: "Vendor Requests", icon: ClipboardList, to: "/admin/vendor-requests" },
  { label: "Orders", icon: ShoppingCart, to: "/admin/orders" },
  { label: "Reports", icon: BarChart2, to: "/admin/reports" },
  { label: "Settings", icon: Settings, to: "/admin/settings" },
];

export const ADMIN_NO_SEARCHBAR_ROUTES = ["/admin", "/admin/reports", "/admin/settings"];

export const ordersData = [
  { id: "ORD-2024-0091", vendor: "Nexus Electronics", initials: "NE", avatarColor: "bg-indigo-50 text-indigo-600", items: 24, total: 12450.0, date: "Oct 24, 2024", time: "02:14 PM" },
  { id: "ORD-2024-0088", vendor: "Apex Supply Co.", initials: "AS", avatarColor: "bg-amber-50 text-amber-700", items: 8, total: 3200.0, date: "Oct 24, 2024", time: "11:42 AM" },
  { id: "ORD-2024-0085", vendor: "Oasis Lifestyle", initials: "OL", avatarColor: "bg-green-50 text-green-700", items: 41, total: 28900.0, date: "Oct 23, 2024", time: "04:05 PM" },
  { id: "ORD-2024-0079", vendor: "Vanguard Gear", initials: "VG", avatarColor: "bg-red-50 text-red-600", items: 5, total: 870.5, date: "Oct 22, 2024", time: "09:30 AM" },
  { id: "ORD-2024-0072", vendor: "Lumina Goods", initials: "LG", avatarColor: "bg-blue-50 text-blue-600", items: 13, total: 5640.0, date: "Oct 21, 2024", time: "01:18 PM" },
];

export const adminSystemsStatus = [
  { label: "Core API", status: "99.9% Uptime", color: "bg-green-500" },
  { label: "Payment Gateway", status: "Operational", color: "bg-green-500" },
  { label: "Email Service", status: "Delayed", color: "bg-purple-400" },
];

export const vendorPerformanceData = [
  { name: "V1", revenue: 48000 },
  { name: "V2", revenue: 37000 },
  { name: "V3", revenue: 29000 },
  { name: "V4", revenue: 41000 },
  { name: "V5", revenue: 22000 },
];

export const productDistribution = [
  { label: "Electronics", pct: 45, color: "#10B981" },
  { label: "Apparel", pct: 30, color: "#6366F1" },
  { label: "Other", pct: 25, color: "#D1D5DB" },
];

export const periods = ["30 Days", "Quarter", "YTD"];

export const stats = [
  { label: "Total Active Vendors", value: "1,284", change: "+12.5%", up: true, icon: Store, iconBg: "bg-indigo-50", iconColor: "text-indigo-500" },
  { label: "Products Managed", value: "45.2K", change: "+8.2%", up: true, icon: Package, iconBg: "bg-green-50", iconColor: "text-secondary" },
  { label: "Orders Processed", value: "8,932", change: "-2.4%", up: false, icon: ShoppingCart, iconBg: "bg-red-50", iconColor: "text-red-400" },
];

export const settingsMenu = [
  { key: "profile", label: "Profile Settings", icon: User },
  { key: "password", label: "Change Password", icon: Lock },
  { key: "preferences", label: "System Preferences", icon: SlidersHorizontal },
];

export const systemStatus = [
  { label: "Database Sync", status: "Online", ok: true },
  { label: "API Gateway", status: "Online", ok: true },
];

export const systemPreferencesItems = [
  { key: "emailNotifications", label: "Email Notifications", desc: "Receive system alerts via email" },
  { key: "vendorAlerts", label: "Vendor Alerts", desc: "Get notified for new vendor requests" },
  { key: "maintenanceMode", label: "Maintenance Mode", desc: "Put platform in read-only mode" },
];

export const timeZones = ["UTC", "America/New_York", "America/Los_Angeles", "Asia/Karachi", "Europe/London"];

export const vendor = {
  name: "Acme Electronics Corp",
  status: "Active",
  vendorId: "VND-8834-ACE",
  taxId: "**-***4921",
  category: "Consumer Electronics, Components",
  address: "1245 Innovation Pkwy, Suite 400\nSan Jose, CA 95110",
  contact: {
    name: "Robert Sterling",
    title: "VP of Global Distribution",
    email: "r.sterling@acme-corp.com",
    phone: "+1 (408) 555-0199",
  },
};

export const topProducts = [
  { sku: "ACM-CPU-X9", name: "Quantum Core Processor X9", cost: "$245.00", stock: 850, stockLevel: "high" },
  { sku: "ACM-MEM-32G", name: "32GB DDR5 RAM Kit", cost: "$112.50", stock: 120, stockLevel: "low" },
  { sku: "ACM-SSD-2T", name: "2TB NVMe Solid State Drive", cost: "$165.00", stock: 1200, stockLevel: "high" },
];

export const purchaseOrders = [
  { po: "PO-2023-8942", date: "Oct 24, 2023", status: "Delivered", amount: "$45,200.00" },
  { po: "PO-2023-8901", date: "Oct 12, 2023", status: "In Transit", amount: "$12,850.50" },
  { po: "PO-2023-8876", date: "Sep 28, 2023", status: "Delivered", amount: "$89,400.00" },
];

export const vendorDetailItems = [
  { label: "Vendor ID", value: vendor.vendorId },
  { label: "Tax ID / EIN", value: vendor.taxId },
  { label: "Category", value: vendor.category },
  { label: "HQ Address", value: vendor.address },
];

export const singleVendorStatusStyle = (s) => {
  if (s === "Delivered") return "bg-green-100 text-green-700";
  if (s === "In Transit") return "bg-blue-100 text-blue-600";
  return "bg-gray-100 text-gray-500";
};

export const requestsData = [
  { id: 1, initial: "A", shopName: "Apex Supplies Ltd", ownerName: "Sarah Jenkins", email: "sarah@apexsupplies.com", phone: "+1 (555) 019-2834", requestDate: "2023-10-24", status: "Pending Review" },
  { id: 2, initial: "G", shopName: "Global Tech Traders", ownerName: "Marcus Chen", email: "m.chen@globaltech.io", phone: "+44 7700 900077", requestDate: "2023-10-23", status: "Pending Review" },
  { id: 3, initial: "B", shopName: "Blue Ridge Supplies", ownerName: "Amara Osei", email: "amara@blueridge.co", phone: "+1 (312) 456-7890", requestDate: "2023-10-21", status: "Pending Review" },
];

export const vendorsData = [
  { id: 1, initial: "N", shopName: "Nexus Electronics", ownerName: "Sarah Jenkins", products: 1245, orders: 8902, status: "Active" },
  { id: 2, initial: "O", shopName: "Oasis Lifestyle", ownerName: "Marcus Thorne", products: 432, orders: 1105, status: "Active" },
  { id: 3, initial: "V", shopName: "Vanguard Gear", ownerName: "Elena Rostova", products: 89, orders: 0, status: "Suspended" },
  { id: 4, initial: "L", shopName: "Lumina Goods", ownerName: "Rachel Green", products: 12, orders: 45, status: "Pending" },
];

export const vendorsStatusStyle = (status) => {
  if (status === "Active") return "bg-green-100 text-green-700";
  if (status === "Suspended") return "bg-red-100 text-red-600";
  return "bg-gray-100 text-gray-500";
};

export const vendorsStatusList = ["All", "Active", "Suspended", "Pending"];

export const getActions = (status) => {
  if (status === "Active") return ["Suspend", "Delete"];
  if (status === "Suspended") return ["Activate", "Delete"];
  if (status === "Pending") return ["Approve", "Delete"];
  return ["Delete"];
};

export const actionStyle = (action) => (action === "Delete" ? "text-red-600 hover:bg-red-50" : "text-gray-700 hover:bg-gray-50");

export const vendorNavItems = [
  { label: "Dashboard", icon: LayoutDashboard, to: "/vendor" },
  { label: "Categories", icon: Tag, to: "/vendor/categories" },
  { label: "Suppliers", icon: Truck, to: "/vendor/suppliers" },
  { label: "Products", icon: Package, to: "/vendor/products" },
  { label: "Orders", icon: ShoppingCart, to: "/vendor/orders" },
  { label: "Purchases", icon: Warehouse, to: "/vendor/purchases" },
  { label: "Expenses", icon: Wallet, to: "/vendor/expenses" },
  { label: "Reports", icon: BarChart2, to: "/vendor/reports" },
  { label: "Managers", icon: Users, to: "/vendor/managers" },
  { label: "Settings", icon: Settings, to: "/vendor/settings" },
];

export const VENDOR_NO_SEARCHBAR_ROUTES = [
  "/vendor",
  "/vendor/settings",
  "/vendor/order-receipt",
  "/vendor/reports",
  "/vendor/purchases/add",
  "/vendor/expenses",
];

export const stockDot = (level) => {
  if (level === "high") return "bg-green-500";
  if (level === "low") return "bg-red-500";
  return "bg-amber-400";
};

export const stockText = (level) => (level === "low" ? "text-red-600 font-semibold" : "text-gray-700");

export const managerStatuses = ["All Status", "Active", "Suspended"];

export const managerStatusStyle = (s) => (s === "Active" ? "bg-green-50 text-green-700 border-green-200" : "bg-gray-50 text-gray-500 border-gray-200");

export const managerStatusDot = (s) => (s === "Active" ? "bg-green-500" : "bg-gray-400");

export const stockStyle = (s) => {
  if (s === "In Stock") return "bg-green-100 text-green-700";
  if (s === "Low Stock") return "bg-red-100 text-red-600";
  return "bg-gray-100 text-gray-500";
};

export const supplierStats = [
  { label: "Total Suppliers", icon: Building2, bg: "bg-indigo-50", ic: "text-indigo-500" },
  { label: "Active", icon: TrendingUp, bg: "bg-green-50", ic: "text-secondary" },
  { label: "Inactive", icon: Package, bg: "bg-red-50", ic: "text-red-400" },
];

export const quickActions = [
  { label: "Add Product", icon: Plus, to: "/vendor/products/add" },
  { label: "Create Order", icon: ClipboardList, to: "/vendor/create-order" },
  { label: "Add Manager", icon: UserPlus, to: "/vendor/managers/add" },
];

export const vendorSettingsMenu = [
  { key: "business", label: "Business Info", icon: Building2 },
  { key: "password", label: "Change Password", icon: Lock },
];

export const managerNavItems = [
  { label: "Dashboard", icon: LayoutDashboard, to: "/manager" },
  { label: "Products", icon: Package, to: "/manager/products" },
  { label: "Categories", icon: Tag, to: "/manager/categories" },
  { label: "Suppliers", icon: Truck, to: "/manager/suppliers" },
  { label: "Stock Alerts", icon: AlertTriangle, to: "/manager/stock-alerts" },
  { label: "Orders", icon: ShoppingCart, to: "/manager/orders" },
  { label: "My Activity", icon: User, to: "/manager/my-activity" },
];

export const MANAGER_NO_SEARCHBAR_ROUTES = [
  "/manager",
  "/manager/my-activity",
  "/manager/order-receipt",
];
