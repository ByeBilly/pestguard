import AppImage from '@/components/ui/AppImage';

export default function Testimonials() {
  const testimonials = [
  {
    id: 'testimonial_1',
    name: 'Mike Rodriguez',
    role: 'Field Technician',
    company: 'ABC Pest Control',
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_11c0ad348-1766833299162.png",
    quote:
    "PestGuard cut my paperwork time from 30 minutes to 2 minutes per job. I can focus on the actual pest control work instead of forms."
  },
  {
    id: 'testimonial_2',
    name: 'Sarah Chen',
    role: 'Compliance Manager',
    company: 'GreenShield Services',
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_19e1c0777-1767105796677.png",
    quote:
    'The audit trail feature saved us during our state inspection. Every record was perfectly documented with timestamps and GPS data.'
  },
  {
    id: 'testimonial_3',
    name: 'David Thompson',
    role: 'Business Owner',
    company: 'Thompson Pest Solutions',
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_1acd7ecbb-1767651183385.png",
    quote:
    'ROI was immediate. My team loves the voice capture, and our compliance rate went from 85% to 98% in the first month.'
  }];


  return (
    <section className="py-32 reveal" id="testimonials">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-accent mb-4 block">
            Testimonials
          </span>
          <h2 className="text-5xl font-bold mb-6">
            Loved by <span className="text-primary italic font-serif">Technicians</span>{' '}
            & Managers
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials?.map((testimonial) =>
          <div
            key={testimonial?.id}
            className="bg-card p-8 rounded-3xl shadow-lg hover-lift">
            
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-full overflow-hidden">
                  <AppImage
                  src={testimonial?.image}
                  alt={`${testimonial?.name} - ${testimonial?.role} at ${testimonial?.company}`}
                  className="w-full h-full object-cover" />
                
                </div>
                <div>
                  <p className="font-bold text-foreground">{testimonial?.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {testimonial?.role}, {testimonial?.company}
                  </p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed italic">
                "{testimonial?.quote}"
              </p>
            </div>
          )}
        </div>
      </div>
    </section>);

}