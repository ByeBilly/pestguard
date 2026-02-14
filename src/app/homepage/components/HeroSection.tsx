import Link from 'next/link';
 
 import Icon from'@/components/ui/AppIcon';

export default function HeroSection() {
  return (
    <section className="min-h-screen relative flex items-center px-6 lg:px-20 py-20 overflow-hidden bg-gradient-to-br from-background via-background to-primary/5">
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
        {/* Left: Text Content */}
        <div className="lg:col-span-7">
          <h1 className="text-5xl md:text-7xl leading-tight font-bold mb-6">
            Voice Notes to{' '}
            <span className="text-primary italic font-serif">Compliant Records</span>{' '}
            in 2 Minutes
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mb-8 leading-relaxed">
            AI-powered compliance for pest control technicians. Capture treatment
            details by voice, get instant regulatory validation, and generate
            certificates in seconds.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              href="/new-record"
              className="bg-primary text-primary-foreground px-8 py-4 rounded-full font-bold text-center hover:bg-primary/90 transition-all hover:scale-105 shadow-lg"
            >
              Start Free Trial
            </Link>
            <Link
              href="#demo"
              className="border-2 border-primary text-primary px-8 py-4 rounded-full font-bold text-center hover:bg-primary hover:text-primary-foreground transition-all"
            >
              Watch Demo
            </Link>
          </div>
        </div>

        {/* Right: Floating Elements */}
        <div className="lg:col-span-5 relative mt-10 lg:mt-0">
          {/* Main Dashboard Mockup */}
          <div className="relative aspect-[3/4] rounded-[40px] overflow-hidden shadow-massive bg-gradient-to-br from-primary to-secondary p-8">
            <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent"></div>
            <div className="relative z-10 text-primary-foreground space-y-4">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  <Icon name="ClipboardDocumentCheckIcon" size={20} />
                </div>
                <div>
                  <p className="text-xs opacity-80 uppercase tracking-wider">
                    Compliance Dashboard
                  </p>
                  <p className="font-bold">PestGuard AI</p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4">
                  <p className="text-xs opacity-60 mb-1">Records Today</p>
                  <p className="text-3xl font-bold">24</p>
                </div>
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4">
                  <p className="text-xs opacity-60 mb-1">Compliance Rate</p>
                  <p className="text-3xl font-bold">98%</p>
                </div>
              </div>
            </div>
          </div>

          {/* Floating Treatment Card (Left) */}
          <div className="absolute -left-10 top-20 glass-card rounded-3xl p-6 shadow-float w-80 animate-float">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-full bg-success flex items-center justify-center">
                <Icon name="CheckIcon" size={16} className="text-white" />
              </div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Treatment Record
              </p>
            </div>
            <p className="text-sm font-semibold text-foreground leading-relaxed">
              Termite treatment completed at 123 Oak Street. All required fields
              validated. Certificate ready.
            </p>
          </div>

          {/* Floating Certificate Preview (Right) */}
          <div
            className="absolute -right-10 bottom-32 glass-card rounded-3xl p-6 shadow-float w-72"
            style={{ animationDelay: '3s' }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center">
                <Icon name="DocumentTextIcon" size={16} className="text-accent-foreground" />
              </div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Certificate Generated
              </p>
            </div>
            <div className="bg-muted rounded-xl h-24 mb-3 flex items-center justify-center">
              <Icon name="DocumentCheckIcon" size={32} className="text-primary" />
            </div>
            <p className="text-xs font-semibold text-foreground">
              Compliance Certificate #TRC-2026-00142
            </p>
          </div>
        </div>
      </div>

      {/* Background Decorative Element */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 text-[25vw] font-serif italic text-primary/5 pointer-events-none select-none -z-0">
        PestGuard
      </div>
    </section>
  )
}