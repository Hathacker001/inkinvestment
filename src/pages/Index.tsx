import { Link } from 'react-router-dom';
import { Shield, Lock, Eye, Award } from 'lucide-react';
import { RevealSection } from '@/hooks/useScrollReveal';

const Navbar = () => (
  <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
    <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
      <Link to="/" className="font-satoshi font-bold text-lg tracking-tight text-foreground">
        CRYPTO<span className="text-platinum">CAPITAL</span>
      </Link>
      <div className="hidden md:flex items-center gap-8">
        <a href="#about" className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-300">About</a>
        <a href="#framework" className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-300">AI Framework</a>
        <a href="#performance" className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-300">Performance</a>
        <Link to="/login" className="text-sm font-medium text-primary-foreground bg-primary px-5 py-2 rounded-md hover:opacity-90 transition-opacity duration-300 active:scale-[0.97]">
          Client Login
        </Link>
      </div>
      <Link to="/login" className="md:hidden text-sm font-medium text-primary-foreground bg-primary px-4 py-2 rounded-md">
        Login
      </Link>
    </div>
  </nav>
);

const Hero = () => (
  <section className="min-h-screen flex items-center justify-center relative overflow-hidden pt-16">
    {/* Background elements */}
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-secondary/30 blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-secondary/20 blur-[100px]" />
    </div>
    
    <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
      <div className="animate-fade-up">
        <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground mb-6 font-inter">Institutional-Grade Digital Asset Management</p>
        <h1 className="text-5xl md:text-7xl font-bold leading-[0.95] mb-8 text-foreground">
          Alpha without bias.
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-12 leading-relaxed font-inter font-light">
          We deploy institutional-grade AI across public and private markets. No cognitive bias. No ego. Pure algorithmic precision.
        </p>
      </div>
      
      <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-up" style={{ animationDelay: '200ms' }}>
        <Link to="/login" className="px-8 py-3.5 bg-primary text-primary-foreground font-medium rounded-md hover:opacity-90 transition-opacity duration-300 active:scale-[0.97]">
          Request Access
        </Link>
        <a href="#performance" className="px-8 py-3.5 border border-border text-foreground font-medium rounded-md hover:bg-secondary transition-colors duration-300 active:scale-[0.97]">
          View Performance
        </a>
      </div>

      <div className="mt-20 animate-fade-up" style={{ animationDelay: '400ms' }}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { value: '$26B+', label: 'Profit Earned' },
            { value: '$200M+', label: 'Total Withdrawals' },
            { value: '$300M+', label: 'Transactions Processed' },
            { value: '12', label: 'Active Strategies' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-2xl md:text-3xl font-satoshi font-bold text-foreground tabular-nums">{stat.value}</p>
              <p className="text-xs uppercase tracking-wider text-muted-foreground mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

const SecuritySection = () => (
  <section className="py-24 px-6">
    <div className="max-w-6xl mx-auto">
      <RevealSection>
        <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground mb-4 text-center">Bank-Grade Infrastructure</p>
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-16 text-foreground">Built on Trust</h2>
      </RevealSection>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: Lock, title: '256-Bit Encryption', desc: 'Bank-grade security with secure custodial partners' },
          { icon: Shield, title: 'SEC Compliant', desc: 'Fully regulated institutional investment framework' },
          { icon: Eye, title: 'On-Chain Records', desc: 'Transparent ownership. Every transaction verifiable.' },
          { icon: Award, title: 'Insured Assets', desc: 'Protected by institutional-grade coverage' },
        ].map((item, i) => (
          <RevealSection key={item.title} className={`stagger-${i + 1}`}>
            <div className="p-6 rounded-lg bg-card border border-border hover:border-accent/30 transition-all duration-300 h-full group">
              <item.icon className="w-5 h-5 text-platinum mb-4 group-hover:text-foreground transition-colors duration-300" />
              <h3 className="font-satoshi font-semibold text-foreground mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
            </div>
          </RevealSection>
        ))}
      </div>
    </div>
  </section>
);

