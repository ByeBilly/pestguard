import Link from 'next/link';
 import Icon from'@/components/ui/AppIcon';

export default function Footer() {
  const productLinks = [
    { id: 'footer_features', label: 'Features', href: '/homepage#features' },
    { id: 'footer_pricing', label: 'Pricing', href: '/pricing' },
    { id: 'footer_demo', label: 'Demo', href: '/homepage#demo' },
    { id: 'footer_docs', label: 'Docs', href: '/homepage#docs' },
  ]

  const companyLinks = [
    { id: 'footer_about', label: 'About', href: '/homepage#about' },
    { id: 'footer_blog', label: 'Blog', href: '/homepage#blog' },
    { id: 'footer_contact', label: 'Contact', href: '/homepage#contact' },
    { id: 'footer_careers', label: 'Careers', href: '/homepage#careers' },
  ]

  const legalLinks = [
    { id: 'footer_privacy', label: 'Privacy', href: '/privacy' },
    { id: 'footer_terms', label: 'Terms', href: '/terms' },
    { id: 'footer_security', label: 'Security', href: '/homepage#security' },
    { id: 'footer_compliance', label: 'Compliance', href: '/homepage#compliance' },
  ]

  return (
    <footer className="bg-white border-t border-border py-12">
      <div className="max-w-7xl mx-auto px-6">
        {/* Top Row: Link Groups */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Product Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">
              Product
            </h4>
            <ul className="space-y-3">
              {productLinks.map((link) => (
                <li key={link.id}>
                  <Link
                    href={link.href}
                    className="text-sm text-foreground/60 hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">
              Company
            </h4>
            <ul className="space-y-3">
              {companyLinks.map((link) => (
                <li key={link.id}>
                  <Link
                    href={link.href}
                    className="text-sm text-foreground/60 hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">
              Legal
            </h4>
            <ul className="space-y-3">
              {legalLinks.map((link) => (
                <li key={link.id}>
                  <Link
                    href={link.href}
                    className="text-sm text-foreground/60 hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-border mb-8"></div>

        {/* Bottom Row: Copyright & Social */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted-foreground">
            © 2026 PestGuard Compliance AI. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-primary transition-colors"
              aria-label="LinkedIn"
            >
              <Icon name="ShareIcon" size={20} />
            </Link>
            <Link
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-primary transition-colors"
              aria-label="Twitter"
            >
              <Icon name="ShareIcon" size={20} />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}