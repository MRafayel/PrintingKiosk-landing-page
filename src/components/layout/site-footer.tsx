import { Container } from "@/components/ui/container";
import { Logo } from "@/components/ui/logo";
import { navLinks, sectionIds, site } from "@/content/site";

/** The page's last band: the mark, what it is, and the section links again. */
export function SiteFooter() {
  return (
    <footer data-theme="light" className="border-t border-hairline bg-canvas py-10 text-fg">
      <Container className="flex flex-wrap items-center justify-between gap-x-10 gap-y-6">
        <div className="flex flex-col gap-2">
          <a href={`#${sectionIds.top}`} aria-label={`${site.name} home`} className="w-fit rounded-full">
            <Logo tone="blue" className="text-navy" />
          </a>
          <p className="text-sm text-faint">{site.footerNote}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="transition-colors duration-200 hover:text-accent-ink">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </footer>
  );
}
