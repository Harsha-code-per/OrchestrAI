// A real link to another page of the app. A plain click moves without reloading; anything else (new tab, copy link) works as a normal link.
import type { PagePath } from '../../../shared/routes';

interface Props {
  readonly to: PagePath;
  readonly onNavigate: (to: PagePath) => void;
  /** Marks the link as the current page for assistive technology. */
  readonly current?: boolean;
  readonly className?: string;
  readonly children: React.ReactNode;
}

const isPlainClick = (event: React.MouseEvent): boolean =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

export function PageLink({
  to,
  onNavigate,
  current = false,
  className,
  children,
}: Props): React.JSX.Element {
  return (
    <a
      href={to}
      className={className}
      aria-current={current ? 'page' : undefined}
      onClick={(event) => {
        if (!isPlainClick(event)) return;
        event.preventDefault();
        onNavigate(to);
      }}
    >
      {children}
    </a>
  );
}
