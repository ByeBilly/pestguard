import Link from 'next/link';

export default function CTASection() {
  return (
    <section className="py-32 bg-primary text-primary-foreground relative overflow-hidden reveal">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[40rem] font-serif italic overflow-hidden">
          PestGuard
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
        <h2 className="text-5xl md:text-6xl font-serif italic leading-tight mb-8">
          Ready to Go Paperless?
        </h2>
        <p className="text-xl opacity-90 mb-12 leading-relaxed">
          Join thousands of pest control technicians who've eliminated paperwork and
          achieved 100% compliance. Start your free trial today—no credit card
          required.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/new-record"
            className="bg-white text-primary px-10 py-5 rounded-full font-bold text-lg hover:bg-white/90 transition-all hover:scale-105 shadow-lg"
          >
            Start Free Trial
          </Link>
          <Link
            href="/pricing"
            className="border-2 border-white text-white px-10 py-5 rounded-full font-bold text-lg hover:bg-white hover:text-primary transition-all"
          >
            View Pricing
          </Link>
        </div>
        <p className="text-xs opacity-70 mt-8">
          14-day free trial · No credit card required · Cancel anytime
        </p>
      </div>
    </section>
  )
}