const PillarsSection = () => (
  <section id="framework" className="py-24 px-6 bg-navy-mid">
    <div className="max-w-6xl mx-auto">
      <RevealSection>
        <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground mb-4 text-center">AI-Powered Strategies</p>
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-16 text-foreground">Three Pillars of Performance</h2>
      </RevealSection>

      <div className="grid md:grid-cols-3 gap-8">
        {[
          {
            title: 'Arbitrage & Market Making',
            returns: '8-15% annualized',
            desc: 'Microsecond execution across 50+ venues. Capitalizing on price inefficiencies with zero directional bias.',
            metric: '47ms avg execution'
          },
          {
            title: 'Quantamental Venture',
            returns: 'Secondary liquidity',
            desc: 'AI identifies exit windows before the market. Secondary market capture with institutional-grade due diligence.',
            metric: '3.2x valuation gap'
          },
          {
            title: 'Volatility Harvesting',
            returns: 'Positive carry',
            desc: 'Premium collection via structured products. Positive carry in all market regimes through options strategies.',
            metric: '82% win rate'
          },
        ].map((pillar, i) => (
          <RevealSection key={pillar.title} className={`stagger-${i + 1}`}>
            <div className="p-8 rounded-lg bg-card border border-border hover:border-accent/20 transition-all duration-500 group cursor-default">
              <p className="text-xs uppercase tracking-wider text-success mb-3 font-medium">{pillar.returns}</p>
              <h3 className="text-xl font-satoshi font-bold text-foreground mb-4">{pillar.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-6">{pillar.desc}</p>
              <div className="pt-4 border-t border-border">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Key Metric</p>
                <p className="text-lg font-satoshi font-bold text-foreground tabular-nums">{pillar.metric}</p>
              </div>
            </div>
          </RevealSection>
        ))}
      </div>
    </div>
  </section>
);

const PerformanceSection = () => (
  <section id="performance" className="py-24 px-6">
    <div className="max-w-4xl mx-auto">
      <RevealSection>
        <div className="p-8 md:p-12 rounded-xl bg-card border border-border">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Performance Snapshot</p>
              <p className="text-xs text-muted-foreground mt-1">As of March 31, 2026</p>
            </div>
            <button className="text-xs text-muted-foreground border border-border px-3 py-1.5 rounded hover:text-foreground transition-colors duration-300">
              View Fact Sheet
            </button>
          </div>

          <div className="space-y-6">
            {[
              { label: 'Net IRR (Inception)', value: '24.8%', pct: 82 },
              { label: 'Sharpe Ratio', value: '2.41', pct: 96 },
              { label: 'Max Drawdown', value: '6.2%', pct: 25 },
            ].map((metric) => (
              <div key={metric.label}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">{metric.label}</span>
                  <span className="font-satoshi font-bold text-foreground tabular-nums">{metric.value}</span>
                </div>
                <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-foreground rounded-full transition-all duration-1000"
                    style={{ width: `${metric.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-6 mt-10 pt-8 border-t border-border">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Active Strategies</p>
              <p className="text-2xl font-satoshi font-bold text-foreground tabular-nums">12</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Assets Under Management</p>
              <p className="text-2xl font-satoshi font-bold text-foreground tabular-nums">$847M</p>
            </div>
          </div>
        </div>
      </RevealSection>
    </div>
  </section>
);

const reviews = [
  { name: 'Marcus Holden', platform: 'X', handle: '@marcusholden_', text: 'Finally an AI fund that actually delivers. The signal transparency is unlike anything else in the space. 24.8% IRR speaks for itself.', avatar: 'MH' },
  { name: 'Sarah Chen-Watts', platform: 'Instagram', handle: '@sarahcw.capital', text: 'Moved my family office allocation here 8 months ago. Best decision of 2025. The dashboard alone is worth it.', avatar: 'SC' },
  { name: 'David Restrepo', platform: 'Substack', handle: 'Capital Matters', text: 'CryptoCapital Ventures changed how I think about algo-driven returns. Real institutional quality without the minimums. Withdrawals hit same-day.', avatar: 'DR' },
  { name: 'Aisha Patel', platform: 'X', handle: '@aishapatel_inv', text: 'The volatility harvesting strategy is genius. Positive carry in both bull and bear markets. 82% win rate is real.', avatar: 'AP' },
];

const platformIcons: Record<string, string> = {
  'X': '𝕏',
  'Instagram': '📷',
  'Substack': '✉',
};

const ReviewsSection = () => (
  <section className="py-24 px-6 bg-navy-mid">
    <div className="max-w-6xl mx-auto">
      <RevealSection>
        <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground mb-4 text-center">Earn While You Sleep</p>
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-4 text-foreground">Trusted by Investors</h2>
        <p className="text-center text-muted-foreground mb-16 max-w-xl mx-auto">Real reviews from real clients across platforms.</p>
      </RevealSection>
      
      <div className="grid md:grid-cols-2 gap-6">
        {reviews.map((review, i) => (
          <RevealSection key={review.name} className={`stagger-${i + 1}`}>
            <div className="p-6 rounded-lg bg-card border border-border hover:border-accent/20 transition-all duration-300">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-sm font-satoshi font-bold text-foreground shrink-0">
                  {review.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-satoshi font-semibold text-foreground text-sm">{review.name}</p>
                    <span className="text-base" title={review.platform}>{platformIcons[review.platform]}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{review.handle}</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">"{review.text}"</p>
            </div>
          </RevealSection>
        ))}
      </div>
    </div>
  </section>
);

const Footer = () => (
  <footer className="py-16 px-6 border-t border-border">
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start gap-8">
        <div>
          <p className="font-satoshi font-bold text-lg text-foreground mb-2">
            CRYPTO<span className="text-platinum">CAPITAL</span>
          </p>
          <p className="text-xs text-muted-foreground max-w-xs leading-relaxed">
            Past performance does not guarantee future results. All investments involve risk.
          </p>
        </div>
        <div className="flex gap-12">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Company</p>
            <div className="space-y-2">
              <a href="#about" className="block text-sm text-foreground/70 hover:text-foreground transition-colors">About</a>
              <a href="#framework" className="block text-sm text-foreground/70 hover:text-foreground transition-colors">AI Framework</a>
            </div>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Legal</p>
            <div className="space-y-2">
              <a href="#" className="block text-sm text-foreground/70 hover:text-foreground transition-colors">Privacy</a>
              <a href="#" className="block text-sm text-foreground/70 hover:text-foreground transition-colors">Terms</a>
              <a href="#" className="block text-sm text-foreground/70 hover:text-foreground transition-colors">ADV Part 2</a>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-12 pt-6 border-t border-border">
        <p className="text-xs text-muted-foreground">© 2026 CryptoCapital Ventures. SEC Registered Investment Advisor. All rights reserved.</p>
      </div>
    </div>
  </footer>
);

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Hero />
      <SecuritySection />
      <PillarsSection />
      <PerformanceSection />
      <ReviewsSection />
      <Footer />
    </div>
  );
};

export default LandingPage;
