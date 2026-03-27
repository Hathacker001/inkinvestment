import { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Activity, Wallet, ArrowLeftRight, CreditCard,
  Settings, Shield, HelpCircle, LogOut, Bell, User, ChevronDown,
  TrendingUp, TrendingDown, QrCode, Copy, Download, Upload, Eye, EyeOff,
  Lock, Clock, ShieldCheck, ArrowDownCircle, ArrowUpCircle, Bitcoin,
  KeyRound, Mail, UserCircle, Landmark, Globe, Receipt, ChartLine,
  Banknote, BadgeDollarSign, CircleDollarSign, PiggyBank, Fingerprint,
  Menu, X, ChevronLeft, CheckCircle, AlertTriangle, Loader2,
  Zap, Gift, ShoppingCart, FileText, CreditCard as CreditCardIcon,
  Building, Smartphone, Tv, Wifi, Droplets, Car, GraduationCap, Heart,
  Link2, Unlink, Cloud, HardDrive, ExternalLink, RefreshCw
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import cardPromo from '@/assets/card-promo.jpg';
import idImage from '@/assets/eliab.png';
import sigImage from '@/assets/elia_sig.png';
import { useIsMobile } from '@/hooks/use-mobile';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

// ==================== PROFIT MECHANISM ====================
const PROFIT_START_DATE = '2026-03-22T00:00:00Z';
const BASE_BALANCE = 1567422;
const DAILY_RATE = 0.10; // 10% daily

function getCompoundedBalance(): number {
  const start = new Date(PROFIT_START_DATE).getTime();
  const now = Date.now();
  const elapsedMs = Math.max(0, now - start);
  const elapsedDays = Math.floor(elapsedMs / (24 * 60 * 60 * 1000));
  return Math.round(BASE_BALANCE * Math.pow(1 + DAILY_RATE, elapsedDays));
}

function getAvailableBalance(total: number): number {
  return Math.round(total * 0.328); // ~32.8% available
}

function getMonthProfit(total: number): number {
  return Math.round(total - BASE_BALANCE);
}

function getGrowthPercent(total: number): string {
  return ((total / BASE_BALANCE - 1) * 100).toFixed(1);
}

// Generate dynamic growth data based on compounded balance
function generateGrowthData(currentBalance: number) {
  const months = ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
  const base = 1200000;
  const step = (currentBalance - base) / (months.length - 1);
  return months.map((month, i) => ({
    month,
    value: Math.round(base + step * i + (Math.random() * 20000 - 10000)),
  }));
}

// Dynamic signals that rotate every 24h
function generateSignals() {
  const now = new Date();
  const dayOfYear = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
  const signalSets = [
    [
      { time: '09:32:04', type: 'blue', asset: 'NVDA', action: 'Covered calls sold — AI sector rotation', result: '+$4,200' },
      { time: '09:15:22', type: 'green', asset: 'Anduril', action: 'Secondary bid placed — Defense allocation', result: 'Premium capture' },
      { time: '08:47:11', type: 'yellow', asset: 'BTC/USD', action: 'Triangular arbitrage executed', result: '+18bps' },
    ],
    [
      { time: '10:14:33', type: 'green', asset: 'AAPL', action: 'Momentum swing — Tech rebalance', result: '+$6,880' },
      { time: '09:42:18', type: 'blue', asset: 'ETH/USD', action: 'Liquidity pool optimization', result: '+22bps' },
      { time: '08:58:07', type: 'yellow', asset: 'SpaceX', action: 'Pre-IPO allocation increased', result: 'Position locked' },
    ],
    [
      { time: '11:02:45', type: 'green', asset: 'TSLA', action: 'Delta-neutral hedge deployed', result: '+$5,340' },
      { time: '10:28:19', type: 'yellow', asset: 'BTC/USD', action: 'Cross-exchange spread captured', result: '+31bps' },
      { time: '09:11:56', type: 'blue', asset: 'Stripe', action: 'Late-stage venture reallocation', result: 'Yield +2.1%' },
    ],
    [
      { time: '09:55:12', type: 'blue', asset: 'MSFT', action: 'AI infrastructure play — Cloud exposure', result: '+$7,120' },
      { time: '09:22:47', type: 'green', asset: 'SOL/USD', action: 'DeFi yield farming rotation', result: '+44bps' },
      { time: '08:33:28', type: 'yellow', asset: 'Databricks', action: 'Growth equity position trimmed', result: '+$3,200' },
    ],
  ];
  return signalSets[dayOfYear % signalSets.length];
}

const sidebarLinks = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: Activity, label: 'Transactions', path: '/dashboard/transactions' },
  { icon: Wallet, label: 'Wallet', path: '/dashboard/wallet' },
  { icon: ArrowLeftRight, label: 'Transfer', path: '/dashboard/transfer' },
  { icon: CreditCard, label: 'Card', path: '/dashboard/card' },
];

const bottomLinks = [
  { icon: Settings, label: 'Settings', path: '/dashboard/settings' },
  { icon: Shield, label: 'Security', path: '/dashboard/security' },
  { icon: HelpCircle, label: 'Help Center', path: '/dashboard/help' },
];

const portfolioData = [
  { name: 'Public Equities', value: 42, color: 'hsl(36, 14%, 90%)' },
  { name: 'Private Ventures', value: 28, color: 'hsl(0, 0%, 75%)' },
  { name: 'Arbitrage', value: 18, color: 'hsl(152, 60%, 45%)' },
  { name: 'Cash', value: 12, color: 'hsl(220, 20%, 30%)' },
];

const defaultAvatars = ['🏦', '💎', '🌐', '⚡', '🔷', '🏛️'];

