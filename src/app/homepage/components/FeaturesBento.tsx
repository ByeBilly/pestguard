import Icon from '@/components/ui/AppIcon';

export default function FeaturesBento() {
  const features = [
    {
      id: 'feature_voice',
      title: 'Voice Capture',
      description: 'Record treatment details hands-free while working',
      icon: 'MicrophoneIcon',
      span: 'md:col-span-1',
    },
    {
      id: 'feature_ai',
      title: 'AI Extraction',
      description: 'Automatic field extraction and validation',
      icon: 'SparklesIcon',
      span: 'md:col-span-1',
    },
    {
      id: 'feature_compliance',
      title: 'Compliance Check',
      description: 'Real-time regulatory validation with red/green indicators',
      icon: 'ShieldCheckIcon',
      span: 'md:col-span-2',
    },
    {
      id: 'feature_audit',
      title: 'Audit Trail',
      description: 'Immutable record history with timestamps',
      icon: 'ClockIcon',
      span: 'md:col-span-2',
    },
    {
      id: 'feature_certificate',
      title: 'Certificate Export',
      description: 'Generate PDF compliance certificates instantly',
      icon: 'DocumentTextIcon',
      span: 'md:col-span-1',
    },
  ]

  return (
    <section className="py-32 bg-muted reveal" id="features">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-accent mb-4 block">
            Features
          </span>
          <h2 className="text-5xl font-bold mb-6">
            Everything You Need for{' '}
            <span className="text-primary italic font-serif">Compliance</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Powerful features designed to eliminate paperwork and ensure 100%
            regulatory compliance for every treatment.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features?.map((feature) => (
            <div
              key={feature?.id}
              className={`${feature?.span} bg-card p-10 rounded-3xl hover:bg-primary hover:text-primary-foreground transition-all duration-300 group hover-lift`}
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 group-hover:bg-white/20 flex items-center justify-center mb-6 transition-colors">
                <Icon
                  name={feature?.icon}
                  size={24}
                  className="text-primary group-hover:text-primary-foreground"
                />
              </div>
              <h3 className="text-xl font-bold mb-3">{feature?.title}</h3>
              <p className="text-sm opacity-80 leading-relaxed">
                {feature?.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}