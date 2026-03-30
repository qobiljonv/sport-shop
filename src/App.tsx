/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, FormEvent } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  History, 
  Plus, 
  Search, 
  Trash2, 
  TrendingUp, 
  Box, 
  DollarSign,
  ChevronRight,
  X,
  Eye,
  EyeOff,
  ArrowRight,
  PlusCircle,
  Tag,
  Wallet,
  ArrowUpRight,
  Clock,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, Sale, AppState } from './types';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('isLoggedIn') === 'true';
  });
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'sales' | 'history' | 'finance'>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSaleModalOpen, setIsSaleModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [saleQuantity, setSaleQuantity] = useState('1');
  const [saleError, setSaleError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load data from Backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/data');
        const data = await res.json();
        setProducts(data.products || []);
        setSales(data.sales || []);
      } catch (e) {
        console.error("Failed to load data from backend", e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Save data to Backend
  const saveData = async (newProducts: Product[], newSales: Sale[]) => {
    try {
      await fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ products: newProducts, sales: newSales }),
      });
    } catch (e) {
      console.error("Failed to save data to backend", e);
    }
  };

  // Calculations
  const stats = useMemo(() => {
    const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
    const totalSales = sales.reduce((sum, s) => sum + s.totalPrice, 0);
    const totalProfit = sales.reduce((sum, s) => sum + s.profit, 0);
    const totalCost = products.reduce((sum, p) => sum + (p.cost * p.stock), 0);
    return { totalStock, totalSales, totalProfit, totalCost };
  }, [products, sales]);

  const addProduct = async (newProduct: Omit<Product, 'id' | 'createdAt'>) => {
    const product: Product = {
      ...newProduct,
      id: crypto.randomUUID(),
      createdAt: Date.now()
    };
    const updatedProducts = [...products, product];
    setProducts(updatedProducts);
    await saveData(updatedProducts, sales);
    setIsAddModalOpen(false);
    triggerSuccess();
  };

  const triggerSuccess = () => {
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  const deleteProduct = async (id: string) => {
    if (confirm("Ushbu mahsulotni o'chirishni xohlaysizmi?")) {
      const updatedProducts = products.filter(p => p.id !== id);
      setProducts(updatedProducts);
      await saveData(updatedProducts, sales);
    }
  };

  const recordSale = async () => {
    if (!selectedProduct) return;
    const quantity = parseInt(saleQuantity);
    
    if (isNaN(quantity) || quantity <= 0) {
      setSaleError("To'g'ri miqdor kiriting!");
      return;
    }

    if (selectedProduct.stock < quantity) {
      setSaleError("Omborda yetarli mahsulot yo'q!");
      return;
    }

    const totalPrice = selectedProduct.price * quantity;
    const profit = (selectedProduct.price - selectedProduct.cost) * quantity;

    const sale: Sale = {
      id: typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : Math.random().toString(36).substring(2, 11),
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      quantity,
      totalPrice,
      profit,
      date: Date.now()
    };

    const updatedSales = [sale, ...sales];
    const updatedProducts = products.map(p => 
      p.id === selectedProduct.id ? { ...p, stock: p.stock - quantity } : p
    );

    setSales(updatedSales);
    setProducts(updatedProducts);
    await saveData(updatedProducts, updatedSales);
    setIsSaleModalOpen(false);
    setSelectedProduct(null);
    setSaleQuantity('1');
    setSaleError('');
    triggerSuccess();
  };

  const filteredProducts = products
    .filter(p => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.model.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => a.name.localeCompare(b.name));

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    if (loginForm.username === 'toychiyevdiyorber' && loginForm.password === 'diyorbek2004') {
      setIsLoggedIn(true);
      localStorage.setItem('isLoggedIn', 'true');
      setLoginError('');
    } else {
      setLoginError('Login yoki parol xato!');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('isLoggedIn');
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-brand-black flex items-center justify-center px-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md card-modern p-8 space-y-8"
        >
          <div className="text-center space-y-2">
            <div className="w-16 h-16 bg-brand-red rounded-2xl flex items-center justify-center text-white shadow-[0_0_20px_rgba(255,49,49,0.4)] mx-auto mb-4">
              <TrendingUp className="w-10 h-10" />
            </div>
            <h1 className="text-3xl font-black tracking-tighter italic">SPORT<span className="text-brand-blue">PRO</span></h1>
            <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Tizimga kirish</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Login</label>
              <input 
                type="text" 
                className="input-modern" 
                placeholder="toychiyevdiyorber"
                value={loginForm.username}
                onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Parol</label>
              <input 
                type="password" 
                className="input-modern" 
                placeholder="••••••••"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                required
              />
            </div>
            {loginError && (
              <p className="text-brand-red text-[10px] font-bold uppercase text-center">{loginError}</p>
            )}
            <button type="submit" className="btn-neon-red w-full mt-4">
              KIRISH
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-brand-black flex items-center justify-center">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-12 h-12 border-4 border-brand-blue border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-black pb-28 font-sans text-white">
      {/* Header */}
      <header className="bg-brand-black/80 backdrop-blur-xl px-6 py-6 sticky top-0 z-40 border-b border-white/5">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-red rounded-xl flex items-center justify-center text-white shadow-[0_0_15px_rgba(255,49,49,0.4)]">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tighter italic">SPORT<span className="text-brand-blue">PRO</span></h1>
              <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Management System</div>
            </div>
          </div>
          <button onClick={handleLogout} className="p-1.5 bg-white/5 rounded-lg hover:bg-white/10 transition-colors absolute top-4 right-4">
            <X className="w-3.5 h-3.5 text-gray-600" />
          </button>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-6">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-8"
            >
              {/* Hero Stats */}
              <div className="grid grid-cols-1 gap-4">
                <div className="card-modern p-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-brand-blue/10 rounded-2xl flex items-center justify-center">
                      <Box className="w-6 h-6 text-brand-blue" />
                    </div>
                    <div>
                      <div className="text-3xl font-black tracking-tighter">{stats.totalStock}</div>
                      <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Umumiy Mahsulotlar</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-gray-400">Ombor Holati</div>
                    <div className="text-[10px] text-brand-blue font-black uppercase tracking-tighter">Faol</div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="space-y-4">
                <h3 className="text-xs font-black text-gray-500 uppercase tracking-[0.2em] px-2">Tezkor Amallar</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => setIsAddModalOpen(true)}
                    className="btn-neon-blue w-full justify-center px-4 h-14"
                  >
                    <div className="flex items-center gap-2">
                      <PlusCircle className="w-5 h-5" />
                      <span className="text-sm font-black">Qo'shish</span>
                    </div>
                  </button>
                  <button 
                    onClick={() => setActiveTab('sales')}
                    className="btn-neon-red w-full justify-center px-4 h-14"
                  >
                    <div className="flex items-center gap-2">
                      <ShoppingCart className="w-5 h-5" />
                      <span className="text-sm font-black">Sotuv</span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="space-y-4">
                <div className="flex items-center justify-between px-2">
                  <h3 className="text-xs font-black text-gray-500 uppercase tracking-[0.2em]">Yaqinda Qo'shilgan</h3>
                  <button onClick={() => setActiveTab('products')} className="text-[10px] font-bold text-brand-blue uppercase">Hammasi</button>
                </div>
                <div className="space-y-3">
                  {products.slice(-3).reverse().map(product => (
                    <div key={product.id} className="card-modern p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center">
                          <Tag className="w-5 h-5 text-gray-400" />
                        </div>
                        <div>
                          <div className="font-bold text-sm">{product.name}</div>
                          <div className="text-[10px] text-gray-500 font-mono">{product.model} • {product.size}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-black text-brand-blue">${product.price}</div>
                        <div className="text-[10px] text-gray-600">Zaxira: {product.stock}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'products' && (
            <motion.div 
              key="products"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between px-2">
                <h2 className="text-2xl font-black italic tracking-tighter">OMBOR</h2>
                <div className="text-[10px] font-bold text-brand-blue bg-brand-blue/10 px-3 py-1 rounded-full">
                  {filteredProducts.length} TA TUR
                </div>
              </div>

              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                <input 
                  type="text" 
                  placeholder="Mahsulot qidirish..." 
                  className="input-modern pl-12"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="space-y-3">
                {filteredProducts.map(product => (
                  <div key={product.id} className="card-modern p-5 flex items-center justify-between group">
                    <div className="flex-1">
                      <div className="font-black text-lg tracking-tight">{product.name}</div>
                      <div className="text-[10px] text-gray-500 font-mono uppercase tracking-widest mt-1">
                        {product.category} • {product.model} • {product.color} • {product.size}
                      </div>
                      <div className="mt-4 flex items-center gap-4">
                        <div className="text-xl font-black text-brand-blue">${product.price}</div>
                        <div className={`text-[10px] font-bold px-3 py-1 rounded-lg ${product.stock < 5 ? 'bg-brand-red/10 text-brand-red' : 'bg-white/5 text-gray-400'}`}>
                          ZAXIRA: {product.stock}
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => deleteProduct(product.id)}
                      className="p-3 text-gray-700 hover:text-brand-red transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'sales' && (
            <motion.div 
              key="sales"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between px-2">
                <h2 className="text-2xl font-black italic tracking-tighter">SOTUV QILISH</h2>
                <button onClick={() => setActiveTab('dashboard')} className="p-2 bg-white/5 rounded-full"><X className="w-5 h-5" /></button>
              </div>
              <div className="space-y-3">
                {products.filter(p => p.stock > 0).map(product => (
                  <button
                    key={product.id}
                    onClick={() => {
                      setSelectedProduct(product);
                      setSaleQuantity('1');
                      setSaleError('');
                      setIsSaleModalOpen(true);
                    }}
                    className="w-full card-modern p-5 flex items-center justify-between hover:border-brand-red transition-all group"
                  >
                    <div className="text-left">
                      <div className="font-black text-lg">{product.name}</div>
                      <div className="text-[10px] text-gray-500 font-mono uppercase mt-1">{product.price} so'm • OMBORE: {product.stock}</div>
                    </div>
                    <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center group-hover:bg-brand-red transition-colors">
                      <Plus className="w-5 h-5" />
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div 
              key="history"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-black italic tracking-tighter px-2">SAVDO TARIXI</h2>
              <div className="space-y-3">
                {sales.map(sale => (
                  <div key={sale.id} className="card-modern p-5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center">
                        <Clock className="w-5 h-5 text-gray-500" />
                      </div>
                      <div>
                        <div className="font-black text-sm">{sale.productName}</div>
                        <div className="text-[10px] text-gray-500 font-mono">
                          {new Date(sale.date).toLocaleDateString()} • {sale.quantity} DONA
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-black text-green-500">+{sale.totalPrice} so'm</div>
                      <div className="text-[10px] font-bold text-gray-600">FOYDA: {sale.profit} so'm</div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'finance' && (
            <motion.div 
              key="finance"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between px-2">
                <h2 className="text-2xl font-black italic tracking-tighter">MOLIYA</h2>
                <button onClick={() => setActiveTab('dashboard')} className="p-2 bg-white/5 rounded-full"><X className="w-5 h-5" /></button>
              </div>

              <div className="space-y-4">
                <div className="card-modern p-8 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-brand-blue opacity-10 blur-3xl" />
                  <div className="relative z-10">
                    <div className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] mb-2">Jami Savdo</div>
                    <div className="text-5xl font-black tracking-tighter">{stats.totalSales} <span className="text-xl">so'm</span></div>
                  </div>
                </div>

                <div className="card-modern p-8 relative overflow-hidden bg-gradient-to-br from-brand-gray to-brand-black">
                  <div className="absolute bottom-0 left-0 w-32 h-32 bg-brand-red opacity-10 blur-3xl" />
                  <div className="relative z-10">
                    <div className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] mb-2">Sof Foyda</div>
                    <div className="text-5xl font-black tracking-tighter text-brand-red">{stats.totalProfit} <span className="text-xl">so'm</span></div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="card-modern p-6">
                    <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Ombor Qiymati</div>
                    <div className="text-xl font-black">{stats.totalCost} <span className="text-xs">so'm</span></div>
                  </div>
                  <div className="card-modern p-6">
                    <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Sotuvlar Soni</div>
                    <div className="text-xl font-black">{sales.length}</div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-brand-black/80 backdrop-blur-2xl border-t border-white/5 px-8 py-6 z-50">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'dashboard' ? 'nav-item-active' : 'nav-item-inactive'}`}
          >
            <LayoutDashboard className="w-6 h-6" />
            <span className="text-[8px] font-black uppercase tracking-widest">Home</span>
          </button>
          <button 
            onClick={() => setActiveTab('products')}
            className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'products' ? 'nav-item-active' : 'nav-item-inactive'}`}
          >
            <Package className="w-6 h-6" />
            <span className="text-[8px] font-black uppercase tracking-widest">Ombor</span>
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'history' ? 'nav-item-active' : 'nav-item-inactive'}`}
          >
            <History className="w-6 h-6" />
            <span className="text-[8px] font-black uppercase tracking-widest">Tarix</span>
          </button>
          <button 
            onClick={() => setActiveTab('finance')}
            className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'finance' ? 'nav-item-active' : 'nav-item-inactive'}`}
          >
            <Wallet className="w-6 h-6" />
            <span className="text-[8px] font-black uppercase tracking-widest">Moliya</span>
          </button>
        </div>
      </nav>

      {/* Add Product Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="relative w-full max-w-md bg-brand-gray rounded-t-[40px] sm:rounded-[40px] p-8 shadow-2xl border-t border-white/10"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black italic tracking-tighter">YANGI MAHSULOT</h2>
                <button onClick={() => setIsAddModalOpen(false)} className="p-2 hover:bg-white/5 rounded-full">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                addProduct({
                  name: formData.get('name') as string,
                  category: formData.get('category') as string,
                  price: parseFloat(formData.get('price') as string),
                  cost: parseFloat(formData.get('cost') as string),
                  model: formData.get('model') as string,
                  color: formData.get('color') as string,
                  size: formData.get('size') as string,
                  stock: parseInt(formData.get('stock') as string),
                });
              }} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Mahsulot Nomi</label>
                    <input name="name" required className="input-modern" placeholder="Masalan: Nike Air Max" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Model</label>
                    <input name="model" required className="input-modern" placeholder="2024 Elite" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Kategoriya</label>
                    <select name="category" required className="input-modern appearance-none">
                      <option>Futbol</option>
                      <option>Voleybol</option>
                      <option>Basketbol</option>
                      <option>Tennis</option>
                      <option>Kiyim</option>
                      <option>Poyabzal</option>
                      <option>Boshqa</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Tannarx (so'm)</label>
                    <input name="cost" type="number" step="0.01" required className="input-modern" placeholder="0.00" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Sotish (so'm)</label>
                    <input name="price" type="number" step="0.01" required className="input-modern" placeholder="0.00" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Rangi</label>
                    <input name="color" required className="input-modern" placeholder="Qora" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">O'lchami</label>
                    <input name="size" required className="input-modern" placeholder="42 / XL" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Soni</label>
                    <input name="stock" type="number" required className="input-modern" placeholder="0" />
                  </div>
                </div>
                <button type="submit" className="btn-neon-blue w-full mt-4">
                  SAQLASH
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Sale Modal */}
      <AnimatePresence>
        {isSaleModalOpen && selectedProduct && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSaleModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="relative w-full max-w-md bg-brand-gray rounded-t-[40px] sm:rounded-[40px] p-8 shadow-2xl border-t border-white/10"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black italic tracking-tighter">SOTUV QILISH</h2>
                <button onClick={() => setIsSaleModalOpen(false)} className="p-2 hover:bg-white/5 rounded-full">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6">
                <div className="card-modern bg-white/5 p-4">
                  <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Mahsulot</div>
                  <div className="text-lg font-black">{selectedProduct.name}</div>
                  <div className="text-xs text-gray-400">{selectedProduct.model} • {selectedProduct.price} so'm</div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Sotiladigan Miqdor (Maks: {selectedProduct.stock})</label>
                  <input 
                    type="number" 
                    value={saleQuantity}
                    onChange={(e) => setSaleQuantity(e.target.value)}
                    className="input-modern text-2xl font-black"
                    autoFocus
                  />
                  {saleError && (
                    <p className="text-brand-red text-[10px] font-bold mt-2 uppercase">{saleError}</p>
                  )}
                </div>

                <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl">
                  <div className="text-[10px] font-black text-gray-500 uppercase">Jami Narx</div>
                  <div className="text-xl font-black text-green-500">
                    {(selectedProduct.price * (parseInt(saleQuantity) || 0)).toLocaleString()} so'm
                  </div>
                </div>

                <button 
                  onClick={recordSale}
                  className="btn-neon-red w-full"
                >
                  SOTUVNI TASDIQLASH
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Success Notification */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.5, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: 50 }}
            className="fixed inset-0 z-[200] flex items-center justify-center pointer-events-none"
          >
            <div className="bg-brand-blue/20 backdrop-blur-xl border border-brand-blue/50 p-12 rounded-[40px] flex flex-col items-center gap-4 shadow-[0_0_50px_rgba(0,122,255,0.3)]">
              <div className="w-20 h-20 bg-brand-blue rounded-full flex items-center justify-center text-white shadow-[0_0_30px_rgba(0,122,255,0.5)]">
                <CheckCircle2 className="w-12 h-12" />
              </div>
              <div className="text-2xl font-black italic tracking-tighter text-white">MUVAFFAQIYATLI!</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
