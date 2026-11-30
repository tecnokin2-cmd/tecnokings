import React, { useEffect, useMemo, useState } from "react";
import {
  Search, ShoppingCart, MessageCircle, Truck, ShieldCheck, PackageCheck, Lock,
  Smartphone, BatteryFull, Camera, Cable, Zap, Shield, Headphones, Wrench,
  Star, Check, Plus, Minus, Trash2, X, ChevronRight, MapPin, Clock,
  Instagram, ArrowRight, Store, Timer, Sparkles, Phone, Settings,
  Pencil, Bell, CreditCard, Banknote, Package, User, Mail, Receipt
} from "lucide-react";
import logoUrl from "container:///mnt/data/src/assets/9ea18cddfe6bc1b3-img-u7533193928861901714-1.jpg";

type Badge = "OFERTA" | "NUEVO" | "MÁS VENDIDO";
type ProductData = {
  id: string; name: string; brand: string; model: string; compat: string;
  price: number; wholesalePrice?: number; oldPrice?: number; stock: number;
  badge?: Badge; category: string; detail: string; iconKey: string;
};
type CartItem = { product: ProductData; qty: number };
type OrderData = {
  orderNumber: string; customer: { name: string; email: string; phone: string };
  items: { name: string; model?: string; productId?: string; qty: number; price: number; stockBefore?: number; stockAfter?: number }[]; total: number;
  paymentMethod: "Efectivo" | "Transferencia"; receipt?: string; date: string; status: string;
};
type SettingsData = { alias: string; cbu: string; holder: string; adminPin: string };

const CATEGORIES = ["Todos", "Pantallas", "Baterías", "Cámaras", "Flex", "Flex Power", "Flex Volumen", "Placa de Carga", "Porta SIM", "Huellas", "Lente de Cámara", "Cargadores", "Tapas / Carcasas", "Auriculares", "Herramientas"];
const ADMIN_CATEGORIES = ["Pantallas", "Baterías", "Cámaras", "Flex", "Flex Power", "Flex Volumen", "Placa de Carga", "Porta SIM", "Huellas", "Lente de Cámara", "Cargadores", "Tapas / Carcasas", "Auriculares", "Herramientas"];
const BRANDS = ["Samsung", "iPhone", "Motorola", "Xiaomi", "TCL", "ZTE", "Otro"];
const ICON_KEYS = ["Smartphone", "Battery", "Camera", "Cable", "Zap", "Shield", "Headphones", "Wrench"];
const WHATSAPP = "https://wa.me/5491134567890?text=Hola%20TECNOKINGS%2C%20quiero%20consultar%20por%20un%20repuesto.";
const DEFAULT_SETTINGS: SettingsData = { alias: "TECNOKINGS.MP", cbu: "0000003100030000000000", holder: "Tecnokings S.A.", adminPin: "1234" };

const SEED: ProductData[] = [
  { id: "seed-1", name: "Pantalla AMOLED Samsung A54", brand: "Samsung", model: "A54", compat: "Samsung Galaxy A54", price: 89999, oldPrice: 109999, stock: 8, badge: "OFERTA", category: "Pantallas", detail: "AMOLED + marco • Tactil suave", iconKey: "Smartphone" },
  { id: "seed-2", name: "Batería iPhone 13", brand: "iPhone", model: "iPhone 13", compat: "Apple iPhone 13", price: 34999, stock: 22, badge: "MÁS VENDIDO", category: "Baterías", detail: "Alta duración • Sin mensajes", iconKey: "Battery" },
  { id: "seed-3", name: "Pantalla iPhone 11", brand: "iPhone", model: "iPhone 11", compat: "Apple iPhone 11", price: 74999, oldPrice: 89999, stock: 6, badge: "OFERTA", category: "Pantallas", detail: "Incell premium • Full display", iconKey: "Smartphone" },
  { id: "seed-4", name: "Módulo Motorola G84", brand: "Motorola", model: "Moto G84", compat: "Motorola Moto G84", price: 59999, stock: 9, badge: "NUEVO", category: "Pantallas", detail: "Módulo completo con marco", iconKey: "Smartphone" },
  { id: "seed-5", name: "Flex de carga Xiaomi", brand: "Xiaomi", model: "Redmi Note 13", compat: "Xiaomi Redmi Note 13", price: 12999, stock: 31, category: "Flex", detail: "Carga rápida • Mic incluido", iconKey: "Cable" },
  { id: "seed-6", name: "Cámara trasera Samsung S23", brand: "Samsung", model: "Galaxy S23", compat: "Samsung Galaxy S23", price: 45999, stock: 4, category: "Cámaras", detail: "Módulo original • 50 MP", iconKey: "Camera" },
  { id: "seed-7", name: "Tapa trasera iPhone 12", brand: "iPhone", model: "iPhone 12", compat: "Apple iPhone 12", price: 19999, stock: 17, category: "Tapas / Carcasas", detail: "Vidrio templado • Color exacto", iconKey: "Shield" },
  { id: "seed-8", name: "Cargador turbo 25W", brand: "Otro", model: "Universal USB-C", compat: "Samsung / Universal USB-C", price: 15999, oldPrice: 19999, stock: 42, badge: "MÁS VENDIDO", category: "Cargadores", detail: "Carga súper rápida • Cable incluido", iconKey: "Zap" },
  { id: "seed-9", name: "Pantalla OLED iPhone 13 Pro", brand: "iPhone", model: "iPhone 13 Pro", compat: "Apple iPhone 13 Pro", price: 129999, stock: 3, badge: "NUEVO", category: "Pantallas", detail: "OLED premium • 120 Hz", iconKey: "Smartphone" },
  { id: "seed-10", name: "Batería Samsung A54", brand: "Samsung", model: "A54", compat: "Samsung Galaxy A54", price: 28999, stock: 19, category: "Baterías", detail: "5000 mAh • Rendimiento real", iconKey: "Battery" },
  { id: "seed-11", name: "Parlante / Auricular iPhone 12", brand: "iPhone", model: "iPhone 12", compat: "Apple iPhone 12", price: 17999, stock: 12, category: "Auriculares", detail: "Sonido limpio • Sin ruido", iconKey: "Headphones" },
  { id: "seed-12", name: "Kit de herramientas 64 en 1", brand: "Otro", model: "64 en 1", compat: "Para técnicos y talleres", price: 24999, oldPrice: 31999, stock: 15, badge: "OFERTA", category: "Herramientas", detail: "Destornilladores de precisión", iconKey: "Wrench" },
  { id: "seed-13", name: "Auriculares Bluetooth TWS", brand: "Otro", model: "Universal", compat: "Universal • Bluetooth 5.3", price: 21999, stock: 28, badge: "MÁS VENDIDO", category: "Auriculares", detail: "Estuche de carga • Mic HD", iconKey: "Headphones" },
  { id: "seed-14", name: "Placa de carga Motorola G84", brand: "Motorola", model: "Moto G84", compat: "Motorola Moto G84", price: 14999, stock: 14, category: "Flex", detail: "Pin de carga reforzado", iconKey: "Cable" },
  { id: "seed-15", name: "Tapa trasera Samsung S23", brand: "Samsung", model: "Galaxy S23", compat: "Samsung Galaxy S23", price: 22999, stock: 11, badge: "NUEVO", category: "Tapas / Carcasas", detail: "Terminación premium", iconKey: "Shield" },
  { id: "seed-16", name: "Cámara frontal Xiaomi Note 13", brand: "Xiaomi", model: "Redmi Note 13", compat: "Xiaomi Redmi Note 13", price: 18999, stock: 7, category: "Cámaras", detail: "Selfie nítida • Sensor original", iconKey: "Camera" },
  { id: "seed-17", name: "Flex de pantalla Samsung A34", brand: "Samsung", model: "Galaxy A34", compat: "Samsung Galaxy A34", price: 16999, stock: 18, category: "Flex", detail: "Conexión estable • Testeado", iconKey: "Cable" },
  { id: "seed-18", name: "Cargador inalámbrico 15W", brand: "Otro", model: "Universal", compat: "iPhone / Samsung / Xiaomi", price: 18999, stock: 16, category: "Cargadores", detail: "Base antideslizante", iconKey: "Zap" },
  { id: "seed-19", name: "Porta SIM Samsung A54", brand: "Samsung", model: "A54", compat: "Samsung Galaxy A54", price: 4999, stock: 30, category: "Porta SIM", detail: "Bandeja SIM original • Encaje perfecto", iconKey: "Smartphone" },
  { id: "seed-20", name: "Huella / Sensor Samsung A34", brand: "Samsung", model: "Galaxy A34", compat: "Samsung Galaxy A34", price: 15999, stock: 10, category: "Huellas", detail: "Sensor de huella • Respuesta rápida", iconKey: "Shield" },
  { id: "seed-21", name: "Lente de Cámara iPhone 13", brand: "iPhone", model: "iPhone 13", compat: "Apple iPhone 13", price: 8999, stock: 22, category: "Lente de Cámara", detail: "Cristal protector • Ajuste exacto", iconKey: "Camera" },
  { id: "seed-22", name: "Placa de Carga Motorola G84", brand: "Motorola", model: "Moto G84", compat: "Motorola Moto G84", price: 17999, stock: 12, badge: "MÁS VENDIDO", category: "Placa de Carga", detail: "Pin de carga reforzado • Carga rápida", iconKey: "Cable" },
  { id: "seed-23", name: "Flex Power Samsung A54", brand: "Samsung", model: "A54", compat: "Samsung Galaxy A54", price: 7999, stock: 25, category: "Flex Power", detail: "Botón de encendido • Conexión estable", iconKey: "Cable" },
  { id: "seed-24", name: "Flex Volumen iPhone 11", brand: "iPhone", model: "iPhone 11", compat: "Apple iPhone 11", price: 7999, stock: 18, category: "Flex Volumen", detail: "Botones de volumen • Respuesta precisa", iconKey: "Cable" },
  { id: "seed-25", name: "Pantalla TCL 40 SE", brand: "TCL", model: "40 SE", compat: "TCL 40 SE", price: 54999, stock: 6, category: "Pantallas", detail: "Pantalla completa con marco • Tactil suave", iconKey: "Smartphone" },
  { id: "seed-26", name: "Batería ZTE Blade A54", brand: "ZTE", model: "Blade A54", compat: "ZTE Blade A54", price: 18999, stock: 10, category: "Baterías", detail: "Alta duración • Rendimiento real", iconKey: "Battery" },
  { id: "seed-27", name: "Porta SIM TCL 40", brand: "TCL", model: "40", compat: "TCL 40", price: 3999, stock: 20, category: "Porta SIM", detail: "Bandeja SIM original • Encaje perfecto", iconKey: "Smartphone" },
  { id: "seed-28", name: "Flex Power ZTE Blade", brand: "ZTE", model: "Blade A54", compat: "ZTE Blade A54", price: 6999, stock: 15, category: "Flex Power", detail: "Botón de encendido • Conexión estable", iconKey: "Cable" },
];

const TESTIMONIALS = [
  { name: "Diego M.", role: "Técnico en San Miguel", text: "Pedí la pantalla del A54 un lunes y el miércoles ya estaba laburando con ella. Calidad posta, no es la típica pantalla fantasma.", stars: 5 },
  { name: "Camila R.", role: "Compró batería para iPhone 13", text: "Me daba miedo comprar por internet, pero me respondieron por WhatsApp al toque y la batería anda como nueva. Volvería a comprar sin dudar.", stars: 5 },
  { name: "Martín y Santi", role: "Taller en CABA", text: "Somos clientes mayoristas hace meses. Precio, stock real y garantía. Cuando algo falla, lo resuelven sin vueltas. Eso vale oro.", stars: 5 },
];

