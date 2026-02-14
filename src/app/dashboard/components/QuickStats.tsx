import Icon from '@/components/ui/AppIcon';

export default function QuickStats() {
  const stats = [
    {
      id: 'stat_total',
      label: 'Total Records',
      value: '342',
      icon: 'DocumentTextIcon',
      color: 'bg-primary',
    },
    {
      id: 'stat_compliant',
      label: 'Compliant',
      value: '336',
      icon: 'CheckCircleIcon',
      color: 'bg-success',
    },
    {
      id: 'stat_pending',
      label: 'Pending Review',
      value: '6',
      icon: 'ClockIcon',
      color: 'bg-warning',
    },
    {
      id: 'stat_this_week',
      label: 'This Week',
      value: '28',
      icon: 'CalendarIcon',
      color: 'bg-accent',
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 reveal">
      {stats?.map((stat) => (
        <div key={stat?.id} className="bg-card p-6 rounded-2xl shadow-sm hover-lift">
          <div className="flex items-center justify-between mb-4">
            <div
              className={`w-12 h-12 rounded-full ${stat?.color} flex items-center justify-center`}
            >
              <Icon name={stat?.icon} size={24} className="text-white" />
            </div>
          </div>
          <p className="text-3xl font-bold text-foreground mb-1">{stat?.value}</p>
          <p className="text-sm text-muted-foreground">{stat?.label}</p>
        </div>
      ))}
    </div>
  );
}