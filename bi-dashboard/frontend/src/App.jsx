import React, { useState, useEffect, useRef } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie, Legend
} from 'recharts';
import { 
  DollarSign, ShoppingCart, TrendingUp, Users, ArrowUpRight, ArrowDownRight,
  Upload, Download, RefreshCw, AlertCircle, CheckCircle2, ChevronRight, BarChart3
} from 'lucide-react';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b'];

export default function App() {
  const [kpis, setKpis] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    averageOrderValue: 0,
    activeCustomers: 0,
    growthPercentage: 0
  });

  const [charts, setCharts] = useState({
    revenueOverTime: [],
    salesByCategory: [],
    topProducts: []
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [uploading, setUploading] = useState(false);
  const [alert, setAlert] = useState(null); // { type: 'success' | 'error', message: string }
  const fileInputRef = useRef(null);

  // Fetch KPI and Chart data
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [kpiRes, chartRes] = await Promise.all([
        fetch('/api/dashboard/kpis'),
        fetch('/api/dashboard/charts')
      ]);

      if (!kpiRes.ok || !chartRes.ok) {
        throw new Error('Failed to fetch dashboard data. Make sure backend is running.');
      }

      const kpiData = await kpiRes.json();
      const chartData = await chartRes.json();

      setKpis(kpiData);
      setCharts(chartData);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Server connection error.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle CSV file upload
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      showAlert('error', 'Please upload a valid CSV file.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    setAlert(null);

    try {
      const response = await fetch('/api/dashboard/import', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Failed to import CSV.');
      }

      showAlert('success', `Successfully imported ${result.count} records!`);
      fetchData(); // Reload charts & KPIs
    } catch (err) {
      showAlert('error', err.message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = ''; // Reset file input
      }
    }
  };

  // Trigger CSV export download
  const handleExport = () => {
    window.open('/api/dashboard/export', '_blank');
    showAlert('success', 'CSV export started.');
  };

  // Re-seed original mock data
  const handleResetData = async () => {
    try {
      const response = await fetch('/api/dashboard/seed', { method: 'POST' });
      if (!response.ok) throw new Error('Failed to reset mock data.');
      showAlert('success', 'Reset dashboard to demo mock dataset.');
      fetchData();
    } catch (err) {
      showAlert('error', err.message);
    }
  };

  const showAlert = (type, message) => {
    setAlert({ type, message });
    setTimeout(() => {
      setAlert(null);
    }, 5000);
  };

  // Custom tooltips for Recharts
  const CustomTooltip = ({ active, payload, label, currency = true }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 border border-slate-700/80 p-3 rounded-lg shadow-xl text-xs backdrop-blur-md">
          <p className="text-slate-400 font-semibold mb-1">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="font-medium" style={{ color: entry.color || entry.fill }}>
              {entry.name}: {currency ? `$${entry.value.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="relative min-h-screen pb-16 overflow-x-hidden">
      {/* Background radial glow */}
      <div className="grid-glow" />

      {/* Header / Navbar */}
      <header className="sticky top-0 z-40 bg-slate-950/70 border-b border-slate-800/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-600/20 text-indigo-400 rounded-lg border border-indigo-500/30">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white">AuraMetrics</span>
              <span className="hidden sm:inline-block text-xs bg-slate-800 text-indigo-400 font-semibold px-2 py-0.5 rounded ml-2.5 border border-slate-700">BI Suite v1.0</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button 
              onClick={handleResetData}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-400 hover:text-white bg-slate-900/60 border border-slate-800 hover:border-slate-700 rounded-lg transition"
              title="Reset dataset to default demo sample"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset Demo Data</span>
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:text-white bg-slate-900 border border-slate-700/80 hover:border-slate-600 rounded-lg transition cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? 'Importing...' : 'Import CSV'}</span>
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
              accept=".csv" 
              className="hidden" 
            />
            <button 
              onClick={handleExport}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition shadow-md shadow-indigo-600/25"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Report</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        {/* Floating Notification Alerts */}
        {alert && (
          <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4.5 py-3.5 rounded-xl shadow-2xl border text-sm max-w-md transition-all duration-300 ${
            alert.type === 'success' 
              ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-300' 
              : 'bg-rose-950/80 border-rose-500/30 text-rose-300'
          }`}>
            {alert.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-400" />
            )}
            <span>{alert.message}</span>
          </div>
        )}

        {/* Loading and Error Overlays */}
        {error && (
          <div className="glass-panel p-6 border-rose-500/20 text-rose-300 mb-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-6 h-6 text-rose-400" />
              <div>
                <h4 className="font-semibold text-white">Connection Error</h4>
                <p className="text-xs text-rose-400/80 mt-0.5">{error}</p>
              </div>
            </div>
            <button 
              onClick={fetchData}
              className="px-4 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition border border-slate-700"
            >
              Retry Connection
            </button>
          </div>
        )}

        {/* Dashboard Title Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Executive BI Dashboard</h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">Real-time summaries of commercial sales, product categories, and transaction metrics.</p>
          </div>
          <div className="text-xs text-slate-400/80 self-start sm:self-center flex items-center gap-1.5 bg-slate-900/40 px-3 py-1.5 rounded-lg border border-slate-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Live Data Sync</span>
          </div>
        </div>

        {/* KPI Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 mb-8">
          
          {/* Card: Total Revenue */}
          <div className="glass-panel glass-panel-hover p-5 flex flex-col justify-between">
            <div className="flex items-start justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Revenue</span>
              <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/20">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl font-bold tracking-tight text-white">
                {loading ? '...' : `$${kpis.totalRevenue.toLocaleString()}`}
              </h3>
              <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1">
                <span>Aggregated sales amount</span>
              </p>
            </div>
          </div>

          {/* Card: Total Orders */}
          <div className="glass-panel glass-panel-hover p-5 flex flex-col justify-between">
            <div className="flex items-start justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Orders</span>
              <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg border border-emerald-500/20">
                <ShoppingCart className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl font-bold tracking-tight text-white">
                {loading ? '...' : kpis.totalOrders.toLocaleString()}
              </h3>
              <p className="text-xs text-slate-400 mt-1.5">
                Processed transactions
              </p>
            </div>
          </div>

          {/* Card: Average Order Value */}
          <div className="glass-panel glass-panel-hover p-5 flex flex-col justify-between">
            <div className="flex items-start justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Avg Order Value</span>
              <div className="p-2 bg-pink-500/10 text-pink-400 rounded-lg border border-pink-500/20">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl font-bold tracking-tight text-white">
                {loading ? '...' : `$${kpis.averageOrderValue.toLocaleString()}`}
              </h3>
              <p className="text-xs text-slate-400 mt-1.5">
                AOV per transaction
              </p>
            </div>
          </div>

          {/* Card: Active Customers */}
          <div className="glass-panel glass-panel-hover p-5 flex flex-col justify-between">
            <div className="flex items-start justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Customers</span>
              <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl font-bold tracking-tight text-white">
                {loading ? '...' : kpis.activeCustomers.toLocaleString()}
              </h3>
              <p className="text-xs text-slate-400 mt-1.5">
                Unique purchasing clients
              </p>
            </div>
          </div>

          {/* Card: Growth Percentage */}
          <div className="glass-panel glass-panel-hover p-5 flex flex-col justify-between">
            <div className="flex items-start justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Revenue Growth</span>
              <div className={`p-2 rounded-lg border ${
                kpis.growthPercentage >= 0 
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                  : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
              }`}>
                {kpis.growthPercentage >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
              </div>
            </div>
            <div className="mt-4">
              <h3 className={`text-2xl font-bold tracking-tight ${
                kpis.growthPercentage >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}>
                {loading ? '...' : `${kpis.growthPercentage >= 0 ? '+' : ''}${kpis.growthPercentage}%`}
              </h3>
              <p className="text-xs text-slate-400 mt-1.5">
                First vs second half period
              </p>
            </div>
          </div>

        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          
          {/* Chart 1: Revenue Over Time (Line Chart) */}
          <div className="glass-panel p-6 lg:col-span-2 flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-md font-bold text-white">Revenue Trend</h3>
                <p className="text-xs text-slate-400">Total daily sales volumes over the recorded timeline.</p>
              </div>
            </div>
            <div className="h-80 w-full">
              {loading ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">Loading charts...</div>
              ) : charts.revenueOverTime.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">No chart data found.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={charts.revenueOverTime} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <defs>
                      <linearGradient id="revenueGlow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis 
                      dataKey="date" 
                      stroke="rgba(255,255,255,0.4)" 
                      fontSize={10}
                      tickLine={false} 
                    />
                    <YAxis 
                      stroke="rgba(255,255,255,0.4)" 
                      fontSize={10} 
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(val) => `$${val}`}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Line 
                      type="monotone" 
                      dataKey="revenue" 
                      name="Daily Revenue"
                      stroke="#6366f1" 
                      strokeWidth={2.5}
                      dot={false}
                      activeDot={{ r: 6, stroke: '#6366f1', strokeWidth: 2, fill: '#fff' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Chart 2: Sales by Category (Pie Chart) */}
          <div className="glass-panel p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-md font-bold text-white">Sales by Category</h3>
              <p className="text-xs text-slate-400 mb-6">Percentage share of revenue by business category.</p>
            </div>
            
            <div className="h-56 relative flex items-center justify-center">
              {loading ? (
                <div className="text-xs text-slate-400">Loading charts...</div>
              ) : charts.salesByCategory.length === 0 ? (
                <div className="text-xs text-slate-400">No category distribution data.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={charts.salesByCategory}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {charts.salesByCategory.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Custom Legend to fit perfectly */}
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              {charts.salesByCategory.map((item, index) => (
                <div key={item.name} className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="text-slate-300 truncate" title={item.name}>{item.name}</span>
                  <span className="text-slate-400 font-semibold ml-auto">${item.value.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Bottom Row: Top Products & Quick Guide */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Chart 3: Top Products (Bar Chart) */}
          <div className="glass-panel p-6 lg:col-span-2">
            <div>
              <h3 className="text-md font-bold text-white">Top 5 Products</h3>
              <p className="text-xs text-slate-400 mb-6">Ranked products by total generated sales revenue.</p>
            </div>
            <div className="h-64 w-full">
              {loading ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">Loading charts...</div>
              ) : charts.topProducts.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">No product ranking data.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={charts.topProducts} layout="vertical" margin={{ top: 5, right: 15, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" horizontal={false} />
                    <XAxis 
                      type="number" 
                      stroke="rgba(255,255,255,0.4)" 
                      fontSize={10} 
                      tickLine={false}
                      tickFormatter={(val) => `$${val}`}
                    />
                    <YAxis 
                      dataKey="name" 
                      type="category" 
                      stroke="rgba(255,255,255,0.6)" 
                      fontSize={10} 
                      tickLine={false}
                      width={110}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="revenue" name="Product Revenue" radius={[0, 4, 4, 0]}>
                      {charts.topProducts.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Quick Upload Guide / Sample Reference Schema */}
          <div className="glass-panel p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-md font-bold text-white">Import Schema Guide</h3>
              <p className="text-xs text-slate-400 mt-1 mb-4">Want to test your own data? Upload a custom CSV containing the following columns:</p>
              
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-2 bg-slate-900/50 border border-slate-800 rounded-lg">
                  <span className="font-semibold text-indigo-300">OrderID</span>
                  <span className="text-slate-400">Text/ID string</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-slate-900/50 border border-slate-800 rounded-lg">
                  <span className="font-semibold text-indigo-300">Date</span>
                  <span className="text-slate-400">YYYY-MM-DD format</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-slate-900/50 border border-slate-800 rounded-lg">
                  <span className="font-semibold text-indigo-300">CustomerEmail</span>
                  <span className="text-slate-400">Unique user email</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-slate-900/50 border border-slate-800 rounded-lg">
                  <span className="font-semibold text-indigo-300">ProductName</span>
                  <span className="text-slate-400">Text name</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-slate-900/50 border border-slate-800 rounded-lg">
                  <span className="font-semibold text-indigo-300">Category</span>
                  <span className="text-slate-400">Department / Type</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-slate-900/50 border border-slate-800 rounded-lg">
                  <span className="font-semibold text-indigo-300">Price & Quantity</span>
                  <span className="text-slate-400">Numerical values</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center justify-between">
              <span className="text-[10px] text-slate-500">Zero database setup required</span>
              <button 
                onClick={handleExport}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 transition"
              >
                <span>Download Sample CSV</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>

      </main>
    </div>
  );
}