function formatPrice(n: number) {
  return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(n);
}
function iconFor(key: string) {
  const map: Record<string, React.ReactNode> = { Smartphone: <Smartphone />, Battery: <BatteryFull />, Camera: <Camera />, Cable: <Cable />, Zap: <Zap />, Shield: <Shield />, Headphones: <Headphones />, Wrench: <Wrench /> };
  return map[key] || <Smartphone />;
}
async function callAction(action: string, args: Record<string, unknown>) {
  const res = await fetch("actions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action, args }) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) throw new Error(json.error || `No se pudo completar la acción (${res.status})`);
  return json.data;
}
function recordsFrom(data: unknown): { id: string; value: Record<string, unknown> }[] {
  const list = (data as { records?: unknown })?.records;
  if (!Array.isArray(list)) return [];
  return list.map((r) => r as { id: string; value: Record<string, unknown> }).filter((r) => r && typeof r.value === "object");
}
const emptyProductForm = { name: "", category: "Pantallas", brand: "Samsung", model: "", price: "", wholesalePrice: "", stock: "", detail: "", badge: "Sin badge", iconKey: "Smartphone" };

export default function App() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todos");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [added, setAdded] = useState("");
  const [cartNotice, setCartNotice] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(4 * 3600 + 59 * 60 + 59);
  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => (s <= 0 ? 4 * 3600 + 59 * 60 + 59 : s - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);
  const countdown = `${String(Math.floor(secondsLeft / 3600)).padStart(2, "0")}:${String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`;

  // Datos persistentes
  const [productRecords, setProductRecords] = useState<{ id: string; value: Record<string, unknown> }[]>([]);
  const [orderRecords, setOrderRecords] = useState<{ id: string; value: Record<string, unknown> }[]>([]);
  const [settings, setSettings] = useState<SettingsData>(DEFAULT_SETTINGS);
  const [settingsRecordId, setSettingsRecordId] = useState<string | null>(null);
  const [dataError, setDataError] = useState("");

  // Admin
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminAuthed, setAdminAuthed] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [adminTab, setAdminTab] = useState<"productos" | "pedidos" | "pagos">("productos");
  const [productForm, setProductForm] = useState(emptyProductForm);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productMsg, setProductMsg] = useState("");
  const [savingProduct, setSavingProduct] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [settingsDraft, setSettingsDraft] = useState<SettingsData>(DEFAULT_SETTINGS);
  const [newPin, setNewPin] = useState("");
  const [settingsMsg, setSettingsMsg] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);

  // Ventas / Admin
  const [salesDate, setSalesDate] = useState<"Todas" | "Hoy" | "Esta semana" | "Este mes">("Todas");
  const [salesPayment, setSalesPayment] = useState<"Todos" | "Efectivo" | "Transferencia">("Todos");
  const [salesStatus, setSalesStatus] = useState<"Todos" | "Nuevo" | "Contactado" | "En preparación" | "Entregado" | "Cancelado">("Todos");
  const [salesSearch, setSalesSearch] = useState("");
  const [selectedSaleId, setSelectedSaleId] = useState<string | null>(null);
  const [salesMsg, setSalesMsg] = useState("");
  const [stockBusy, setStockBusy] = useState(false);
  const [showCurrentStock, setShowCurrentStock] = useState(false);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  // Checkout
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkout, setCheckout] = useState({ name: "", email: "", phone: "", paymentMethod: "Efectivo" as "Efectivo" | "Transferencia", receipt: "" });
  const [checkoutError, setCheckoutError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderData | null>(null);

  async function reloadProducts() {
    const data = await callAction("records.list", { collection: "products" });
    const recs = recordsFrom(data);
    setProductRecords(recs);
    return recs;
  }
  async function reloadOrders() {
    const data = await callAction("records.list", { collection: "orders" });
    const recs = recordsFrom(data);
    setOrderRecords(recs);
    return recs;
  }
  async function reloadSettings() {
    const data = await callAction("records.list", { collection: "store_settings" });
    const recs = recordsFrom(data);
    const found = recs.find((r) => r.value.type === "payment");
    if (found) {
      const s: SettingsData = {
        alias: String(found.value.alias || DEFAULT_SETTINGS.alias),
        cbu: String(found.value.cbu || DEFAULT_SETTINGS.cbu),
        holder: String(found.value.holder || DEFAULT_SETTINGS.holder),
        adminPin: String(found.value.adminPin || DEFAULT_SETTINGS.adminPin),
      };
      setSettings(s); setSettingsDraft(s); setSettingsRecordId(found.id);
    }
    return recs;
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [p, o, s] = await Promise.allSettled([
          callAction("records.list", { collection: "products" }),
          callAction("records.list", { collection: "orders" }),
          callAction("records.list", { collection: "store_settings" }),
        ]);
        if (cancelled) return;
        if (p.status === "fulfilled") setProductRecords(recordsFrom(p.value));
        if (o.status === "fulfilled") setOrderRecords(recordsFrom(o.value));
        if (s.status === "fulfilled") {
          const found = recordsFrom(s.value).find((r) => r.value.type === "payment");
          if (found) {
            const next: SettingsData = { alias: String(found.value.alias || DEFAULT_SETTINGS.alias), cbu: String(found.value.cbu || DEFAULT_SETTINGS.cbu), holder: String(found.value.holder || DEFAULT_SETTINGS.holder), adminPin: String(found.value.adminPin || DEFAULT_SETTINGS.adminPin) };
            setSettings(next); setSettingsDraft(next); setSettingsRecordId(found.id);
          }
        }
      } catch { if (!cancelled) setDataError("No pudimos cargar algunos datos guardados. El catálogo base sigue disponible."); }
    })();
    return () => { cancelled = true; };
  }, []);

  // Catálogo: semillas + cambios guardados en products (ediciones, borrados y nuevos)
  const catalog = useMemo(() => {
    const overrides = new Map<string, { id: string; value: Record<string, unknown> }>();
    const tombstones = new Set<string>();
    const news: ProductData[] = [];
    for (const r of productRecords) {
      if (r.value.type === "product_tombstone" && typeof r.value.seedId === "string") tombstones.add(r.value.seedId);
      else if (r.value.type === "product" && typeof r.value.seedId === "string" && r.value.seedId) overrides.set(r.value.seedId, r);
      else if (r.value.type === "product" && !r.value.seedId) {
        news.push({
          id: r.id, name: String(r.value.name || ""), brand: String(r.value.brand || ""), model: String(r.value.model || ""),
          compat: String(r.value.compat || ""), price: Number(r.value.price || 0), wholesalePrice: r.value.wholesalePrice ? Number(r.value.wholesalePrice) : undefined,
          oldPrice: r.value.oldPrice ? Number(r.value.oldPrice) : undefined, stock: Number(r.value.stock || 0),
          badge: (r.value.badge as Badge) || undefined, category: String(r.value.category || ""), detail: String(r.value.detail || ""), iconKey: String(r.value.iconKey || "Smartphone"),
        });
      }
    }
    const fromSeed: ProductData[] = SEED.filter((s) => !tombstones.has(s.id)).map((s) => {
      const ov = overrides.get(s.id);
      if (!ov) return s;
      const v = ov.value;
      return {
        id: s.id, name: String(v.name || s.name), brand: String(v.brand || s.brand), model: String(v.model || s.model),
        compat: String(v.compat || s.compat), price: Number(v.price ?? s.price), wholesalePrice: v.wholesalePrice ? Number(v.wholesalePrice) : undefined,
        oldPrice: v.oldPrice ? Number(v.oldPrice) : undefined, stock: Number(v.stock ?? s.stock),
        badge: (v.badge as Badge) || undefined, category: String(v.category || s.category), detail: String(v.detail || s.detail), iconKey: String(v.iconKey || s.iconKey),
      };
    });
    return [...fromSeed, ...news];
  }, [productRecords]);

  const orders = useMemo(() => {
    return orderRecords.map((r) => {
      const v = r.value as unknown as OrderData;
      return { recordId: r.id, ...v };
    }).filter((o) => o.orderNumber).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  }, [orderRecords]);
  const newOrdersCount = orders.filter((o) => o.status === "Nuevo").length;

  // Ventas filtradas + resumen
  const filteredSales = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const q = salesSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (salesPayment !== "Todos" && o.paymentMethod !== salesPayment) return false;
      if (salesStatus !== "Todos" && o.status !== salesStatus) return false;
      if (q) {
        const hay = `${o.orderNumber} ${o.customer?.name || ""} ${o.customer?.phone || ""} ${o.customer?.email || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (salesDate !== "Todas") {
        const d = new Date(o.date || "");
        if (Number.isNaN(d.getTime())) return false;
        if (salesDate === "Hoy" && d < startOfToday) return false;
        if (salesDate === "Esta semana" && d < weekAgo) return false;
        if (salesDate === "Este mes" && (d.getFullYear() !== now.getFullYear() || d.getMonth() !== now.getMonth())) return false;
      }
      return true;
    });
  }, [orders, salesDate, salesPayment, salesStatus, salesSearch]);

  const salesSummary = useMemo(() => {
    const base = salesStatus === "Cancelado" ? filteredSales : filteredSales.filter((o) => o.status !== "Cancelado");
    const total = base.reduce((a, o) => a + (o.total || 0), 0);
    const units = base.reduce((a, o) => a + (o.items || []).reduce((s, i) => s + (i.qty || 0), 0), 0);
    return { total, count: base.length, units, avg: base.length ? total / base.length : 0 };
  }, [filteredSales, salesStatus]);

  const selectedSale = useMemo(() => orders.find((o) => o.recordId === selectedSaleId) || null, [orders, selectedSaleId]);
  function currentStockFor(item: { productId?: string; name: string }) {
    const found = catalog.find((p) => (item.productId && p.id === item.productId) || p.name === item.name);
    return found ? found.stock : null;
  }
  function whatsappLinkFor(phone: string) {
    const digits = (phone || "").replace(/\D/g, "");
    const normalized = digits.startsWith("54") ? digits : digits.length >= 10 ? `549${digits}` : `54${digits}`;
    return `https://wa.me/${normalized}?text=${encodeURIComponent("Hola, te escribo por tu pedido en TECNOKINGS.")}`;
  }

  const filtered = useMemo(() => catalog.filter(p => {
    const q = query.trim().toLowerCase();
    const matchQ = !q || `${p.name} ${p.compat} ${p.brand} ${p.model} ${p.category} ${p.detail}`.toLowerCase().includes(q);
    return matchQ && (category === "Todos" || p.category === category);
  }), [query, category, catalog]);

  const count = cart.reduce((a, i) => a + i.qty, 0);
  const total = cart.reduce((a, i) => a + i.qty * i.product.price, 0);
  const totalStock = catalog.reduce((a, p) => a + p.stock, 0);

  function flashCartNotice(msg: string) {
    setCartNotice(msg);
    window.setTimeout(() => setCartNotice(""), 2600);
  }
  function addToCart(p: ProductData) {
    if (p.stock <= 0) { flashCartNotice(`“${p.name}” está sin stock.`); return; }
    const inCart = cart.find(i => i.product.id === p.id)?.qty || 0;
    if (inCart + 1 > p.stock) { flashCartNotice(`Solo quedan ${p.stock} unidades de “${p.name}”.`); return; }
    setCart(prev => {
      const found = prev.find(i => i.product.id === p.id);
      if (found) return prev.map(i => i.product.id === p.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { product: p, qty: 1 }];
    });
    setAdded(p.name);
    window.setTimeout(() => setAdded(""), 1800);
  }
  function changeQty(id: string, delta: number) {
    const item = cart.find(i => i.product.id === id);
    if (item && delta > 0 && item.qty + delta > item.product.stock) {
      flashCartNotice(`Solo quedan ${item.product.stock} unidades de “${item.product.name}”.`);
      return;
    }
    setCart(prev => prev.map(i => i.product.id === id ? { ...i, qty: Math.max(0, Math.min(i.product.stock, i.qty + delta)) } : i).filter(i => i.qty > 0));
  }
  function removeItem(id: string) { setCart(prev => prev.filter(i => i.product.id !== id)); }
  function scrollToCatalog() { document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" }); }
  function openAdmin() { setAdminOpen(true); setPinInput(""); setPinError(""); }
  function closeAdmin() { setAdminOpen(false); setAdminAuthed(false); setPinInput(""); setPendingDelete(null); }

  function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    if (pinInput === settings.adminPin) { setAdminAuthed(true); setPinError(""); }
    else setPinError("Contraseña incorrecta. Probá con la clave del dueño.");
  }

  function startEdit(p: ProductData) {
    setEditingProductId(p.id);
    setProductForm({
      name: p.name, category: p.category, brand: p.brand, model: p.model,
      price: String(p.price), wholesalePrice: p.wholesalePrice ? String(p.wholesalePrice) : "",
      stock: String(p.stock), detail: p.detail, badge: p.badge || "Sin badge", iconKey: p.iconKey,
    });
    setProductMsg("");
    document.getElementById("admin-product-form")?.scrollIntoView({ behavior: "smooth" });
  }
  function cancelEdit() { setEditingProductId(null); setProductForm(emptyProductForm); setProductMsg(""); }

  // Guarda el stock de un producto en la colección products, preservando sus demás datos.
  async function saveProductStock(product: ProductData, newStock: number) {
    const safeStock = Math.max(0, newStock);
    if (product.id.startsWith("seed-")) {
      const payload = {
        type: "product", name: product.name, category: product.category, brand: product.brand, model: product.model,
        compat: product.compat, price: product.price, wholesalePrice: product.wholesalePrice, stock: safeStock,
        detail: product.detail, badge: product.badge, iconKey: product.iconKey, seedId: product.id,
      };
      const existing = productRecords.find((r) => r.value.type === "product" && r.value.seedId === product.id);
      if (existing) await callAction("records.replace", { collection: "products", id: existing.id, value: payload });
      else await callAction("records.create", { collection: "products", value: payload, idempotency_key: `prod-${product.id}-${Date.now()}` });
    } else {
      const payload = {
        type: "product", name: product.name, category: product.category, brand: product.brand, model: product.model,
        compat: product.compat, price: product.price, wholesalePrice: product.wholesalePrice, stock: safeStock,
        detail: product.detail, badge: product.badge, iconKey: product.iconKey,
      };
      await callAction("records.replace", { collection: "products", id: product.id, value: payload });
    }
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    const price = Number(productForm.price);
    const stock = Number(productForm.stock);
    if (!productForm.name.trim() || !productForm.model.trim() || !productForm.price || Number.isNaN(price) || price <= 0) {
      setProductMsg("Completá nombre, modelo y un precio válido.");
      return;
    }
    if (productForm.stock === "" || Number.isNaN(stock) || stock < 0) { setProductMsg("Completá el stock con un número válido (0 o más)."); return; }
    setSavingProduct(true); setProductMsg("");
    const compat = productForm.brand === "Otro" ? productForm.model.trim() : `${productForm.brand} ${productForm.model}`.trim();
    const payload = {
      type: "product",
      name: productForm.name.trim(), category: productForm.category, brand: productForm.brand, model: productForm.model.trim(),
      compat, price, wholesalePrice: productForm.wholesalePrice ? Number(productForm.wholesalePrice) : undefined,
      stock, detail: productForm.detail.trim(), badge: productForm.badge === "Sin badge" ? undefined : productForm.badge, iconKey: productForm.iconKey,
    };
    try {
      if (editingProductId) {
        if (editingProductId.startsWith("seed-")) {
          const existing = productRecords.find((r) => r.value.type === "product" && r.value.seedId === editingProductId);
          if (existing) await callAction("records.replace", { collection: "products", id: existing.id, value: { ...payload, seedId: editingProductId } });
          else await callAction("records.create", { collection: "products", value: { ...payload, seedId: editingProductId }, idempotency_key: `prod-${editingProductId}-${Date.now()}` });
        } else {
          await callAction("records.replace", { collection: "products", id: editingProductId, value: payload });
        }
        setProductMsg("Producto actualizado en el catálogo.");
      } else {
        await callAction("records.create", { collection: "products", value: payload, idempotency_key: `prod-new-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` });
        setProductMsg("Producto guardado y publicado en el catálogo.");
      }
      await reloadProducts();
      cancelEdit();
    } catch (err) { setProductMsg(err instanceof Error ? err.message : "No pudimos guardar el producto. Probá de nuevo."); }
    finally { setSavingProduct(false); }
  }

  async function deleteProduct(p: ProductData) {
    setProductMsg("");
    try {
      if (p.id.startsWith("seed-")) {
        const tomb = productRecords.find((r) => r.value.type === "product_tombstone" && r.value.seedId === p.id);
        if (!tomb) await callAction("records.create", { collection: "products", value: { type: "product_tombstone", seedId: p.id }, idempotency_key: `tomb-${p.id}` });
      } else {
        await callAction("records.delete", { collection: "products", id: p.id });
      }
      setPendingDelete(null);
      setProductMsg(`“${p.name}” eliminado del catálogo.`);
      await reloadProducts();
    } catch (err) { setProductMsg(err instanceof Error ? err.message : "No pudimos eliminar el producto."); }
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settingsDraft.alias.trim() || !settingsDraft.cbu.trim() || !settingsDraft.holder.trim()) { setSettingsMsg("Completá alias, CBU y titular."); return; }
    const nextPin = newPin.trim() ? newPin.trim() : settingsDraft.adminPin;
    const payload = { type: "payment", alias: settingsDraft.alias.trim(), cbu: settingsDraft.cbu.trim(), holder: settingsDraft.holder.trim(), adminPin: nextPin };
    setSavingSettings(true); setSettingsMsg("");
    try {
      if (settingsRecordId) await callAction("records.replace", { collection: "store_settings", id: settingsRecordId, value: payload });
      else {
        const created = await callAction("records.create", { collection: "store_settings", value: payload, idempotency_key: `settings-${Date.now()}` }) as { id?: string };
        if (created?.id) setSettingsRecordId(created.id);
      }
      setSettings(payload); setSettingsDraft(payload); setNewPin("");
      setSettingsMsg(newPin.trim() ? "Datos de pago y nueva contraseña guardados." : "Datos de pago guardados. Se van a mostrar en el checkout de transferencia.");
    } catch (err) { setSettingsMsg(err instanceof Error ? err.message : "No pudimos guardar los datos de pago."); }
    finally { setSavingSettings(false); }
  }

  async function updateOrderStatus(order: { recordId: string } & OrderData, status: string) {
    try {
      const { recordId, ...rest } = order;
      await callAction("records.replace", { collection: "orders", id: recordId, value: { ...rest, status } });
      await reloadOrders();
      setSalesMsg(`Pedido #${order.orderNumber} marcado como ${status}.`);
    } catch { setDataError("No pudimos actualizar el estado del pedido."); }
  }

  async function cancelOrder(order: { recordId: string } & OrderData) {
    if (order.status === "Cancelado") return;
    setStockBusy(true); setSalesMsg("");
    try {
      // Devolver el stock de cada producto antes de marcar el pedido como cancelado.
      for (const item of order.items || []) {
        const product = catalog.find((p) => (item.productId && p.id === item.productId) || p.name === item.name);
        if (product) await saveProductStock(product, product.stock + (item.qty || 0));
      }
      const { recordId, ...rest } = order;
      await callAction("records.replace", { collection: "orders", id: recordId, value: { ...rest, status: "Cancelado" } });
      await reloadProducts();
      await reloadOrders();
      setConfirmCancelId(null);
      setSalesMsg(`Pedido #${order.orderNumber} cancelado y stock devuelto automáticamente.`);
    } catch (err) {
      setSalesMsg(err instanceof Error ? err.message : "No pudimos cancelar el pedido ni devolver el stock.");
    } finally { setStockBusy(false); }
  }

  function openCheckout() {
    if (cart.length === 0) return;
    setCartOpen(false);
    setCheckoutError(""); setConfirmedOrder(null);
    setCheckoutOpen(true);
  }

  async function confirmOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!checkout.name.trim() || !checkout.email.trim() || !checkout.phone.trim()) { setCheckoutError("Completá nombre completo, correo y teléfono / WhatsApp. Son obligatorios."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(checkout.email.trim())) { setCheckoutError("Revisá el correo electrónico: parece incompleto."); return; }
    const short = cart.find((i) => i.qty > i.product.stock);
    if (short) { setCheckoutError(`Solo quedan ${short.product.stock} unidades de “${short.product.name}”. Ajustá la cantidad antes de confirmar.`); return; }
    setConfirming(true); setCheckoutError("");
    const orderNumber = `TK-${Date.now().toString().slice(-6)}`;
    // Auditoría: stock anterior y nuevo por producto.
    const orderItems = cart.map((i) => ({
      name: i.product.name, model: i.product.model, productId: i.product.id, qty: i.qty, price: i.product.price,
      stockBefore: i.product.stock, stockAfter: Math.max(0, i.product.stock - i.qty),
    }));
    const order: OrderData = {
      orderNumber,
      customer: { name: checkout.name.trim(), email: checkout.email.trim(), phone: checkout.phone.trim() },
      items: orderItems,
      total, paymentMethod: checkout.paymentMethod,
      receipt: checkout.receipt.trim() || undefined,
      date: new Date().toISOString(), status: "Nuevo",
    };
    try {
      // Descuento automático de stock antes de guardar el pedido.
      for (const item of cart) {
        await saveProductStock(item.product, Math.max(0, item.product.stock - item.qty));
      }
      await callAction("records.create", { collection: "orders", value: { ...order }, idempotency_key: `order-${orderNumber}` });
      await reloadProducts();
      await reloadOrders();
      setConfirmedOrder(order);
      setCart([]);
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : "No pudimos guardar el pedido. Probá de nuevo.");
      try { await reloadProducts(); } catch { /* el catálogo se refresca en el próximo intento */ }
    }
    finally { setConfirming(false); }
  }

  const waConfirm = confirmedOrder ? `https://wa.me/5491134567890?text=${encodeURIComponent(`Hola TECNOKINGS, soy ${confirmedOrder.customer.name}, quiero confirmar mi pedido #${confirmedOrder.orderNumber}. Total: ${formatPrice(confirmedOrder.total)} — Pago: ${confirmedOrder.paymentMethod}. ${confirmedOrder.items.map((i) => `${i.qty} x ${i.name}`).join(", ")}.`)}` : "";

  const badgeStyle: Record<string, string> = { OFERTA: "bg-[var(--danger)] text-white", NUEVO: "bg-white text-black", "MÁS VENDIDO": "bg-[var(--gold)] text-black" };
  const inputCls = "h-11 w-full rounded-xl border border-[var(--line)] bg-[#0f0f0f] px-3 text-sm font-normal";
  const labelCls = "grid gap-1.5 text-sm font-bold";

  return (
    <div data-safe-area-inset-root style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)", minHeight: "100vh", background: "var(--bg)", color: "var(--text)" }}>
      {/* Logo gigante fijo detrás de todo el contenido */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden">
        <div className="relative h-[min(750px,92vw)] w-[min(750px,92vw)] shrink-0">
          <div className="absolute inset-0 rounded-full bg-[var(--gold)] opacity-20 blur-[90px]" />
          <img src={logoUrl} alt="" className="relative h-full w-full rounded-full object-cover opacity-[0.14]" />
        </div>
      </div>
      <header data-safe-area-sticky-top className="sticky z-40 border-b border-[var(--line)] bg-[#0a0a0a]/85 backdrop-blur" style={{ top: "var(--safe-area-inset-top)" }}>
        <div className="bg-[#D90429] px-3 py-2.5 text-center shadow-[0_4px_24px_rgba(217,4,41,.55)]" role="status" aria-live="off">
          <p className="text-[13px] font-black leading-tight tracking-wide text-[#FFE600] sm:text-[15px]">🔥 OFERTA DE HOY: 10% OFF en Pantallas + Retiro en el día 🔥 <span className="whitespace-nowrap rounded-md bg-black px-2 py-0.5 text-white">Termina en {countdown}</span></p>
        </div>
        <div className="mx-auto max-w-7xl px-3 sm:px-6">
          <div className="flex min-h-[68px] items-center gap-2 sm:gap-4">
            <a href="#inicio" className="flex min-w-0 shrink-0 items-center gap-2">
              <img src={logoUrl} alt="Logo TECNOKINGS" className="h-10 w-10 rounded-full border border-[var(--gold)]/60 object-cover sm:h-11 sm:w-11" />
              <span className="leading-none"><span className="font-condensed block text-[24px] font-bold tracking-[0.08em] sm:text-[28px]">TECNOKINGS</span><span className="block text-[9px] font-bold uppercase tracking-[0.28em] text-[var(--gold)]">Repuestos de celulares</span></span>
            </a>
            <div className="relative mx-auto hidden w-full max-w-md md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
              <input value={query} onChange={e => { setQuery(e.target.value); }} placeholder="Buscá: iPhone 13, A54, batería, pantalla…" className="h-11 w-full rounded-full border border-[var(--line)] bg-[var(--surface)] pl-10 pr-4 text-sm placeholder:text-[var(--muted)]" aria-label="Buscar repuestos" />
            </div>
            <div className="ml-auto flex items-center gap-2 sm:gap-3">
              <a href={WHATSAPP} target="_blank" rel="noopener" className="hidden h-10 items-center gap-2 rounded-full bg-[#22c55e] px-3 text-sm font-bold text-black lg:flex"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
              <button onClick={() => setCartOpen(true)} className="relative flex h-10 items-center gap-2 rounded-full border border-[var(--gold)]/50 bg-[#1a1813] px-3 text-sm font-bold" aria-label="Abrir carrito">
                <ShoppingCart className="h-5 w-5 text-[var(--gold)]" /><span className="hidden sm:inline">Carrito</span>
                {count > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--gold)] px-1 text-xs font-black text-black">{count}</span>}
              </button>
            </div>
          </div>
          <div className="pb-3 md:hidden">
            <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscá repuesto o modelo…" className="h-10 w-full rounded-full border border-[var(--line)] bg-[var(--surface)] pl-10 pr-4 text-sm" aria-label="Buscar repuestos" /></div>
          </div>
        </div>
      </header>

      <main className="relative z-10 bg-[rgba(10,10,10,0.45)]">
        <section id="inicio" className="relative overflow-x-clip border-b border-[var(--line)]">
          <div className="hero-glow absolute inset-0" />
          <div className="relative mx-auto grid max-w-7xl gap-8 px-4 pb-12 pt-8 sm:px-6 lg:grid-cols-[1.15fr_.85fr] lg:items-center lg:pt-14">
            <div className="fade-up">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D90429] bg-[#D90429]/15 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.2em] text-[#FF6B6B]"><Sparkles className="h-3.5 w-3.5" /> 🔥 Oferta de hoy • Retiro en el día</div>
              <h1 className="mt-5 font-condensed text-[clamp(3.2rem,11vw,7rem)] font-bold uppercase leading-[0.86] tracking-tight">¿Se te rompió?<br /><span className="gold-text">Lo arreglamos</span><br />Hoy</h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">Repuestos originales y de calidad premium. <strong className="text-white">Retiro en tienda en el día</strong>, precios de barrio y atención de gente que labura con celulares todos los días. Pedís hoy, retirás hoy.</p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <button onClick={scrollToCatalog} className="flex h-14 items-center justify-center gap-2 rounded-full bg-[var(--gold)] px-8 text-lg font-black text-black shadow-[0_14px_40px_rgba(255,184,0,.4)] transition hover:bg-[var(--gold-2)] active:scale-[0.98]">🔥 QUIERO MI REPUESTO <ArrowRight className="h-5 w-5" /></button>
                <a href={WHATSAPP} target="_blank" rel="noopener" className="flex h-14 items-center justify-center gap-2 rounded-full border-2 border-[#22c55e] bg-[#22c55e]/15 px-8 text-lg font-black text-white transition hover:bg-[#22c55e]/25 active:scale-[0.98]">💬 Hablar por WhatsApp</a>
              </div>
              <div className="mt-8 grid max-w-xl grid-cols-3 gap-3 text-center">
                {[["+500", "clientes"], ["+1000", "repuestos"], ["4.9★", "clientes felices"]].map(([n, l]) => <div key={l} className="rounded-2xl border border-[var(--gold)]/40 bg-[#121212]/80 p-3"><div className="font-condensed text-2xl font-bold text-[var(--gold)] sm:text-3xl">{n}</div><div className="text-[11px] leading-tight text-[var(--muted)]">{l}</div></div>)}
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-[430px]">
              <div className="absolute inset-4 rounded-full bg-[var(--gold)] opacity-25 blur-[70px]" />
              <img src={logoUrl} alt="TECNOKINGS - Repuestos de celulares" className="animate-floaty relative aspect-square w-full rounded-[2.5rem] border border-[var(--gold)]/35 object-cover shadow-[0_0_70px_rgba(255,184,0,.25)]" />
              <div className="animate-pop absolute -left-1 top-6 rounded-2xl border border-[var(--gold)]/50 bg-black/90 px-3 py-2 shadow-xl sm:left-[-18px]"><div className="text-[10px] uppercase tracking-widest text-[var(--muted)]">Oferta de hoy • 10% OFF</div><div className="text-sm font-black text-[var(--gold)]">Pantalla A54 • <span className="text-white/60 line-through">$99.999</span> $89.999</div></div>
              <div className="animate-pop absolute -right-1 bottom-8 rounded-2xl bg-[var(--gold)] px-3 py-2 font-black text-black shadow-xl sm:right-[-14px]">✓ Garantía 6 meses</div>
            </div>
          </div>
          <div className="overflow-x-clip border-y border-[var(--line)] bg-[var(--gold)] py-2.5 text-black"><div className="animate-marquee flex w-max whitespace-nowrap font-condensed text-lg font-bold uppercase tracking-[0.18em]"><span className="pr-8">Pantallas • Baterías • TCL • ZTE • iPhone • Samsung • Motorola • Xiaomi • Porta SIM • Huellas • Placa de Carga • Flex Power • ¡Retirá hoy! •</span><span className="pr-8">Pantallas • Baterías • TCL • ZTE • iPhone • Samsung • Motorola • Xiaomi • Porta SIM • Huellas • Placa de Carga • Flex Power • ¡Retirá hoy! •</span></div></div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-7 sm:px-6"><div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[{ i: <Store />, t: "Retiro en el día", d: "Retirá hoy en tienda, sin esperas" }, { i: <ShieldCheck />, t: "Garantía 6 meses", d: "Sin vueltas, sin letra chica" }, { i: <PackageCheck />, t: "Stock real", d: "Lo que ves, lo tenemos" }, { i: <Lock />, t: "Pago seguro", d: "Efectivo o transferencia" }].map(b => <div key={b.t} className="flex gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4"><span className="text-[var(--gold)] [&>svg]:h-7 [&>svg]:w-7">{b.i}</span><div><div className="font-bold">{b.t}</div><p className="mt-1 text-xs leading-snug text-[var(--muted)]">{b.d}</p></div></div>)}
        </div>
        {dataError && <p role="status" className="mt-3 rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-300">{dataError}</p>}
        </section>

        <section id="catalogo" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><p className="text-xs font-bold uppercase tracking-[0.25em] text-[var(--gold)]">Catálogo en vivo</p><h2 className="mt-2 font-condensed text-4xl font-bold uppercase leading-none sm:text-5xl">Elegí tu repuesto</h2></div>
            <p className="max-w-md text-sm leading-relaxed text-[var(--muted)]">¿No sabés cuál va en tu modelo? Escribinos por WhatsApp con foto del equipo y te confirmamos compatibilidad antes de comprar.</p>
          </div>
          <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map(c => <button key={c} onClick={() => setCategory(c)} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-bold ${category === c ? "border-[var(--gold)] bg-[var(--gold)] text-black" : "border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--gold)]/60 hover:text-white"}`}>{c}</button>)}
          </div>
          <p className="mt-4 text-sm text-[var(--muted)]" role="status">Mostrando <strong className="text-white">{filtered.length}</strong> {filtered.length === 1 ? "producto" : "productos"}{query && <> para “<span className="text-[var(--gold)]">{query}</span>”</>}</p>

          {filtered.length === 0 ? (
            <div className="mt-6 rounded-3xl border border-dashed border-[var(--gold)]/50 bg-[#17150d] p-10 text-center"><Smartphone className="mx-auto h-10 w-10 text-[var(--gold)]" /><h3 className="mt-3 text-xl font-black">No encontramos ese repuesto</h3><p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted)]">Puede que lo tengamos y no esté publicado todavía. Mandanos el modelo por WhatsApp y lo conseguimos.</p><div className="mt-5 flex justify-center gap-3"><button onClick={() => { setQuery(""); setCategory("Todos"); }} className="rounded-full border border-white/20 px-5 py-2.5 font-bold">Ver todo el catálogo</button><a href={WHATSAPP} target="_blank" rel="noopener" className="rounded-full bg-[var(--gold)] px-5 py-2.5 font-black text-black">Preguntar por WhatsApp</a></div></div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map(p => (
                <article key={p.id} className="card-sheen group flex flex-col rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-4 transition duration-300 hover:-translate-y-1.5 hover:border-[var(--gold)] hover:shadow-[0_22px_55px_rgba(255,184,0,.32),0_0_0_1px_rgba(255,184,0,.55)]">
                  <div className="relative flex h-40 items-center justify-center overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_50%_20%,#2a2416,#121212_68%)] text-[var(--gold)]"><span className="[&>svg]:h-16 [&>svg]:w-16">{iconFor(p.iconKey)}</span><span className="absolute right-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-[var(--gold)]">{p.category}</span>{p.badge && <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-black tracking-wider ${badgeStyle[p.badge]}`}>{p.badge}</span>}<span className="absolute bottom-3 left-3 rounded-full border border-white/10 bg-black/60 px-2 py-1 text-[10px] font-bold text-white/80">Compatibilidad verificada</span></div>
                  <div className="mt-4 flex flex-1 flex-col">
                    <div className="flex flex-wrap gap-2">
                      {p.stock === 0 && <span className="rounded-full bg-red-500 px-2.5 py-1 text-[11px] font-black text-white">SIN STOCK</span>}
                      {p.stock >= 1 && p.stock <= 3 && <span className="animate-blink rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-black text-white ring-1 ring-red-400">⚠️ QUEDAN {p.stock} - SE AGOTAN</span>}
                    </div>
                    <h3 className="mt-2 text-base font-extrabold leading-snug">{p.name}</h3><p className="mt-1 text-sm text-[var(--gold)]">{p.compat}</p><p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">{p.detail}</p><div className="mt-auto pt-4"><div className="flex items-end justify-between gap-2"><div>{(p.oldPrice || p.badge === "OFERTA") && <div className="text-sm font-bold text-[var(--muted)] line-through">{formatPrice(p.oldPrice || Math.round(p.price / 0.9))}</div>}<div className="font-condensed text-[28px] font-bold leading-none text-[var(--gold)]">{formatPrice(p.price)}</div>{p.badge === "OFERTA" && <div className="mt-1 inline-block rounded-full bg-[#D90429] px-2 py-0.5 text-[10px] font-black text-white">10% OFF HOY</div>}</div><span className={`rounded-full px-2 py-1 text-[11px] font-bold ${p.stock === 0 ? "bg-red-500/10 text-red-300" : p.stock <= 3 ? "animate-blink bg-red-600 text-white" : "bg-emerald-500/10 text-emerald-300"}`}>{p.stock === 0 ? "Sin stock" : p.stock <= 3 ? `⚠️ QUEDAN ${p.stock} - SE AGOTAN` : `${p.stock} en stock`}</span></div><button onClick={() => addToCart(p)} disabled={p.stock === 0} className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--gold)] font-black text-black transition hover:bg-[var(--gold-2)] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-[var(--muted)]"><Plus className="h-4 w-4" /> {p.stock === 0 ? "Sin stock" : "Agregar"}</button></div></div>
                </article>
              ))}
            </div>
          )}
          {added && <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[var(--gold)] bg-black px-4 py-2.5 text-sm font-bold shadow-2xl animate-pop" role="status">✓ {added} agregado al carrito</div>}
          {cartNotice && <div className="fixed bottom-5 left-1/2 z-50 max-w-[92vw] -translate-x-1/2 rounded-full border border-red-400/60 bg-black px-4 py-2.5 text-center text-sm font-bold text-red-200 shadow-2xl animate-pop" role="status">{cartNotice}</div>}
        </section>

        <section id="antes-despues" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <p className="text-center text-xs font-bold uppercase tracking-[0.25em] text-[var(--gold)]">Antes / Después</p>
          <h2 className="mt-2 text-center font-condensed text-4xl font-bold uppercase sm:text-5xl">Así lo dejamos</h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-sm leading-relaxed text-[var(--muted)]">Traé tu celular como esté. Te llevás el repuesto correcto y tu equipo funcionando de nuevo, con retiro en el día.</p>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-3xl border border-red-500/40 bg-[#1c0f10] p-6 sm:p-8">
              <p className="inline-block rounded-full bg-red-600 px-3 py-1 text-xs font-black tracking-widest text-white">ANTES</p>
              <h3 className="mt-4 font-condensed text-3xl font-bold uppercase">Celular roto</h3>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-white/80">
                <li>📱 Pantalla rota, no responde al tacto</li>
                <li>🔋 Sin batería: se apaga a cada rato</li>
                <li>📶 Sin señal: no lee el chip</li>
                <li>😤 Sin poder usarlo, perdiendo tiempo y plata</li>
              </ul>
            </div>
            <div className="rounded-3xl border border-[var(--gold)] bg-[#17150d] p-6 shadow-[0_18px_50px_rgba(255,184,0,.18)] sm:p-8">
              <p className="inline-block rounded-full bg-[var(--gold)] px-3 py-1 text-xs font-black tracking-widest text-black">DESPUÉS</p>
              <h3 className="mt-4 font-condensed text-3xl font-bold uppercase text-[var(--gold)]">Como nuevo</h3>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-white/85">
                <li>✨ Pantalla, batería y flex funcionando perfecto</li>
                <li>🛡️ Garantía de 6 meses, sin vueltas</li>
                <li>🏪 Retiro en el día en tienda</li>
                <li>🔥 Precio de hoy con 10% OFF en Pantallas</li>
              </ul>
              <button onClick={scrollToCatalog} className="mt-6 flex h-12 items-center gap-2 rounded-full bg-[var(--gold)] px-6 font-black text-black">🔥 QUIERO MI REPUESTO <ArrowRight className="h-4 w-4" /></button>
            </div>
          </div>
        </section>

        <section className="relative overflow-x-clip border-y border-[var(--line)] bg-[#0b0a07]/70" aria-label="TECNOKINGS - Calidad que se nota">
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
            <div className="absolute h-[26rem] w-[26rem] rounded-full bg-[var(--gold)] opacity-20 blur-[110px] sm:h-[32rem] sm:w-[32rem]" />
            <img src={logoUrl} alt="" className="h-[24rem] w-[24rem] rounded-full object-cover opacity-[0.18] sm:h-[34rem] sm:w-[34rem]" />
          </div>
          <div className="relative mx-auto max-w-5xl px-4 py-20 text-center sm:px-6 sm:py-28">
            <h2 className="mx-auto font-condensed text-[clamp(2.4rem,8vw,5rem)] font-bold uppercase leading-[0.9] tracking-tight">TECNOKINGS - <span className="gold-text">Calidad que se nota</span></h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">Repuestos premium con garantía. Stock real, siempre.</p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6"><p className="text-xs font-bold uppercase tracking-[0.25em] text-[var(--gold)]">Sin vueltas</p><h2 className="mt-2 font-condensed text-4xl font-bold uppercase sm:text-5xl">Cómo comprar en 3 pasos</h2><div className="mt-8 grid gap-4 md:grid-cols-3">
          {[{ n: "01", t: "Elegí tu repuesto", d: "Buscá por modelo o categoría y agregalo al carrito. Si dudás, consultanos antes de comprar." }, { n: "02", t: "Completá tus datos y elegí cómo pagar", d: "Dejá nombre, correo y teléfono. Pagás en efectivo al retirar en tienda, o por transferencia con los datos que te mostramos." }, { n: "03", t: "Confirmá y retirá en el día", d: "Te mostramos el número de pedido y el botón para mandarnos la compra por WhatsApp. Te contactamos para coordinar el retiro en tienda." }].map(s => <div key={s.n} className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6"><div className="font-condensed text-5xl font-bold text-[var(--gold)]">{s.n}</div><h3 className="mt-3 text-xl font-black">{s.t}</h3><p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{s.d}</p></div>)}
        </div></section>

        <section className="border-t border-[var(--line)] bg-[#0e0e0e]/80"><div className="mx-auto max-w-7xl px-4 py-14 sm:px-6"><div className="flex flex-wrap items-end justify-between gap-3"><h2 className="font-condensed text-4xl font-bold uppercase sm:text-5xl">Los que ya compraron<br /><span className="gold-text">lo dicen mejor</span></h2><div className="flex items-center gap-2"><span className="flex text-[var(--gold)]">{[1, 2, 3, 4, 5].map(i => <Star key={i} className="h-4 w-4 fill-current" />)}</span><span className="text-sm font-bold">4.9 / 5</span></div></div><div className="mt-8 grid gap-4 md:grid-cols-3">{TESTIMONIALS.map(t => <blockquote key={t.name} className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6"><div className="flex text-[var(--gold)]">{Array.from({ length: t.stars }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}</div><p className="mt-3 leading-relaxed text-[var(--muted)]">“{t.text}”</p><footer className="mt-5 flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--gold)] font-black text-black">{t.name[0]}</span><span><strong className="block">{t.name}</strong><span className="text-xs text-[var(--muted)]">{t.role}</span></span></footer></blockquote>)}</div></div></section>
      </main>

      <footer className="relative z-10 border-t border-[var(--line)] bg-black/75"><div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div><div className="flex items-center gap-2"><img src={logoUrl} alt="Logo TECNOKINGS" className="h-11 w-11 rounded-full border border-[var(--gold)]/50 object-cover" /><span className="font-condensed text-2xl font-bold tracking-wider">TECNOKINGS</span></div><p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">Repuestos de celulares con calidad premium, stock real y garantía. De barrio, pero con nivel de primera.</p><a href="https://instagram.com/tecnokings.sm" target="_blank" rel="noopener" className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-bold"><Instagram className="h-4 w-4 text-[var(--gold)]" /> @tecnokings.sm</a>
        <button onClick={openAdmin} className="mt-3 flex items-center gap-1.5 text-xs font-bold text-[var(--muted)] hover:text-[var(--gold)]"><Settings className="h-3.5 w-3.5" /> Admin / Cargar Productos {newOrdersCount > 0 && <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-black text-white">{newOrdersCount}</span>}</button></div>
        <div><h3 className="font-bold">Contacto</h3><ul className="mt-4 space-y-3 text-sm text-[var(--muted)]"><li className="flex gap-2"><MessageCircle className="h-4 w-4 shrink-0 text-[var(--gold)]" /><a href={WHATSAPP} target="_blank" rel="noopener" className="hover:text-white">WhatsApp: 11 3456-7890</a></li><li className="flex gap-2"><Instagram className="h-4 w-4 shrink-0 text-[var(--gold)]" /><a href="https://instagram.com/tecnokings.sm" target="_blank" rel="noopener" className="hover:text-white">Instagram @tecnokings.sm</a></li><li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0 text-[var(--gold)]" />San Miguel, Buenos Aires, Argentina</li></ul></div>
        <div><h3 className="font-bold">Horarios</h3><ul className="mt-4 space-y-3 text-sm text-[var(--muted)]"><li className="flex gap-2"><Clock className="h-4 w-4 shrink-0 text-[var(--gold)]" />Lunes a viernes: 10 a 19 hs</li><li className="flex gap-2"><Clock className="h-4 w-4 shrink-0 text-[var(--gold)]" />Sábados: 10 a 14 hs</li><li className="flex gap-2"><Timer className="h-4 w-4 shrink-0 text-[var(--gold)]" />WhatsApp: respuesta rápida en horario de atención</li></ul></div>
        <div><h3 className="font-bold">Métodos de pago</h3><div className="mt-4 flex flex-wrap gap-2">{["Efectivo", "Transferencia"].map(m => <span key={m} className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold">{m}</span>)}</div><p className="mt-4 text-xs leading-relaxed text-[var(--muted)]">Solo retiro en tienda. Retirá en el día coordinando por WhatsApp.</p></div>
      </div><div className="border-t border-[var(--line)] py-5 text-center text-xs text-[var(--muted)]">© {new Date().getFullYear()} TECNOKINGS • Repuestos de celulares • Todos los derechos reservados</div></footer>

      {/* CARRITO */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 pt-[max(1rem,var(--safe-area-inset-top))] backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Carrito de compras">
          <div className="flex min-h-full items-end justify-center sm:items-center sm:p-4">
            <div className="w-full max-w-lg overflow-hidden rounded-t-3xl border border-[var(--gold)]/30 bg-[#121212] shadow-2xl sm:rounded-3xl">
              <div className="flex items-center justify-between border-b border-[var(--line)] p-4"><div><h2 className="flex items-center gap-2 text-xl font-black"><ShoppingCart className="text-[var(--gold)]" /> Tu carrito</h2><p className="text-xs text-[var(--muted)]">{count} {count === 1 ? "producto" : "productos"} • Stock reservado al confirmar</p></div><button onClick={() => setCartOpen(false)} className="rounded-full border border-white/15 p-2" aria-label="Cerrar carrito"><X /></button></div>
              <div className="max-h-[55vh] overflow-y-auto p-4">
                {cart.length === 0 ? <div className="py-10 text-center"><Store className="mx-auto h-10 w-10 text-[var(--muted)]" /><p className="mt-3 font-bold">Tu carrito está vacío</p><p className="mt-1 text-sm text-[var(--muted)]">Sumá ese repuesto que tu celu está pidiendo.</p><button onClick={() => { setCartOpen(false); scrollToCatalog(); }} className="mt-4 rounded-full bg-[var(--gold)] px-5 py-2.5 font-black text-black">Ir al catálogo</button></div> : (
                  <ul className="space-y-3">{cart.map(i => <li key={i.product.id} className="flex gap-3 rounded-2xl border border-[var(--line)] bg-[#191919] p-3"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#2a2416] text-[var(--gold)] [&>svg]:h-6 [&>svg]:w-6">{iconFor(i.product.iconKey)}</span><div className="min-w-0 flex-1"><p className="font-bold leading-snug">{i.product.name}</p><p className="text-xs text-[var(--muted)]">{i.product.compat}</p><p className="mt-1 font-black text-[var(--gold)]">{formatPrice(i.product.price)}</p><p className="text-[11px] text-[var(--muted)]">Disponibles: {i.product.stock}</p></div><div className="flex shrink-0 flex-col items-end gap-2"><button onClick={() => removeItem(i.product.id)} className="text-[var(--muted)] hover:text-red-400" aria-label={`Quitar ${i.product.name}`}><Trash2 className="h-4 w-4" /></button><div className="flex items-center gap-1 rounded-full border border-white/10 p-1"><button onClick={() => changeQty(i.product.id, -1)} className="rounded-full p-1 hover:bg-white/10" aria-label="Restar cantidad"><Minus className="h-3.5 w-3.5" /></button><span className="w-5 text-center text-sm font-black">{i.qty}</span><button onClick={() => changeQty(i.product.id, 1)} className="rounded-full p-1 hover:bg-white/10" aria-label="Sumar cantidad"><Plus className="h-3.5 w-3.5" /></button></div></div></li>)}</ul>
                )}
                {cartNotice && <p role="status" className="mt-3 rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-300">{cartNotice}</p>}
              </div>
              {cart.length > 0 && <div className="border-t border-[var(--line)] p-4"><div className="flex justify-between text-sm text-[var(--muted)]"><span>Subtotal</span><span>{formatPrice(total)}</span></div><div className="mt-2 flex justify-between text-lg font-black"><span>Total</span><span className="text-[var(--gold)]">{formatPrice(total)}</span></div><p className="mt-1 text-xs text-[var(--muted)]">Retirá en tienda en el día. Coordinamos el retiro por WhatsApp.</p><div className="mt-4 grid gap-2"><button onClick={openCheckout} className="flex h-12 items-center justify-center gap-2 rounded-full bg-[var(--gold)] font-black text-black">Comprar / Finalizar compra <ArrowRight className="h-4 w-4" /></button><button onClick={() => setCart([])} className="flex h-11 items-center justify-center gap-2 rounded-full border border-red-400/40 text-red-300"><Trash2 className="h-4 w-4" /> Vaciar carrito</button></div></div>}
            </div>
          </div>
        </div>
      )}

      {/* CHECKOUT */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 pt-[max(1rem,var(--safe-area-inset-top))] pb-6 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Finalizar compra">
          <div className="flex min-h-full items-start justify-center p-3 sm:items-center sm:p-4">
            <div className="w-full max-w-xl overflow-hidden rounded-3xl border border-[var(--gold)]/30 bg-[#121212] shadow-2xl">
              <div className="flex items-center justify-between border-b border-[var(--line)] p-4"><div><h2 className="flex items-center gap-2 text-xl font-black"><Package className="text-[var(--gold)]" /> Finalizar compra</h2><p className="text-xs text-[var(--muted)]">Completá tus datos y elegí cómo pagar.</p></div><button onClick={() => setCheckoutOpen(false)} className="rounded-full border border-white/15 p-2" aria-label="Cerrar checkout"><X /></button></div>
              {confirmedOrder ? (
                <div className="p-5 sm:p-6">
                  <div className="rounded-2xl bg-emerald-500/10 p-4 text-center"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-black"><Check className="h-6 w-6" /></span><h3 className="mt-3 text-2xl font-black">¡Pedido confirmado!</h3><p className="mt-1 text-sm text-[var(--muted)]">Tu pedido quedó guardado con el número</p><p className="font-condensed mt-1 text-4xl font-bold text-[var(--gold)]">#{confirmedOrder.orderNumber}</p></div>
                  <div className="mt-4 rounded-2xl border border-[var(--line)] p-4"><p className="text-sm font-bold">Resumen</p><ul className="mt-2 space-y-1 text-sm text-[var(--muted)]">{confirmedOrder.items.map((i, idx) => <li key={idx} className="flex justify-between gap-2"><span>{i.qty} x {i.name}</span><span className="shrink-0 font-bold text-white">{formatPrice(i.price * i.qty)}</span></li>)}</ul><div className="mt-3 flex justify-between border-t border-[var(--line)] pt-3 font-black"><span>Total</span><span className="text-[var(--gold)]">{formatPrice(confirmedOrder.total)}</span></div><p className="mt-2 text-sm text-[var(--muted)]">Pago: <strong className="text-white">{confirmedOrder.paymentMethod}</strong> • Cliente: {confirmedOrder.customer.name}</p></div>
                  <div className="mt-4 rounded-2xl bg-[var(--gold)]/10 p-4 text-sm leading-relaxed">
                    {confirmedOrder.paymentMethod === "Efectivo" ? <p><strong>Pagás en efectivo al retirar en tienda.</strong> Te contactaremos para coordinar el retiro en el día.</p> : <p><strong>Transferencia:</strong> usá los datos que te mostramos en el checkout (Alias {settings.alias} • CBU {settings.cbu} • {settings.holder}) y mandanos el comprobante por WhatsApp para acelerar la confirmación.</p>}
                  </div>
                  <a href={waConfirm} target="_blank" rel="noopener" className="mt-4 flex h-12 items-center justify-center gap-2 rounded-full bg-[#22c55e] font-black text-black"><MessageCircle className="h-5 w-5" /> Mandar pedido por WhatsApp</a>
                  <p className="mt-2 text-center text-xs text-[var(--muted)]">Se abre WhatsApp con el mensaje pre-cargado para confirmar tu pedido.</p>
                  <button onClick={() => { setCheckoutOpen(false); setConfirmedOrder(null); }} className="mt-3 flex h-11 w-full items-center justify-center rounded-full border border-white/20 font-bold">Volver al catálogo</button>
                </div>
              ) : (
                <form onSubmit={confirmOrder} className="p-5 sm:p-6">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className={`${labelCls} sm:col-span-2`}><span className="flex items-center gap-1.5"><User className="h-4 w-4 text-[var(--gold)]" /> Nombre completo *</span><input value={checkout.name} onChange={e => setCheckout({ ...checkout, name: e.target.value })} placeholder="Ej: Juan Pérez" className={inputCls} /></label>
                    <label className={labelCls}><span className="flex items-center gap-1.5"><Mail className="h-4 w-4 text-[var(--gold)]" /> Correo electrónico *</span><input type="email" value={checkout.email} onChange={e => setCheckout({ ...checkout, email: e.target.value })} placeholder="tu@correo.com" className={inputCls} /></label>
                    <label className={labelCls}><span className="flex items-center gap-1.5"><Phone className="h-4 w-4 text-[var(--gold)]" /> Teléfono / WhatsApp *</span><input value={checkout.phone} onChange={e => setCheckout({ ...checkout, phone: e.target.value })} placeholder="11 1234-5678" className={inputCls} /></label>
                  </div>
                  <p className="mt-5 text-sm font-black">Método de pago *</p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    <button type="button" onClick={() => setCheckout({ ...checkout, paymentMethod: "Efectivo" })} className={`flex items-center gap-3 rounded-2xl border p-4 text-left ${checkout.paymentMethod === "Efectivo" ? "border-[var(--gold)] bg-[var(--gold)]/10" : "border-[var(--line)]"}`} aria-pressed={checkout.paymentMethod === "Efectivo"}><Banknote className="h-6 w-6 text-[var(--gold)]" /><span><strong className="block">Efectivo</strong><span className="text-xs text-[var(--muted)]">Al retirar / al recibir</span></span>{checkout.paymentMethod === "Efectivo" && <Check className="ml-auto h-5 w-5 text-[var(--gold)]" />}</button>
                    <button type="button" onClick={() => setCheckout({ ...checkout, paymentMethod: "Transferencia" })} className={`flex items-center gap-3 rounded-2xl border p-4 text-left ${checkout.paymentMethod === "Transferencia" ? "border-[var(--gold)] bg-[var(--gold)]/10" : "border-[var(--line)]"}`} aria-pressed={checkout.paymentMethod === "Transferencia"}><CreditCard className="h-6 w-6 text-[var(--gold)]" /><span><strong className="block">Transferencia</strong><span className="text-xs text-[var(--muted)]">Con alias / CBU</span></span>{checkout.paymentMethod === "Transferencia" && <Check className="ml-auto h-5 w-5 text-[var(--gold)]" />}</button>
                  </div>
                  {checkout.paymentMethod === "Efectivo" ? (
                    <p className="mt-3 rounded-xl bg-emerald-500/10 px-3 py-3 text-sm text-emerald-300">Pagás en efectivo al retirar en tienda. Te contactaremos para coordinar el retiro en el día.</p>
                  ) : (
                    <div className="mt-3 rounded-2xl border border-[var(--gold)]/40 bg-[#17150d] p-4">
                      <p className="flex items-center gap-2 font-black"><CreditCard className="h-4 w-4 text-[var(--gold)]" /> Datos para transferir</p>
                      <dl className="mt-3 space-y-2 text-sm"><div className="flex justify-between gap-3"><dt className="text-[var(--muted)]">Alias</dt><dd className="font-black text-[var(--gold)] [overflow-wrap:anywhere]">{settings.alias}</dd></div><div className="flex justify-between gap-3"><dt className="text-[var(--muted)]">CBU</dt><dd className="font-black [overflow-wrap:anywhere]">{settings.cbu}</dd></div><div className="flex justify-between gap-3"><dt className="text-[var(--muted)]">A nombre de</dt><dd className="font-bold">{settings.holder}</dd></div></dl>
                      <label className={`${labelCls} mt-4`}><span className="flex items-center gap-1.5"><Receipt className="h-4 w-4 text-[var(--gold)]" /> Comprobante / número de operación (opcional)</span><input value={checkout.receipt} onChange={e => setCheckout({ ...checkout, receipt: e.target.value })} placeholder="Ej: 12345678 o pegá el dato del comprobante" className={inputCls} /></label>
                    </div>
                  )}
                  <div className="mt-4 rounded-2xl border border-[var(--line)] p-4"><p className="text-sm font-bold">Tu pedido ({count} {count === 1 ? "producto" : "productos"})</p><ul className="mt-2 space-y-1 text-sm text-[var(--muted)]">{cart.map((i) => <li key={i.product.id} className="flex justify-between gap-2"><span>{i.qty} x {i.product.name}</span><span className="shrink-0 font-bold text-white">{formatPrice(i.price * i.qty)}</span></li>)}</ul><div className="mt-3 flex justify-between border-t border-[var(--line)] pt-3 font-black"><span>Total</span><span className="text-[var(--gold)]">{formatPrice(total)}</span></div></div>
                  {checkoutError && <p role="status" className="mt-3 rounded-xl bg-red-500/10 px-3 py-2.5 text-sm text-red-300">{checkoutError}</p>}
                  <button disabled={confirming} className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--gold)] font-black text-black disabled:opacity-60">{confirming ? "Descontando stock y guardando pedido…" : "Confirmar Pedido"} <ArrowRight className="h-4 w-4" /></button>
                  <p className="mt-2 text-center text-xs text-[var(--muted)]">Al confirmar, se descuenta el stock automáticamente y el pedido queda guardado.</p>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ADMIN */}
      {adminOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 pt-[max(1rem,var(--safe-area-inset-top))] pb-6 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Panel Admin">
          <div className="flex min-h-full items-start justify-center p-3 sm:p-4">
            <div className="w-full max-w-4xl overflow-hidden rounded-3xl border border-[var(--gold)]/30 bg-[#121212] shadow-2xl">
              <div className="flex items-center justify-between border-b border-[var(--line)] p-4"><div><h2 className="flex items-center gap-2 text-xl font-black"><Settings className="text-[var(--gold)]" /> Panel Admin</h2><p className="text-xs text-[var(--muted)]">Solo el dueño • Mercadería, pedidos y datos de pago</p></div><button onClick={closeAdmin} className="rounded-full border border-white/15 p-2" aria-label="Cerrar panel admin"><X /></button></div>
              {!adminAuthed ? (
                <form onSubmit={handleAdminLogin} className="mx-auto max-w-sm p-6 text-center">
                  <Lock className="mx-auto h-10 w-10 text-[var(--gold)]" /><h3 className="mt-3 text-lg font-black">Ingresá la contraseña</h3><p className="mt-1 text-sm text-[var(--muted)]">Clave inicial: 1234. La podés cambiar en la pestaña Datos de pago.</p>
                  <label className="mt-4 block text-left text-sm font-bold">Contraseña<input type="password" value={pinInput} onChange={e => setPinInput(e.target.value)} placeholder="••••" className={inputCls} autoFocus /></label>
                  {pinError && <p role="status" className="mt-2 rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-300">{pinError}</p>}
                  <button className="mt-4 flex h-11 w-full items-center justify-center rounded-full bg-[var(--gold)] font-black text-black">Entrar al panel</button>
                </form>
              ) : (
                <div className="p-4 sm:p-6">
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => setAdminTab("productos")} className={`rounded-full px-4 py-2 text-sm font-bold ${adminTab === "productos" ? "bg-[var(--gold)] text-black" : "border border-[var(--line)]"}`}>Productos</button>
                    <button onClick={() => setAdminTab("pedidos")} className={`relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold ${adminTab === "pedidos" ? "bg-[var(--gold)] text-black" : "border border-[var(--line)]"}`}><Bell className="h-4 w-4" /> Ventas / Todas las ventas {newOrdersCount > 0 && <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-black text-white">{newOrdersCount}</span>}</button>
                    <button onClick={() => setAdminTab("pagos")} className={`rounded-full px-4 py-2 text-sm font-bold ${adminTab === "pagos" ? "bg-[var(--gold)] text-black" : "border border-[var(--line)]"}`}>Datos de pago</button>
                  </div>

                  {adminTab === "productos" && (
                    <div className="mt-5">
                      <div className="grid grid-cols-2 gap-3"><div className="rounded-2xl border border-[var(--line)] p-4"><p className="text-xs uppercase tracking-widest text-[var(--muted)]">Productos</p><p className="font-condensed text-3xl font-bold text-[var(--gold)]">{catalog.length}</p></div><div className="rounded-2xl border border-[var(--line)] p-4"><p className="text-xs uppercase tracking-widest text-[var(--muted)]">Stock total</p><p className="font-condensed text-3xl font-bold text-[var(--gold)]">{totalStock} u.</p></div></div>

                      <form id="admin-product-form" onSubmit={saveProduct} className="mt-4 rounded-3xl border border-[var(--gold)]/25 bg-[#171713] p-4 sm:p-5">
                        <h3 className="text-lg font-black">{editingProductId ? "Editar producto" : "Cargar producto"}</h3><p className="mt-1 text-sm text-[var(--muted)]">Completá los datos como van a aparecer en el catálogo.</p>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                          <label className={`${labelCls} sm:col-span-2`}>Nombre del producto *<input value={productForm.name} onChange={e => setProductForm({ ...productForm, name: e.target.value })} placeholder="Ej: Pantalla AMOLED Samsung A54" className={inputCls} /></label>
                          <label className={labelCls}>Categoría *<select value={productForm.category} onChange={e => setProductForm({ ...productForm, category: e.target.value })} className={inputCls}>{ADMIN_CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></label>
                          <label className={labelCls}>Marca compatible *<select value={productForm.brand} onChange={e => setProductForm({ ...productForm, brand: e.target.value })} className={inputCls}>{BRANDS.map(b => <option key={b}>{b}</option>)}</select></label>
                          <label className={labelCls}>Modelo compatible *<input value={productForm.model} onChange={e => setProductForm({ ...productForm, model: e.target.value })} placeholder="Ej: A54, iPhone 13" className={inputCls} /></label>
                          <label className={labelCls}>Precio ($) *<input type="number" min="0" value={productForm.price} onChange={e => setProductForm({ ...productForm, price: e.target.value })} placeholder="89999" className={inputCls} /></label>
                          <label className={labelCls}>Precio mayorista ($) opcional<input type="number" min="0" value={productForm.wholesalePrice} onChange={e => setProductForm({ ...productForm, wholesalePrice: e.target.value })} placeholder="Solo para referencia interna" className={inputCls} /></label>
                          <label className={labelCls}>Stock (cantidad) *<input type="number" min="0" value={productForm.stock} onChange={e => setProductForm({ ...productForm, stock: e.target.value })} placeholder="8" className={inputCls} /></label>
                          <label className={labelCls}>Badge<select value={productForm.badge} onChange={e => setProductForm({ ...productForm, badge: e.target.value })} className={inputCls}>{["Sin badge", "NUEVO", "OFERTA", "MÁS VENDIDO"].map(b => <option key={b}>{b}</option>)}</select></label>
                          <label className={labelCls}>Icono / imagen del producto<select value={productForm.iconKey} onChange={e => setProductForm({ ...productForm, iconKey: e.target.value })} className={inputCls}>{ICON_KEYS.map(k => <option key={k} value={k}>{k === "Smartphone" ? "📱 Pantalla / Celular" : k === "Battery" ? "🔋 Batería" : k === "Camera" ? "📷 Cámara" : k === "Cable" ? "🔌 Flex / Cable" : k === "Zap" ? "⚡ Cargador" : k === "Shield" ? "🛡️ Tapa / Protección" : k === "Headphones" ? "🎧 Auriculares" : "🧰 Herramientas"}</option>)}</select></label>
                          <label className={`${labelCls} sm:col-span-2`}>Descripción<textarea value={productForm.detail} onChange={e => setProductForm({ ...productForm, detail: e.target.value })} rows={2} placeholder="Ej: AMOLED + marco • Tactil suave" className="rounded-xl border border-[var(--line)] bg-[#0f0f0f] px-3 py-2.5 font-normal" /></label>
                        </div>
                        {productMsg && <p role="status" className="mt-3 rounded-xl bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">{productMsg}</p>}
                        <div className="mt-4 flex flex-wrap gap-2"><button disabled={savingProduct} className="flex h-11 items-center gap-2 rounded-full bg-[var(--gold)] px-5 font-black text-black disabled:opacity-60">{savingProduct ? "Guardando…" : editingProductId ? "Guardar cambios" : "Guardar producto"}</button>{editingProductId && <button type="button" onClick={cancelEdit} className="flex h-11 items-center rounded-full border border-white/20 px-5 font-bold">Cancelar edición</button>}</div>
                      </form>

                      <h4 className="mt-6 font-black">Productos en catálogo ({catalog.length})</h4>
                      <ul className="mt-3 space-y-2">{catalog.map(p => <li key={p.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--line)] bg-[#191919] p-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2a2416] text-[var(--gold)] [&>svg]:h-5 [&>svg]:w-5">{iconFor(p.iconKey)}</span><div className="min-w-0 flex-1"><p className="font-bold leading-snug">{p.name}</p><p className="text-xs text-[var(--muted)]">{p.compat} • {p.category} • Stock: {p.stock} • {formatPrice(p.price)}{p.wholesalePrice ? ` • Mayorista: ${formatPrice(p.wholesalePrice)}` : ""}</p></div>
                        <div className="flex shrink-0 gap-2"><button onClick={() => startEdit(p)} className="flex h-9 items-center gap-1 rounded-full border border-[var(--gold)]/50 px-3 text-xs font-bold"><Pencil className="h-3.5 w-3.5" /> Editar</button>
                        {pendingDelete === p.id ? <span className="flex items-center gap-1"><button onClick={() => deleteProduct(p)} className="h-9 rounded-full bg-red-500 px-3 text-xs font-black text-white">Confirmar borrado</button><button onClick={() => setPendingDelete(null)} className="h-9 rounded-full border border-white/20 px-3 text-xs font-bold">No</button></span> : <button onClick={() => setPendingDelete(p.id)} className="flex h-9 items-center gap-1 rounded-full border border-red-400/40 px-3 text-xs font-bold text-red-300"><Trash2 className="h-3.5 w-3.5" /> Eliminar</button>}</div></li>)}</ul>
                    </div>
                  )}

                  {adminTab === "pedidos" && (
                    <div className="mt-5">
                      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                        <div className="rounded-2xl border border-[var(--line)] p-4"><p className="text-xs uppercase tracking-widest text-[var(--muted)]">Total vendido</p><p className="font-condensed text-2xl font-bold text-[var(--gold)] sm:text-3xl">{formatPrice(salesSummary.total)}</p><p className="mt-1 text-[11px] text-[var(--muted)]">{salesStatus === "Cancelado" ? "Solo pedidos cancelados" : "Sin contar cancelados"}</p></div>
                        <div className="rounded-2xl border border-[var(--line)] p-4"><p className="text-xs uppercase tracking-widest text-[var(--muted)]">Cantidad de ventas</p><p className="font-condensed text-2xl font-bold text-[var(--gold)] sm:text-3xl">{salesSummary.count}</p><p className="mt-1 text-[11px] text-[var(--muted)]">Pedidos en el filtro actual</p></div>
                        <div className="rounded-2xl border border-[var(--line)] p-4"><p className="text-xs uppercase tracking-widest text-[var(--muted)]">Productos vendidos</p><p className="font-condensed text-2xl font-bold text-[var(--gold)] sm:text-3xl">{salesSummary.units} u.</p><p className="mt-1 text-[11px] text-[var(--muted)]">Unidades totales</p></div>
                        <div className="rounded-2xl border border-[var(--line)] p-4"><p className="text-xs uppercase tracking-widest text-[var(--muted)]">Ticket promedio</p><p className="font-condensed text-2xl font-bold text-[var(--gold)] sm:text-3xl">{formatPrice(salesSummary.avg)}</p><p className="mt-1 text-[11px] text-[var(--muted)]">Total ÷ cantidad de ventas</p></div>
                      </div>

                      <div className="mt-4 grid gap-3 rounded-3xl border border-[var(--line)] bg-[#171713] p-4 sm:grid-cols-2 lg:grid-cols-4">
                        <label className={labelCls}>Fecha<select value={salesDate} onChange={e => setSalesDate(e.target.value as typeof salesDate)} className={inputCls}>{["Todas", "Hoy", "Esta semana", "Este mes"].map(v => <option key={v}>{v}</option>)}</select></label>
                        <label className={labelCls}>Método de pago<select value={salesPayment} onChange={e => setSalesPayment(e.target.value as typeof salesPayment)} className={inputCls}>{["Todos", "Efectivo", "Transferencia"].map(v => <option key={v}>{v}</option>)}</select></label>
                        <label className={labelCls}>Estado<select value={salesStatus} onChange={e => setSalesStatus(e.target.value as typeof salesStatus)} className={inputCls}>{["Todos", "Nuevo", "Contactado", "En preparación", "Entregado", "Cancelado"].map(v => <option key={v}>{v}</option>)}</select></label>
                        <label className={labelCls}>Buscar venta<span className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" /><input value={salesSearch} onChange={e => setSalesSearch(e.target.value)} placeholder="Nombre, teléfono o N° de pedido" className={`${inputCls} pl-9`} /></span></label>
                      </div>
                      <p className="mt-3 text-sm text-[var(--muted)]" role="status">Mostrando <strong className="text-white">{filteredSales.length}</strong> ventas • Pedidos nuevos sin contactar: <strong className="text-red-400">{newOrdersCount}</strong></p>
                      {salesMsg && <p role="status" className="mt-3 rounded-xl bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">{salesMsg}</p>}

                      {selectedSale && (
                        <div className="mt-4 rounded-3xl border border-[var(--gold)]/40 bg-[#171713] p-4 sm:p-5">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div><h3 className="text-xl font-black">Detalle de la venta <span className="text-[var(--gold)]">#{selectedSale.orderNumber}</span></h3><p className="mt-1 text-sm text-[var(--muted)]">{selectedSale.date ? new Date(selectedSale.date).toLocaleString("es-AR", { dateStyle: "full", timeStyle: "short" }) : "Fecha no disponible"}</p></div>
                            <button onClick={() => { setSelectedSaleId(null); setShowCurrentStock(false); setConfirmCancelId(null); }} className="rounded-full border border-white/20 px-4 py-2 text-sm font-bold">Cerrar detalle</button>
                          </div>
                          <div className="mt-4 grid gap-4 md:grid-cols-2">
                            <div className="rounded-2xl border border-[var(--line)] p-4"><p className="font-black">Cliente</p><dl className="mt-2 space-y-1.5 text-sm"><div><dt className="text-[var(--muted)]">Nombre completo</dt><dd className="font-bold">{selectedSale.customer.name}</dd></div><div><dt className="text-[var(--muted)]">Correo</dt><dd className="[overflow-wrap:anywhere]">{selectedSale.customer.email}</dd></div><div><dt className="text-[var(--muted)]">Teléfono / WhatsApp</dt><dd className="font-bold">{selectedSale.customer.phone}</dd></div></dl><a href={whatsappLinkFor(selectedSale.customer.phone)} target="_blank" rel="noopener" className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-[#22c55e] px-4 text-sm font-black text-black"><MessageCircle className="h-4 w-4" /> Abrir WhatsApp del cliente</a></div>
                            <div className="rounded-2xl border border-[var(--line)] p-4"><p className="font-black">Pago y estado</p><dl className="mt-2 space-y-1.5 text-sm"><div className="flex justify-between gap-2"><dt className="text-[var(--muted)]">Método de pago</dt><dd className="font-bold">{selectedSale.paymentMethod}</dd></div><div className="flex justify-between gap-2"><dt className="text-[var(--muted)]">N° de operación / comprobante</dt><dd className="font-bold [overflow-wrap:anywhere]">{selectedSale.receipt || "—"}</dd></div><div className="flex justify-between gap-2"><dt className="text-[var(--muted)]">Total</dt><dd className="font-black text-[var(--gold)]">{formatPrice(selectedSale.total)}</dd></div></dl>
                              <label className={`${labelCls} mt-3`}>Estado del pedido<select value={selectedSale.status} onChange={e => { const v = e.target.value; if (v === "Cancelado") setConfirmCancelId(selectedSale.recordId); else updateOrderStatus(selectedSale, v); }} className={inputCls}>{["Nuevo", "Contactado", "En preparación", "Entregado", "Cancelado"].map(s => <option key={s}>{s}</option>)}</select></label>
                              <div className="mt-3 flex flex-wrap gap-2">
                                <button disabled={selectedSale.status === "Entregado" || stockBusy} onClick={() => updateOrderStatus(selectedSale, "Entregado")} className="flex h-10 items-center gap-2 rounded-full bg-[var(--gold)] px-4 text-sm font-black text-black disabled:opacity-50"><Check className="h-4 w-4" /> Marcar como entregado</button>
                                {confirmCancelId === selectedSale.recordId ? <span className="flex flex-wrap items-center gap-2 rounded-full border border-red-400/50 px-3 py-1.5 text-sm"><span className="font-bold text-red-300">¿Cancelar y devolver el stock?</span><button disabled={stockBusy} onClick={() => cancelOrder(selectedSale)} className="rounded-full bg-red-500 px-3 py-1.5 text-xs font-black text-white disabled:opacity-50">{stockBusy ? "Devolviendo…" : "Sí, cancelar"}</button><button onClick={() => setConfirmCancelId(null)} className="rounded-full border border-white/20 px-3 py-1.5 text-xs font-bold">No</button></span> : <button disabled={selectedSale.status === "Cancelado" || stockBusy} onClick={() => setConfirmCancelId(selectedSale.recordId)} className="flex h-10 items-center rounded-full border border-red-400/50 px-4 text-sm font-bold text-red-300 disabled:opacity-50">Cancelar pedido</button>}
                              </div>
                            </div>
                          </div>
                          <div className="mt-4 rounded-2xl border border-[var(--line)] p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-black">Productos comprados</p><button onClick={() => setShowCurrentStock(v => !v)} className="rounded-full border border-[var(--gold)]/50 px-4 py-2 text-sm font-bold">{showCurrentStock ? "Ocultar stock actual" : "Ver stock actual"}</button></div>
                            <ul className="mt-3 space-y-3">{(selectedSale.items || []).map((it, idx) => { const current = currentStockFor(it); return (
                              <li key={idx} className="flex flex-wrap justify-between gap-3 rounded-2xl bg-[#0f0f0f] p-3 text-sm"><div className="min-w-0"><p className="font-bold leading-snug">{it.name}</p><p className="text-xs text-[var(--muted)]">Modelo: {it.model || "—"}</p>{typeof it.stockBefore === "number" && <p className="text-xs text-[var(--muted)]">Auditoría de stock: {it.stockBefore} → {it.stockAfter ?? "—"}</p>}{showCurrentStock && <p className="text-xs font-bold text-[var(--gold)]">Stock actual: {current === null ? "Producto no encontrado" : `${current} u.`}</p>}</div><div className="shrink-0 text-right"><p className="text-[var(--muted)]">{it.qty} x {formatPrice(it.price)}</p><p className="font-black text-[var(--gold)]">{formatPrice(it.price * it.qty)}</p><p className="text-[11px] text-[var(--muted)]">Subtotal</p></div></li>); })}</ul>
                            <div className="mt-3 flex justify-between border-t border-[var(--line)] pt-3 font-black"><span>Total</span><span className="text-[var(--gold)]">{formatPrice(selectedSale.total)}</span></div>
                          </div>
                        </div>
                      )}

                      {filteredSales.length === 0 ? <p className="mt-4 rounded-2xl border border-dashed border-[var(--line)] p-6 text-center text-sm text-[var(--muted)]">No hay ventas con estos filtros. Probá con otra fecha, pago, estado o búsqueda.</p> : (
                        <ul className="mt-4 space-y-3">{filteredSales.map(o => <li key={o.recordId}>
                          <button onClick={() => { setSelectedSaleId(o.recordId); setShowCurrentStock(false); setConfirmCancelId(null); }} className={`w-full rounded-2xl border p-4 text-left transition hover:border-[var(--gold)]/60 ${selectedSaleId === o.recordId ? "border-[var(--gold)] bg-[#1d1a10]" : "border-[var(--line)] bg-[#191919]"}`} aria-expanded={selectedSaleId === o.recordId}>
                            <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-black">Pedido <span className="text-[var(--gold)]">#{o.orderNumber}</span></p><div className="flex flex-wrap items-center gap-2">{o.status === "Nuevo" && <span className="rounded-full bg-red-500 px-2.5 py-1 text-[11px] font-black text-white">NUEVO</span>}<span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold">{o.status}</span><span className="text-xs text-[var(--muted)]">{o.date ? new Date(o.date).toLocaleString("es-AR") : ""}</span></div></div>
                            <p className="mt-2 text-sm"><strong>{o.customer.name}</strong> • {o.customer.phone} • {o.customer.email}</p>
                            <p className="mt-1 text-sm text-[var(--muted)]">{(o.items || []).reduce((a, i) => a + i.qty, 0)} productos • {o.paymentMethod}{o.receipt ? ` • Comprobante: ${o.receipt}` : ""}</p>
                            <div className="mt-2 flex flex-wrap justify-between gap-2 text-sm"><span className="text-[var(--muted)]">Tocá para ver el detalle completo</span><span className="font-black">Total: <span className="text-[var(--gold)]">{formatPrice(o.total)}</span></span></div>
                          </button>
                        </li>)}</ul>
                      )}
                    </div>
                  )}

                  {adminTab === "pagos" && (
                    <form onSubmit={saveSettings} className="mt-5 rounded-3xl border border-[var(--gold)]/25 bg-[#171713] p-4 sm:p-5">
                      <h3 className="flex items-center gap-2 text-lg font-black"><CreditCard className="text-[var(--gold)]" /> Datos de pago</h3><p className="mt-1 text-sm text-[var(--muted)]">Estos datos se muestran al cliente cuando elige Transferencia en el checkout.</p>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <label className={labelCls}>Alias *<input value={settingsDraft.alias} onChange={e => setSettingsDraft({ ...settingsDraft, alias: e.target.value })} className={inputCls} /></label>
                        <label className={labelCls}>CBU *<input value={settingsDraft.cbu} onChange={e => setSettingsDraft({ ...settingsDraft, cbu: e.target.value })} className={inputCls} /></label>
                        <label className={`${labelCls} sm:col-span-2`}>A nombre de *<input value={settingsDraft.holder} onChange={e => setSettingsDraft({ ...settingsDraft, holder: e.target.value })} className={inputCls} /></label>
                        <label className={`${labelCls} sm:col-span-2`}>Cambiar contraseña del panel (opcional)<input value={newPin} onChange={e => setNewPin(e.target.value)} placeholder="Dejá vacío para mantener la actual" className={inputCls} /></label>
                      </div>
                      {settingsMsg && <p role="status" className="mt-3 rounded-xl bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">{settingsMsg}</p>}
                      <button disabled={savingSettings} className="mt-4 flex h-11 items-center rounded-full bg-[var(--gold)] px-5 font-black text-black disabled:opacity-60">{savingSettings ? "Guardando…" : "Guardar datos de pago"}</button>
                      <p className="mt-3 rounded-xl bg-white/5 px-3 py-2.5 text-xs leading-relaxed text-[var(--muted)]">Vista previa para el cliente: Alias {settingsDraft.alias} • CBU {settingsDraft.cbu} • A nombre de {settingsDraft.holder}</p>
                    </form>
                  )}
                  <button onClick={closeAdmin} className="mt-6 flex h-11 items-center justify-center rounded-full border border-white/20 px-5 font-bold">Cerrar panel</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-[var(--gold)]/25 bg-black/95 px-4 py-3 backdrop-blur lg:hidden">
        <button onClick={scrollToCatalog} className="text-sm font-bold">Ver catálogo <ChevronRight className="inline h-4 w-4 text-[var(--gold)]" /></button>
        <div className="flex gap-2"><a href={WHATSAPP} target="_blank" rel="noopener" className="flex h-10 items-center gap-1.5 rounded-full bg-[#22c55e] px-3 text-sm font-black text-black"><MessageCircle className="h-4 w-4" /> WhatsApp</a><button onClick={() => setCartOpen(true)} className="relative flex h-10 items-center gap-1.5 rounded-full bg-[var(--gold)] px-3 text-sm font-black text-black"><ShoppingCart className="h-4 w-4" /> {formatPrice(total)}{count > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white px-1 text-xs font-black text-black">{count}</span>}</button></div>
      </div>
      <div className="h-[68px] lg:hidden" aria-hidden="true" />
    </div>
  );
}
