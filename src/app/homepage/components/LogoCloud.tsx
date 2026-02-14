import AppImage from '@/components/ui/AppImage';

export default function LogoCloud() {
  const logos = [
    { id: 'logo_epa', name: 'EPA Certified', image: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?w=200&h=80&fit=crop' },
    { id: 'logo_state', name: 'State Regulatory', image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=200&h=80&fit=crop' },
    { id: 'logo_npma', name: 'NPMA Member', image: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=200&h=80&fit=crop' },
    { id: 'logo_iso', name: 'ISO Compliant', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=200&h=80&fit=crop' },
    { id: 'logo_pcoc', name: 'PCOC Approved', image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=200&h=80&fit=crop' },
  ]

  return (
    <section className="py-16 border-y border-border bg-white reveal">
      <div className="max-w-7xl mx-auto px-6">
        <p className="text-center text-xs font-bold uppercase tracking-widest text-muted-foreground mb-8">
          Trusted by Regulatory Bodies & Industry Leaders
        </p>
        <div className="flex flex-wrap justify-center items-center gap-12 lg:gap-20 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
          {logos?.map((logo) => (
            <div key={logo?.id} className="relative w-32 h-12">
              <AppImage
                src={logo?.image}
                alt={logo?.name}
                className="w-full h-full object-contain"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}