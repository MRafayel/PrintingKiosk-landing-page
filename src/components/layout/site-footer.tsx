import { Container } from "@/components/ui/container";
import { Logo } from "@/components/ui/logo";
import type { Content } from "@/content/schema";
import { sectionIds } from "@/content/site";

/** The page's last band: the mark, which leads back to the top. */
export function SiteFooter({ content }: { content: Pick<Content, "common"> }) {
  return (
    <footer
      data-theme="light"
      className="flex min-h-footer items-center border-t border-hairline bg-canvas py-6 text-fg"
    >
      <Container>
        <a href={`#${sectionIds.top}`} aria-label={content.common.home} className="inline-flex w-fit rounded-full">
          <Logo tone="blue" className="text-navy" />
        </a>
      </Container>
    </footer>
  );
}
