import Link from 'next/link';
 import Icon from'@/components/ui/AppIcon';

export default function RecentRecords() {
  const records = [
    {
      id: 'rec_001',
      recordId: 'TRC-2026-00142',
      customer: 'Johnson Residence',
      date: '2026-02-10',
      pest: 'Termites',
      status: 'compliant',
    },
    {
      id: 'rec_002',
      recordId: 'TRC-2026-00141',
      customer: 'Oak Street Apartments',
      date: '2026-02-10',
      pest: 'Rodents',
      status: 'compliant',
    },
    {
      id: 'rec_003',
      recordId: 'TRC-2026-00140',
      customer: 'Downtown Office Building',
      date: '2026-02-09',
      pest: 'Cockroaches',
      status: 'pending',
    },
    {
      id: 'rec_004',
      recordId: 'TRC-2026-00139',
      customer: 'Miller Family Home',
      date: '2026-02-09',
      pest: 'Ants',
      status: 'compliant',
    },
    {
      id: 'rec_005',
      recordId: 'TRC-2026-00138',
      customer: 'Riverside Restaurant',
      date: '2026-02-08',
      pest: 'Flies',
      status: 'compliant',
    },
  ]

  return (
    <div className="reveal">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-foreground">Recent Records</h2>
        <Link
          href="/records"
          className="text-sm text-primary font-medium hover:underline"
        >
          View All
        </Link>
      </div>
      <div className="bg-card rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted">
            <tr>
              <th className="text-left p-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Record ID
              </th>
              <th className="text-left p-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Customer
              </th>
              <th className="text-left p-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Date
              </th>
              <th className="text-left p-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Pest
              </th>
              <th className="text-left p-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <tr
                key={record.id}
                className="border-t border-border hover:bg-muted/50 transition-colors"
              >
                <td className="p-4">
                  <Link
                    href={`/record-detail?id=${record.id}`}
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    {record.recordId}
                  </Link>
                </td>
                <td className="p-4 text-sm text-foreground">{record.customer}</td>
                <td className="p-4 text-sm text-muted-foreground">{record.date}</td>
                <td className="p-4 text-sm text-foreground">{record.pest}</td>
                <td className="p-4">
                  {record.status === 'compliant' ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold badge-success">
                      <Icon name="CheckCircleIcon" size={14} />
                      Compliant
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold badge-warning">
                      <Icon name="ClockIcon" size={14} />
                      Pending
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}