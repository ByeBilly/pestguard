export default function PageHeader() {
  return (
    <div className="reveal">
      <h1 className="text-4xl font-bold text-foreground mb-2">
        Create New Treatment Record
      </h1>
      <p className="text-muted-foreground">
        Capture treatment details by voice or manual entry. All required fields will
        be validated automatically.
      </p>
    </div>
  )
}