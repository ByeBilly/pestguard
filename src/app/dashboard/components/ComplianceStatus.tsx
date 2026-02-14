import Icon from '@/components/ui/AppIcon';

export default function ComplianceStatus() {
  return (
    <div className="reveal">
      <h2 className="text-2xl font-bold text-foreground mb-6">Compliance Status</h2>
      <div className="bg-card p-8 rounded-2xl shadow-sm space-y-8">
        {/* Overall Rate */}
        <div className="text-center">
          <div className="relative w-40 h-40 mx-auto mb-4">
            <svg className="transform -rotate-90 w-40 h-40">
              <circle
                cx="80"
                cy="80"
                r="70"
                stroke="currentColor"
                strokeWidth="12"
                fill="transparent"
                className="text-muted"
              />
              <circle
                cx="80"
                cy="80"
                r="70"
                stroke="currentColor"
                strokeWidth="12"
                fill="transparent"
                strokeDasharray={`${2 * Math.PI * 70}`}
                strokeDashoffset={`${2 * Math.PI * 70 * (1 - 0.98)}`}
                className="text-success"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-4xl font-bold text-foreground">98%</span>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">Overall Compliance Rate</p>
        </div>

        {/* Breakdown */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-success"></div>
              <span className="text-sm font-medium text-foreground">Compliant</span>
            </div>
            <span className="text-sm font-bold text-foreground">336</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-warning"></div>
              <span className="text-sm font-medium text-foreground">Pending</span>
            </div>
            <span className="text-sm font-bold text-foreground">6</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-error"></div>
              <span className="text-sm font-medium text-foreground">
                Non-Compliant
              </span>
            </div>
            <span className="text-sm font-bold text-foreground">0</span>
          </div>
        </div>

        {/* Action */}
        <div className="pt-4 border-t border-border">
          <div className="flex items-center gap-3 p-4 bg-success/10 rounded-xl">
            <Icon name="CheckBadgeIcon" size={24} className="text-success" />
            <div>
              <p className="text-sm font-bold text-foreground">Great job!</p>
              <p className="text-xs text-muted-foreground">
                Your compliance rate is above industry average
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}