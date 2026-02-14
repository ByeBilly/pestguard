import Icon from '@/components/ui/AppIcon';
import AppImage from '@/components/ui/AppImage';

export default function HowItWorks() {
  const steps = [
  {
    id: 'step_voice',
    number: '01',
    title: 'Capture by Voice',
    description:
    'Tap the microphone and describe the treatment. AI transcribes and extracts all required fields in real-time.',
    icon: 'MicrophoneIcon'
  },
  {
    id: 'step_extract',
    number: '02',
    title: 'AI Extraction',
    description:
    'Gemini AI validates compliance, checks for missing fields, and highlights any regulatory concerns instantly.',
    icon: 'SparklesIcon'
  },
  {
    id: 'step_certificate',
    number: '03',
    title: 'Generate Certificate',
    description:
    'Finalize the record and download a PDF compliance certificate with immutable audit trail and digital signature.',
    icon: 'DocumentCheckIcon'
  }];


  return (
    <section className="py-32 reveal" id="how-it-works">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-20 items-center">
        {/* Left: Steps */}
        <div className="lg:col-span-5 space-y-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-accent mb-4 block">
              The Process
            </span>
            <h2 className="text-5xl font-serif italic leading-tight mb-8">
              Three Steps to <span className="text-primary">Compliance</span>
            </h2>
          </div>
          <div className="space-y-10">
            {steps.map((step) =>
            <div key={step.id} className="flex gap-6">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Icon name={step.icon} size={24} className="text-primary" />
                  </div>
                </div>
                <div>
                  <span className="text-xs font-bold text-accent mb-2 block">
                    {step.number} / {step.title}
                  </span>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Image */}
        <div className="lg:col-span-7">
          <div className="aspect-[4/3] rounded-[40px] overflow-hidden shadow-2xl hover-lift">
            <AppImage
              src="https://img.rocket.new/generatedImages/rocket_gen_img_100ce0dbf-1766488813986.png"
              alt="Pest control technician using PestGuard app on tablet in field"
              className="w-full h-full object-cover" />
            
          </div>
        </div>
      </div>
    </section>);

}