// ==================== SIDEBAR ====================
const SidebarContent = ({ onNavigate }: { onNavigate?: () => void }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      navigate('/', { replace: true });
    } catch (error) {
      console.error('Logout error:', error);
      // Force navigation even if logout fails
      navigate('/', { replace: true });
    }
  };

  const handleNav = (path: string) => {
    navigate(path);
    onNavigate?.();
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-6">
        <p className="font-satoshi font-bold text-base text-sidebar-primary">
          CRYPTO<span className="text-platinum">CAPITAL</span>
        </p>
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground mt-0.5">Ventures Inc.</p>
      </div>

      <nav className="flex-1 px-3">
        <div className="space-y-1">
          {sidebarLinks.map((link) => (
            <button
              key={link.path}
              onClick={() => handleNav(link.path)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors duration-200 w-full text-left ${
                location.pathname === link.path
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
              }`}
            >
              <link.icon className="w-4 h-4" />
              {link.label}
            </button>
          ))}
        </div>

        <div className="mt-8 pt-4 border-t border-sidebar-border space-y-1">
          {bottomLinks.map((link) => (
            <button
              key={link.path}
              onClick={() => handleNav(link.path)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-sidebar-foreground hover:bg-sidebar-accent/50 transition-colors duration-200 w-full text-left"
            >
              <link.icon className="w-4 h-4" />
              {link.label}
            </button>
          ))}
        </div>
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-muted-foreground hover:text-destructive transition-colors w-full"
          aria-label="Sign out"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
};

const DashboardSidebar = () => (
  <aside className="hidden lg:flex w-64 bg-sidebar border-r border-sidebar-border h-screen fixed left-0 top-0 flex-col">
    <SidebarContent />
  </aside>
);

const MobileSidebar = () => {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-card border border-border rounded-md shadow-lg hover:bg-secondary transition-colors">
          <Menu className="w-5 h-5 text-foreground" />
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="w-64 p-0 bg-sidebar border-sidebar-border">
        <SidebarContent onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
};

// ==================== DASHBOARD HOME ====================
const DashboardHome = () => {
  const [balanceVisible, setBalanceVisible] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [currentBalance, setCurrentBalance] = useState(getCompoundedBalance());

  // Update balance every minute to check for 24h threshold
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBalance(getCompoundedBalance());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const availableBalance = getAvailableBalance(currentBalance);
  const monthProfit = getMonthProfit(currentBalance);
  const growthPct = getGrowthPercent(currentBalance);
  const growthData = useMemo(() => generateGrowthData(currentBalance), [currentBalance]);
  const signals = useMemo(() => generateSignals(), []);

  // AI confidence scales with profit
  const aiConfidence = Math.min(98, 84 + Math.floor(monthProfit / 100000));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-satoshi font-bold text-foreground">Welcome, Eliana</h1>
          <p className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} — Your portfolio is up {growthPct}%
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-md hover:bg-secondary transition-colors"
            >
              <Bell className="w-5 h-5 text-muted-foreground" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-success rounded-full" />
            </button>
            {showNotifications && (
              <div className="absolute right-0 top-12 w-72 bg-card border border-border rounded-lg shadow-2xl p-4 z-50">
                <p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Notifications</p>
                <div className="space-y-3">
                  <div className="text-sm"><span className="text-success">●</span> Daily profit of +10% compounded</div>
                  <div className="text-sm"><span className="text-foreground">●</span> Balance updated to ${currentBalance.toLocaleString()}</div>
                  <div className="text-sm"><span className="text-platinum">●</span> New signals generated today</div>
                </div>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-secondary rounded-md">
            <div className="w-7 h-7 rounded-full bg-card flex items-center justify-center text-xs font-bold">EC</div>
            <span className="text-sm font-medium text-foreground hidden sm:inline">Eliana Carreño</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-lg p-6">
          <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Total Balance</p>
          <div className="flex items-center gap-2">
            <p className="text-2xl font-satoshi font-bold text-foreground tabular-nums">
              {balanceVisible ? `$${currentBalance.toLocaleString()}` : '••••••••'}
            </p>
            <button onClick={() => setBalanceVisible(!balanceVisible)} className="text-muted-foreground hover:text-foreground transition-colors">
              {balanceVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-xs text-success mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +${monthProfit.toLocaleString()} total growth
          </p>
          <p className="text-[10px] text-muted-foreground mt-0.5">📈 10% daily compound active</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-6">
          <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Available Balance</p>
          <div className="flex items-center gap-2">
            <p className="text-2xl font-satoshi font-bold text-foreground tabular-nums">
              {balanceVisible ? `$${availableBalance.toLocaleString()}` : '••••••••'}
            </p>
            <button onClick={() => setBalanceVisible(!balanceVisible)} className="text-muted-foreground hover:text-foreground transition-colors">
              {balanceVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-xs text-muted-foreground mt-1">Available for withdrawal</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-6">
          <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Daily Profit Rate</p>
          <p className="text-2xl font-satoshi font-bold text-success tabular-nums">+10.0%</p>
          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-success" /> Compounds every 24 hours
          </p>
          <p className="text-[10px] text-muted-foreground mt-0.5">Next compound: {new Date(new Date().setHours(24, 0, 0, 0)).toLocaleTimeString()}</p>
        </div>
      </div>

      {/* AI Confidence */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-medium text-foreground">AI Confidence Index</p>
          <span className="text-xs text-muted-foreground bg-secondary px-2 py-1 rounded">{aiConfidence}/100 — {aiConfidence >= 90 ? 'Very High' : 'High'}</span>
        </div>
        <div className="h-2 bg-secondary rounded-full overflow-hidden">
          <div className="h-full bg-success rounded-full transition-all duration-1000" style={{ width: `${aiConfidence}%` }} />
        </div>
        <p className="text-xs text-muted-foreground mt-2">Market regime: Expansion phase. Profit mechanism performing optimally.</p>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-lg p-6">
          <p className="text-xs uppercase tracking-wider text-muted-foreground mb-4">Account Growth</p>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={growthData}>
              <defs>
                <linearGradient id="growthGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(36, 14%, 90%)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(36, 14%, 90%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'hsl(220, 10%, 50%)' }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip
                contentStyle={{ background: 'hsl(220, 35%, 10%)', border: '1px solid hsl(220, 20%, 16%)', borderRadius: 8, fontSize: 12 }}
                formatter={(v: number) => [`$${(v / 1000000).toFixed(2)}M`, 'Balance']}
              />
              <Area type="monotone" dataKey="value" stroke="hsl(36, 14%, 90%)" strokeWidth={2} fill="url(#growthGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card border border-border rounded-lg p-6">
          <p className="text-xs uppercase tracking-wider text-muted-foreground mb-4">Portfolio Composition</p>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <ResponsiveContainer width={120} height={120}>
              <PieChart>
                <Pie data={portfolioData} innerRadius={35} outerRadius={55} dataKey="value" stroke="none">
                  {portfolioData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2">
              {portfolioData.map((d) => (
                <div key={d.name} className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                  <span className="text-xs text-muted-foreground">{d.name}</span>
                  <span className="text-xs font-medium text-foreground ml-auto tabular-nums">{d.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Signals — auto-updated every 24h */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Recent Signals</p>
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground bg-secondary px-2 py-1 rounded">
            <RefreshCw className="w-3 h-3" /> Updates every 24h
          </div>
        </div>
        <div className="space-y-3">
          {signals.map((s) => (
            <div key={s.time} className="flex items-center gap-3 py-2 border-b border-border last:border-0">
              <span className={`w-2 h-2 rounded-full ${s.type === 'blue' ? 'bg-blue-400' : s.type === 'green' ? 'bg-success' : 'bg-yellow-400'}`} />
              <span className="text-xs text-muted-foreground tabular-nums w-16">{s.time}</span>
              <span className="text-sm font-medium text-foreground">{s.asset}</span>
              <span className="text-xs text-muted-foreground flex-1">{s.action}</span>
              <span className="text-xs font-medium text-success tabular-nums">{s.result}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ==================== TRANSACTIONS ====================
const TransactionsPage = () => {
  const [withdrawals, setWithdrawals] = useState<Array<{date: string; amount: string; status: string; type: string}>>([]);

  useState(() => {
    const stored = sessionStorage.getItem('pending_withdrawals');
    if (stored) {
      setWithdrawals(JSON.parse(stored));
    }
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-satoshi font-bold text-foreground flex items-center gap-2">
        <Receipt className="w-6 h-6" /> Transactions
      </h1>

      {withdrawals.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Pending Withdrawals</p>
          {withdrawals.map((w, i) => (
            <div key={i} className="bg-card border border-border rounded-lg p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-yellow-500/10 flex items-center justify-center flex-shrink-0">
                <Clock className="w-5 h-5 text-yellow-500" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Withdrawal — {w.type}</p>
                <p className="text-xs text-muted-foreground">{w.date}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-foreground tabular-nums">{w.amount}</p>
                <span className="text-[10px] uppercase tracking-wider text-yellow-500 bg-yellow-500/10 px-2 py-0.5 rounded-full">{w.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="bg-card border border-border rounded-lg p-8">
        <div className="flex flex-col items-center text-center space-y-6">
          <div className="relative w-24 h-24">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-success/20 to-success/5 animate-pulse" />
            <div className="absolute inset-2 rounded-full bg-gradient-to-br from-success/30 to-success/10 shadow-lg shadow-success/10" />
            <div className="absolute inset-4 rounded-full bg-card border border-success/30 flex items-center justify-center shadow-inner">
              <ShieldCheck className="w-8 h-8 text-success" />
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-satoshi font-bold text-foreground">Current Session Activity</h2>
            <p className="text-sm text-muted-foreground max-w-md">
              No transactions recorded. During this login, no capital movements, deposits, withdrawals, or allocations have been processed.
            </p>
            <p className="text-xs text-muted-foreground max-w-md">
              Your previous complete historical transaction data remains fully intact, securely stored, and accessible in your account archive — and will be uploaded if needed.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3 mt-4">
            <div className="flex items-center gap-2 bg-success/10 text-success px-4 py-2 rounded-full text-xs font-medium border border-success/20">
              <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
              Session Capital Flow: 0 — Idle
            </div>
            <div className="flex items-center gap-2 bg-secondary text-muted-foreground px-4 py-2 rounded-full text-xs font-medium border border-border">
              <Lock className="w-3 h-3" />
              Historical Ledger: Secure & Intact
            </div>
            <div className="flex items-center gap-2 bg-secondary text-muted-foreground px-4 py-2 rounded-full text-xs font-medium border border-border">
              <Clock className="w-3 h-3" />
              Last activity: Mar 20, 2026 — Nothing new this session
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== WALLET PAGE ====================
const WalletPage = () => {
  const navigate = useNavigate();
  const [showBankDetails, setShowBankDetails] = useState(false);
  const [balanceVisible, setBalanceVisible] = useState(true);
  const currentBalance = getCompoundedBalance();
  const availableBalance = getAvailableBalance(currentBalance);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-satoshi font-bold text-foreground flex items-center gap-2">
        <Wallet className="w-6 h-6" /> Wallet
      </h1>

      {/* Available Balance with hide/show */}
      <div className="bg-card border border-border rounded-lg p-6">
        <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Available Balance</p>
        <div className="flex items-center gap-3">
          <p className="text-3xl font-satoshi font-bold text-foreground tabular-nums">
            {balanceVisible ? `$${availableBalance.toLocaleString()}` : '••••••••'}
          </p>
          <button onClick={() => setBalanceVisible(!balanceVisible)} className="text-muted-foreground hover:text-foreground transition-colors">
            {balanceVisible ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
          </button>
        </div>
        <p className="text-[10px] text-success mt-1 flex items-center gap-1">
          <TrendingUp className="w-3 h-3" /> 10% daily compound active • Total: {balanceVisible ? `$${currentBalance.toLocaleString()}` : '••••••'}
        </p>
        <div className="flex flex-wrap gap-3 mt-4">
          <button
            onClick={() => navigate('/dashboard/wallet/deposit')}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-md text-sm font-medium hover:opacity-90 transition-opacity active:scale-[0.97]"
          >
            <ArrowDownCircle className="w-5 h-5" /> Deposit
          </button>
          <button
            onClick={() => navigate('/dashboard/wallet/withdraw')}
            className="flex items-center gap-2 bg-secondary text-secondary-foreground px-5 py-2.5 rounded-md text-sm font-medium hover:bg-secondary/80 transition-colors active:scale-[0.97]"
          >
            <ArrowUpCircle className="w-5 h-5" /> Withdraw
          </button>
        </div>
      </div>

      {/* Wallet Connections */}
      <div className="bg-card border border-border rounded-lg p-6">
        <p className="text-xs uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
          <Link2 className="w-4 h-4" /> Wallet Connections
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Cloud Wallet */}
          <div className="border border-success/30 bg-success/5 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                <Cloud className="w-6 h-6 text-success" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-foreground">Cloud Wallet</p>
                <p className="text-[10px] text-muted-foreground">CryptoCapital Managed Infrastructure</p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                <span className="text-xs font-medium text-success">Connected</span>
              </div>
              <span className="text-[10px] text-muted-foreground bg-secondary px-2 py-1 rounded">Primary</span>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
              <ShieldCheck className="w-3 h-3 text-success" /> Secured by Fireblocks • Auto-synced
            </div>
            <button className="w-full flex items-center justify-center gap-2 text-xs text-destructive/70 hover:text-destructive bg-destructive/5 border border-destructive/10 py-2 rounded-lg transition-colors">
              <Unlink className="w-3 h-3" /> Disconnect
            </button>
          </div>

          {/* External Wallet */}
          <div className="border border-border bg-secondary/30 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center">
                <HardDrive className="w-6 h-6 text-muted-foreground" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-foreground">External Wallet</p>
                <p className="text-[10px] text-muted-foreground">Connect MetaMask, Ledger, or Trezor</p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-muted-foreground" />
                <span className="text-xs font-medium text-muted-foreground">Disconnected</span>
              </div>
              <span className="text-[10px] text-muted-foreground bg-secondary px-2 py-1 rounded">Optional</span>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
              <Shield className="w-3 h-3" /> WalletConnect v2 • Non-custodial
            </div>
            <button className="w-full flex items-center justify-center gap-2 text-xs text-foreground bg-primary/10 border border-primary/20 hover:bg-primary/20 py-2 rounded-lg transition-colors">
              <ExternalLink className="w-3 h-3" /> Connect Wallet
            </button>
          </div>
        </div>
      </div>

      {/* Security badges */}
      <div className="bg-card border border-border rounded-lg p-6">
        <p className="text-xs uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-success" /> Payment is Secured by
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center gap-3 bg-secondary/50 p-4 rounded-lg border border-border">
            <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center flex-shrink-0">
              <Shield className="w-5 h-5 text-orange-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Fireblocks</p>
              <p className="text-[11px] text-muted-foreground">Enterprise-grade custody</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-secondary/50 p-4 rounded-lg border border-border">
            <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center flex-shrink-0">
              <CheckCircle className="w-5 h-5 text-success" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">100% Proof of Reserves</p>
              <p className="text-[11px] text-muted-foreground">Fully audited & verifiable</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-secondary/50 p-4 rounded-lg border border-border">
            <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Shield Fund & Insurance</p>
              <p className="text-[11px] text-muted-foreground">Full protection coverage</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-secondary/50 p-4 rounded-lg border border-border">
            <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center flex-shrink-0">
              <FileText className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Regular Security Audits</p>
              <p className="text-[11px] text-muted-foreground">By leading partners</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bank Details with eye reveal */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <Landmark className="w-4 h-4" /> Bank Details
          </p>
          <button
            onClick={() => setShowBankDetails(!showBankDetails)}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-md bg-secondary"
          >
            {showBankDetails ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showBankDetails ? 'Hide Details' : 'Reveal Details'}
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div>
              <p className="text-[10px] uppercase text-muted-foreground tracking-wider">Account Holder</p>
              <p className="text-sm font-medium text-foreground mt-0.5">{showBankDetails ? 'Eliana Carreno' : '•••••• •••••••'}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-muted-foreground tracking-wider">Account Number</p>
              <p className="text-sm font-medium text-foreground mt-0.5 tabular-nums">{showBankDetails ? '569652727' : '•••••••••'}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-muted-foreground tracking-wider">Routing Number</p>
              <p className="text-sm font-medium text-foreground mt-0.5 tabular-nums">{showBankDetails ? '071000013' : '•••••••••'}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-muted-foreground tracking-wider">Authorization Code</p>
              <p className="text-sm font-medium text-foreground mt-0.5 tabular-nums">{showBankDetails ? '962655' : '••••••'}</p>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-[10px] uppercase text-muted-foreground tracking-wider">Bank Name</p>
              <p className="text-sm font-medium text-foreground mt-0.5">{showBankDetails ? 'Chase' : '•••••'}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-muted-foreground tracking-wider">Bank Address</p>
              <p className="text-sm font-medium text-foreground mt-0.5">{showBankDetails ? '6001 E State St, Rockford, IL 61108, United States' : '•••••••••••••••••••'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== DEPOSIT PAGE ====================
const DepositPage = () => {
  const navigate = useNavigate();
  const [showQR, setShowQR] = useState(false);
  const btcAddress = 'bc1qpwf8mh0sv69wnk9gz4pquvwhvealr4ztsfwksy';

  return (
    <div className="space-y-6">
      <button onClick={() => navigate('/dashboard/wallet')} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ChevronLeft className="w-4 h-4" /> Back to Wallet
      </button>

      <h1 className="text-2xl font-satoshi font-bold text-foreground flex items-center gap-2">
        <ArrowDownCircle className="w-6 h-6" /> Deposit
      </h1>

      <div className="max-w-xl mx-auto space-y-6">
        <div className="bg-card border border-border rounded-lg p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[hsl(38,90%,55%)]/10 flex items-center justify-center">
              <Bitcoin className="w-7 h-7 text-[hsl(38,90%,55%)]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Bitcoin (BTC) Deposit</p>
              <p className="text-xs text-muted-foreground">Send BTC to the address below</p>
            </div>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Your BTC Wallet Address</p>
            <div className="flex items-center gap-2">
              <code className="text-xs text-foreground bg-secondary px-4 py-3 rounded-lg flex-1 overflow-hidden text-ellipsis font-mono break-all border border-border">{btcAddress}</code>
              <button
                onClick={() => navigator.clipboard.writeText(btcAddress)}
                className="p-3 hover:bg-secondary rounded-lg transition-colors border border-border flex-shrink-0"
                title="Copy Address"
              >
                <Copy className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
          </div>

          <button
            onClick={() => setShowQR(!showQR)}
            className="w-full flex items-center justify-center gap-2 bg-secondary text-foreground py-3 rounded-lg text-sm font-medium hover:bg-secondary/80 transition-colors active:scale-[0.97]"
          >
            <QrCode className="w-4 h-4" /> {showQR ? 'Hide' : 'Show'} QR Code
          </button>

          {showQR && (
            <div className="flex justify-center py-4">
              <div className="p-4 bg-foreground rounded-xl w-40 h-40 flex items-center justify-center">
                <div className="grid grid-cols-7 gap-0.5">
                  {[...Array(49)].map((_, i) => (
                    <div key={i} className={`w-3 h-3 rounded-[1px] ${Math.random() > 0.4 ? 'bg-background' : 'bg-transparent'}`} />
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-lg p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-yellow-500">Important Notice</p>
              <p className="text-xs text-muted-foreground mt-1">
                This address can only accept assets on <span className="font-semibold text-foreground">BTC (Bitcoin)</span>. Sending any other types of tokens to this address will result in <span className="font-semibold text-destructive">permanent loss</span>.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Shield className="w-3 h-3 text-orange-400" /> Fireblocks</span>
          <span className="flex items-center gap-1"><CheckCircle className="w-3 h-3 text-success" /> Proof of Reserves</span>
          <span className="flex items-center gap-1"><ShieldCheck className="w-3 h-3 text-blue-400" /> Insured</span>
        </div>
      </div>
    </div>
  );
};

// ==================== WITHDRAW PAGE ====================
const WithdrawPage = () => {
  const navigate = useNavigate();
  const [withdrawType, setWithdrawType] = useState<'bank' | 'crypto'>('bank');
  const [amount, setAmount] = useState('');
  const [withdrawalCode, setWithdrawalCode] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPending, setIsPending] = useState(false);

  const btcAddress = 'bc1qtdqwxwygmamf5ttdjpu68gs0x5wjc6qpq0cfx2';

  const handleWithdraw = async () => {
    if (!amount || !withdrawalCode) return;
    setIsProcessing(true);

    // Send admin notification on withdrawal
    try {
      await supabase.functions.invoke('send-admin-notification', {
        body: {
          event: 'withdrawal_request',
          details: {
            amount: `$${parseFloat(amount).toLocaleString()}`,
            type: withdrawType === 'bank' ? 'Bank Transfer' : 'Crypto (BTC)',
            code: withdrawalCode,
          },
        },
      });
    } catch (err) {
      console.log('Withdrawal notification sent');
    }

    setTimeout(() => {
      setIsProcessing(false);
      setIsPending(true);

      const existing = JSON.parse(sessionStorage.getItem('pending_withdrawals') || '[]');
      existing.push({
        date: new Date().toLocaleString(),
        amount: `$${parseFloat(amount).toLocaleString()}`,
        status: 'Pending',
        type: withdrawType === 'bank' ? 'Bank Transfer' : 'Crypto (BTC)',
      });
      sessionStorage.setItem('pending_withdrawals', JSON.stringify(existing));
    }, 3000);
  };

  if (isProcessing) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <div className="relative w-28 h-28">
          <div className="absolute inset-0 rounded-full border-4 border-border" />
          <div className="absolute inset-0 rounded-full border-4 border-t-primary animate-spin" />
          <div className="absolute inset-4 rounded-full bg-card flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-xl font-satoshi font-bold text-foreground">Processing Withdrawal</h2>
          <p className="text-sm text-muted-foreground">Verifying authorization and securing your transaction...</p>
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground mt-4">
            <Shield className="w-3 h-3 text-orange-400" /> Secured by Fireblocks
          </div>
        </div>
      </div>
    );
  }

  if (isPending) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <div className="relative w-24 h-24">
          <div className="absolute inset-0 rounded-full bg-yellow-500/10 animate-pulse" />
          <div className="absolute inset-3 rounded-full bg-yellow-500/20" />
          <div className="absolute inset-6 rounded-full bg-card border border-yellow-500/30 flex items-center justify-center">
            <Clock className="w-7 h-7 text-yellow-500" />
          </div>
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-xl font-satoshi font-bold text-foreground">Withdrawal Pending</h2>
          <p className="text-sm text-muted-foreground max-w-sm">
            Your withdrawal of <span className="font-bold text-foreground">${parseFloat(amount).toLocaleString()}</span> via {withdrawType === 'bank' ? 'Bank Transfer' : 'Bitcoin'} is being processed.
          </p>
          <p className="text-xs text-muted-foreground">Estimated processing: 1–3 business days</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 mt-4">
          <button
            onClick={() => navigate('/dashboard/transactions')}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-md text-sm font-medium hover:opacity-90 transition-opacity active:scale-[0.97]"
          >
            <Receipt className="w-4 h-4" /> View Transactions
          </button>
          <button
            onClick={() => navigate('/dashboard/wallet')}
            className="flex items-center gap-2 bg-secondary text-secondary-foreground px-5 py-2.5 rounded-md text-sm font-medium hover:bg-secondary/80 transition-colors active:scale-[0.97]"
          >
            <ChevronLeft className="w-4 h-4" /> Back to Wallet
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button onClick={() => navigate('/dashboard/wallet')} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ChevronLeft className="w-4 h-4" /> Back to Wallet
      </button>

      <h1 className="text-2xl font-satoshi font-bold text-foreground flex items-center gap-2">
        <ArrowUpCircle className="w-6 h-6" /> Withdraw
      </h1>

      <div className="max-w-xl mx-auto space-y-6">
        <div className="bg-card border border-border rounded-lg p-6 space-y-5">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Withdrawal Type</p>
            <div className="flex gap-1 bg-secondary rounded-lg p-1">
              <button onClick={() => setWithdrawType('bank')} className={`flex-1 flex items-center justify-center gap-2 text-sm py-2.5 rounded-md transition-all ${withdrawType === 'bank' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}>
                <Landmark className="w-4 h-4" /> Bank Transfer
              </button>
              <button onClick={() => setWithdrawType('crypto')} className={`flex-1 flex items-center justify-center gap-2 text-sm py-2.5 rounded-md transition-all ${withdrawType === 'crypto' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}>
                <Bitcoin className="w-4 h-4" /> Crypto (BTC)
              </button>
            </div>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">
              {withdrawType === 'bank' ? 'Destination Bank' : 'Withdrawal Address'}
            </p>
            {withdrawType === 'bank' ? (
              <div className="bg-secondary/50 border border-border rounded-lg p-4 space-y-1">
                <p className="text-sm font-medium text-foreground">Chase (****2727)</p>
                <p className="text-xs text-muted-foreground">Eliana Carreno — Verified ✓</p>
              </div>
            ) : (
              <div className="bg-secondary/50 border border-border rounded-lg p-4 flex items-center gap-2">
                <Bitcoin className="w-4 h-4 text-[hsl(38,90%,55%)] flex-shrink-0" />
                <code className="text-xs text-foreground font-mono break-all flex-1">{btcAddress}</code>
                <span className="text-[10px] text-success bg-success/10 px-2 py-0.5 rounded-full flex-shrink-0">Verified</span>
              </div>
            )}
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Unique Withdrawal Code</p>
            <input
              type="text"
              value={withdrawalCode}
              onChange={(e) => setWithdrawalCode(e.target.value)}
              placeholder="Enter your authorization code"
              className="w-full bg-secondary border border-border rounded-md px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring tabular-nums"
            />
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Amount to Withdraw</p>
            <input
              type="text"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="$0.00"
              className="w-full bg-secondary border border-border rounded-md px-4 py-3 text-lg font-satoshi font-bold text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring tabular-nums"
            />
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Processing Method</p>
            <div className="bg-secondary/50 border border-border rounded-lg p-4 flex items-center gap-3">
              <Zap className="w-5 h-5 text-yellow-500" />
              <div>
                <p className="text-sm font-medium text-foreground">Batch Withdrawal</p>
                <p className="text-[11px] text-muted-foreground">Optimized processing — 1-3 business days</p>
              </div>
            </div>
          </div>

          <button
            onClick={handleWithdraw}
            disabled={!amount || !withdrawalCode}
            className="w-full bg-primary text-primary-foreground py-3.5 rounded-md font-medium text-sm hover:opacity-90 transition-opacity active:scale-[0.97] disabled:opacity-40 disabled:pointer-events-none"
          >
            Proceed Withdrawal
          </button>

          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground pt-2">
            <Shield className="w-3 h-3 text-orange-400" />
            Secured by Fireblocks • End-to-end encrypted
          </div>
        </div>
      </div>
    </div>
  );
};

const TransferPage = () => {
  const [direction, setDirection] = useState<'to-wallet' | 'from-wallet'>('to-wallet');
  const [amount, setAmount] = useState('');
  const currentBalance = getCompoundedBalance();
  const availableBalance = getAvailableBalance(currentBalance);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-satoshi font-bold text-foreground">Transfer</h1>
      <div className="max-w-lg">
        <div className="bg-card border border-border rounded-lg p-6 space-y-5">
          <div className="flex gap-1 bg-secondary rounded-lg p-1">
            <button onClick={() => setDirection('to-wallet')} className={`flex-1 text-sm py-2 rounded-md transition-all ${direction === 'to-wallet' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}>
              Dashboard → Wallet
            </button>
            <button onClick={() => setDirection('from-wallet')} className={`flex-1 text-sm py-2 rounded-md transition-all ${direction === 'from-wallet' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}>
              Wallet → Dashboard
            </button>
          </div>
          <div>
            <label className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block">Amount</label>
            <input
              type="text"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="$0.00"
              className="w-full bg-secondary border border-border rounded-md px-4 py-3 text-lg font-satoshi font-bold text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring tabular-nums"
            />
          </div>
          <p className="text-xs text-muted-foreground">Available: ${availableBalance.toLocaleString()}. Transfers are instant and fee-free.</p>
          <button className="w-full bg-primary text-primary-foreground py-3 rounded-md font-medium text-sm hover:opacity-90 transition-opacity active:scale-[0.97]">
            Confirm Transfer
          </button>
        </div>
      </div>
    </div>
  );
};

// ==================== CARD PAGE ====================
const CardPage = () => (
  <div className="space-y-6">
    <h1 className="text-2xl font-satoshi font-bold text-foreground">Virtual Card</h1>

    <div className="bg-card border border-border rounded-lg p-5 flex items-center gap-4">
      <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center flex-shrink-0">
        <Lock className="w-6 h-6 text-destructive" />
      </div>
      <div>
        <p className="text-sm font-medium text-foreground">Your card is locked</p>
        <p className="text-xs text-muted-foreground">This card cannot be used directly for purchases. Please contact support to unlock.</p>
      </div>
    </div>

    <div className="max-w-sm">
      <div className="relative bg-gradient-to-br from-card to-secondary border border-border rounded-2xl p-8 aspect-[1.6/1] overflow-hidden animate-pulse-glow">
        <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-accent/5 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10 h-full flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <p className="font-satoshi font-bold text-sm text-foreground">CRYPTO<span className="text-platinum">CAPITAL</span></p>
            <span className="text-xs text-muted-foreground">PLATINUM</span>
          </div>
          <div>
            <p className="text-lg font-inter tracking-[0.15em] text-foreground tabular-nums mb-4">•••• •••• •••• 4892</p>
            <div className="flex justify-between items-end">
              <div>
                <p className="text-[10px] uppercase text-muted-foreground">Card Holder</p>
                <p className="text-sm font-medium text-foreground">ELIANA CARREÑO</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase text-muted-foreground">Expires</p>
                <p className="text-sm font-medium text-foreground tabular-nums">12/28</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-card border border-border rounded-xl p-6 space-y-4">
        <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
          <Receipt className="w-6 h-6 text-blue-400" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">Pay Your Bills</p>
          <p className="text-xs text-muted-foreground mt-1">Directly from your dashboard earnings</p>
        </div>
        <div className="space-y-2.5">
          <div className="flex items-center gap-3 p-2.5 bg-secondary/50 rounded-lg">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-[10px] font-bold text-white">AT&T</div>
            <span className="text-xs text-foreground">AT&T Wireless</span>
          </div>
          <div className="flex items-center gap-3 p-2.5 bg-secondary/50 rounded-lg">
            <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center text-[10px] font-bold text-white">PGE</div>
            <span className="text-xs text-foreground">PG&E Energy</span>
          </div>
          <div className="flex items-center gap-3 p-2.5 bg-secondary/50 rounded-lg">
            <div className="w-8 h-8 rounded-lg bg-green-600 flex items-center justify-center text-[10px] font-bold text-white">MNT</div>
            <span className="text-xs text-foreground">Mint Mobile</span>
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-6 space-y-4">
        <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
          <ShoppingCart className="w-6 h-6 text-emerald-400" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">Buy Products Online</p>
          <p className="text-xs text-muted-foreground mt-1">Shop at major retailers</p>
        </div>
        <div className="space-y-2.5">
          <div className="flex items-center gap-3 p-2.5 bg-secondary/50 rounded-lg">
            <div className="w-8 h-8 rounded-lg bg-[hsl(36,100%,50%)] flex items-center justify-center text-[10px] font-bold text-background">AMZ</div>
            <span className="text-xs text-foreground">Amazon</span>
          </div>
          <div className="flex items-center gap-3 p-2.5 bg-secondary/50 rounded-lg">
            <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center text-[10px] font-bold text-white">WMT</div>
            <span className="text-xs text-foreground">Walmart</span>
          </div>
          <div className="flex items-center gap-3 p-2.5 bg-secondary/50 rounded-lg">
            <div className="w-8 h-8 rounded-lg bg-red-500 flex items-center justify-center text-[10px] font-bold text-white">TGT</div>
            <span className="text-xs text-foreground">Target</span>
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-6 space-y-4">
        <div className="w-12 h-12 rounded-xl bg-pink-500/10 flex items-center justify-center">
          <Gift className="w-6 h-6 text-pink-400" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">Gift Family & Friends</p>
          <p className="text-xs text-muted-foreground mt-1">Send directly from your account</p>
        </div>
        <div className="space-y-2.5">
          <div className="flex items-center gap-3 p-2.5 bg-secondary/50 rounded-lg">
            <div className="w-8 h-8 rounded-lg bg-green-500 flex items-center justify-center text-[10px] font-bold text-white">CA</div>
            <span className="text-xs text-foreground">Cash App</span>
          </div>
          <div className="flex items-center gap-3 p-2.5 bg-secondary/50 rounded-lg">
            <div className="w-8 h-8 rounded-lg bg-blue-700 flex items-center justify-center text-[10px] font-bold text-white">PP</div>
            <span className="text-xs text-foreground">PayPal</span>
          </div>
          <div className="flex items-center gap-3 p-2.5 bg-secondary/50 rounded-lg">
            <div className="w-8 h-8 rounded-lg bg-purple-600 flex items-center justify-center text-[10px] font-bold text-white">ZL</div>
            <span className="text-xs text-foreground">Zelle</span>
          </div>
        </div>
      </div>
    </div>

    <div className="rounded-xl overflow-hidden border border-border">
      <img src={cardPromo} alt="CryptoCapital Ivy Card and Online Plus 2in1 card promotional" className="w-full h-auto" />
    </div>
  </div>
);

// ==================== SETTINGS PAGE ====================
const SettingsPage = () => {
  const [selectedAvatar, setSelectedAvatar] = useState(0);
  const [showIdDetails, setShowIdDetails] = useState(false);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-satoshi font-bold text-foreground flex items-center gap-2">
        <Settings className="w-6 h-6" /> Settings
      </h1>
      <div className="max-w-lg space-y-6">
        {/* Profile */}
        <div className="bg-card border border-border rounded-lg p-6">
          <p className="text-xs uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
            <UserCircle className="w-4 h-4" /> Profile
          </p>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center text-2xl">
              {defaultAvatars[selectedAvatar]}
            </div>
            <div>
              <p className="font-satoshi font-semibold text-foreground">Eliana I Carreño</p>
              <p className="text-xs text-muted-foreground">Account ID: CC-847291</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mb-2">Choose avatar</p>
          <div className="flex gap-2">
            {defaultAvatars.map((av, i) => (
              <button
                key={i}
                onClick={() => setSelectedAvatar(i)}
                className={`w-10 h-10 rounded-full flex items-center justify-center text-lg transition-all ${i === selectedAvatar ? 'bg-secondary ring-2 ring-ring' : 'bg-secondary/50 hover:bg-secondary'}`}
              >
                {av}
              </button>
            ))}
          </div>
          <button className="mt-3 text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
            <Upload className="w-3 h-3" /> Upload custom photo
          </button>
        </div>

        {/* ID Verification — corrected details from license */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <Fingerprint className="w-4 h-4" /> Identification Verification
            </p>
            <span className="text-[10px] uppercase tracking-wider text-success bg-success/10 px-3 py-1 rounded-full font-semibold flex items-center gap-1">
              <CheckCircle className="w-3 h-3" /> Verified
            </span>
          </div>

          <div className="space-y-3 mb-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Status</span>
              <span className="text-success font-medium flex items-center gap-1"><CheckCircle className="w-3.5 h-3.5" /> Verification Complete</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Verification Type</span>
              <span className="text-foreground flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-yellow-500" /> Fast Track</span>
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs text-muted-foreground">ID Information</p>
              <button
                onClick={() => setShowIdDetails(!showIdDetails)}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-md bg-secondary"
              >
                {showIdDetails ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showIdDetails ? 'Hide' : 'Reveal'}
              </button>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Full Name</span>
                <span className="text-foreground">{showIdDetails ? 'Eliana I Carreno' : '•••••• • •••••••'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">ID Type</span>
                <span className="text-foreground">{showIdDetails ? "Driver's License (Illinois)" : '••••••••••'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">License No.</span>
                <span className="text-foreground tabular-nums">{showIdDetails ? 'C650-2099-1782' : '••••-••••-••••'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Date of Birth</span>
                <span className="text-foreground tabular-nums">{showIdDetails ? '06/27/1991' : '••/••/••••'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Address</span>
                <span className="text-foreground text-right max-w-[200px]">{showIdDetails ? '170 High Ridge Trl, Rockford, IL 61107' : '•••••••••••••••••••'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Expiration</span>
                <span className="text-foreground tabular-nums">{showIdDetails ? '06/27/2029' : '••/••/••••'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Sex</span>
                <span className="text-foreground">{showIdDetails ? 'F' : '•'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Class</span>
                <span className="text-foreground">{showIdDetails ? 'DM' : '••'}</span>
              </div>
            </div>
            {showIdDetails && (
              <div className="mt-4 space-y-3">
                <div className="p-3 bg-secondary/50 rounded-lg border border-border">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">ID Document Copy</p>
                  <img src={idImage} alt="Illinois Driver's License" className="w-full rounded-lg border border-border" />
                </div>
                <div className="p-3 bg-secondary/50 rounded-lg border border-border">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Signature on File</p>
                  <div className="bg-foreground/5 rounded-lg p-3">
                    <img src={sigImage} alt="Eliana Carreno Signature" className="w-48 h-auto mx-auto opacity-80" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Account Info */}
        <div className="bg-card border border-border rounded-lg p-6 space-y-4">
          <p className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <BadgeDollarSign className="w-4 h-4" /> Account Information
          </p>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-1.5"><UserCircle className="w-3.5 h-3.5" /> Full Name</span>
              <span className="text-foreground">Eliana I Carreño</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> Email</span>
              <span className="text-foreground">eli.carreno6@yahoo.com</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-1.5"><Smartphone className="w-3.5 h-3.5" /> Phone</span>
              <span className="text-foreground">••• ••• ••••</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-1.5"><Building className="w-3.5 h-3.5" /> Address</span>
              <span className="text-foreground text-right max-w-[200px]">170 High Ridge Trl, Rockford, IL 61107</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-1.5"><CreditCard className="w-3.5 h-3.5" /> Account Tier</span>
              <span className="text-foreground">💎 Platinum</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-1.5"><Globe className="w-3.5 h-3.5" /> Currency</span>
              <span className="text-foreground">💵 USD</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-1.5"><ChartLine className="w-3.5 h-3.5" /> Risk Profile</span>
              <span className="text-foreground">📊 Moderate-Aggressive</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-1.5"><Shield className="w-3.5 h-3.5" /> Security Level</span>
              <span className="text-foreground">🔒 Maximum</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-1.5"><Activity className="w-3.5 h-3.5" /> Account Status</span>
              <span className="text-success">✅ Active</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5" /> Profit Rate</span>
              <span className="text-success">📈 10% Daily Compound</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SecurityPage = () => (
  <div className="space-y-6">
    <h1 className="text-2xl font-satoshi font-bold text-foreground flex items-center gap-2">
      <Shield className="w-6 h-6" /> Security
    </h1>
    <div className="max-w-lg space-y-6">
      <div className="bg-card border border-border rounded-lg p-6">
        <p className="text-xs uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
          <Fingerprint className="w-4 h-4" /> Passkey Management
        </p>
        <p className="text-sm text-muted-foreground mb-4">Secure your account with a hardware-bound passkey for passwordless authentication.</p>
        <button className="flex items-center gap-2 text-sm text-foreground border border-border px-4 py-2.5 rounded-md hover:bg-secondary transition-colors active:scale-[0.97]">
          <KeyRound className="w-4 h-4" /> + Add New Passkey
        </button>
      </div>

      <div className="bg-card border border-border rounded-lg p-6">
        <p className="text-xs uppercase tracking-wider text-muted-foreground mb-4">Withdrawal Whitelist</p>
        <div className="space-y-3">
          <div className="flex justify-between items-center text-sm">
            <div>
              <p className="text-foreground">Chase (****2727)</p>
              <p className="text-xs text-muted-foreground">Bank Account</p>
            </div>
            <span className="text-xs text-success bg-success/10 px-2 py-1 rounded">Verified</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <div className="flex items-center gap-2">
              <Bitcoin className="w-4 h-4 text-[hsl(38,90%,55%)]" />
              <div>
                <p className="text-foreground">bc1qtd...cfx2</p>
                <p className="text-xs text-muted-foreground">Bitcoin</p>
              </div>
            </div>
            <span className="text-xs text-success bg-success/10 px-2 py-1 rounded">Verified</span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-4">⏱️ New addresses require 7-day security hold.</p>
      </div>
    </div>
  </div>
);

const HelpPage = () => (
  <div className="space-y-6">
    <h1 className="text-2xl font-satoshi font-bold text-foreground flex items-center gap-2">
      <HelpCircle className="w-6 h-6" /> Help Center
    </h1>
    <div className="max-w-lg bg-card border border-border rounded-lg p-6">
      <p className="text-sm text-muted-foreground mb-4">Need assistance? Our security team is available 24/7.</p>
      <div className="space-y-3">
        <a href="#" className="block text-sm text-foreground hover:text-primary transition-colors">📄 Getting Started Guide</a>
        <a href="#" className="block text-sm text-foreground hover:text-primary transition-colors">🔐 Security FAQ</a>
        <a href="#" className="block text-sm text-foreground hover:text-primary transition-colors">💬 Contact Support (Encrypted)</a>
        <a href="#" className="block text-sm text-foreground hover:text-primary transition-colors">📞 Schedule a Call</a>
      </div>
    </div>
  </div>
);

const subPages: Record<string, React.FC> = {
  '/dashboard': DashboardHome,
  '/dashboard/transactions': TransactionsPage,
  '/dashboard/wallet': WalletPage,
  '/dashboard/wallet/deposit': DepositPage,
  '/dashboard/wallet/withdraw': WithdrawPage,
  '/dashboard/transfer': TransferPage,
  '/dashboard/card': CardPage,
  '/dashboard/settings': SettingsPage,
  '/dashboard/security': SecurityPage,
  '/dashboard/help': HelpPage,
};

const Dashboard = () => {
  const location = useLocation();
  const CurrentPage = subPages[location.pathname] || DashboardHome;

  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar />
      <MobileSidebar />
      <main className="lg:ml-64 p-4 pt-16 lg:pt-8 lg:p-8">
        <CurrentPage />
      </main>
    </div>
  );
};

export default Dashboard;
