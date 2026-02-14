import Link from 'next/link';
 import Icon from'@/components/ui/AppIcon';

export default function PageHeader() {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 reveal">
      <div>
        <h1 className="text-4xl font-bold text-foreground mb-2">Treatment Records</h1>
        <p className="text-muted-foreground">
          View, search, and manage all treatment records
        </p>
      </div>
      <Link
        href="/new-record"
        className="bg-primary text-primary-foreground px-6 py-3 rounded-full font-bold flex items-center gap-2 hover:bg-primary/90 transition-all hover:scale-105 shadow-lg"
      >
        <Icon name="PlusIcon" size={20} />
        New Record
      </Link>
    </div>
  )
}