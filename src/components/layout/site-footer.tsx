import { Container } from "@/components/ui/container";
import { Logo } from "@/components/ui/logo";
import type { Content } from "@/content/schema";
import { sectionIds } from "@/content/site";

/** The page's last band: the mark on one side, what it is on the other. */
export function SiteFooter({ content }: { content: Pick<Content, "common" | "footer"> }) {
  return (
    <footer
      data-theme="light"
      className="flex min-h-footer items-center border-t border-hairline bg-canvas py-6 text-fg"
    >
      <Container className="flex flex-wrap items-center justify-between gap-x-10 gap-y-3">
        <a href={`#${sectionIds.top}`} aria-label={content.common.home} className="w-fit rounded-full">
          <Logo tone="blue" className="text-navy" />
        </a>
        <p className="text-sm text-faint">{content.footer.note}</p>
      </Container>
    </footer>
  );
}
