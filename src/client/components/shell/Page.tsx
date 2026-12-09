// One page of the app: its heading (which takes focus when you arrive from another page) and its lead sentence.
import type { PageInfo } from '../../config/pages';

interface Props {
  readonly info: PageInfo;
  readonly headingRef: React.Ref<HTMLHeadingElement>;
  readonly children: React.ReactNode;
}

export function Page({ info, headingRef, children }: Props): React.JSX.Element {
  return (
    <div className="page">
      <header className="page__head no-print">
        <h1 className="page__title" tabIndex={-1} ref={headingRef}>
          {info.title}
        </h1>
        <p className="page__lead">{info.lead}</p>
      </header>
      {children}
    </div>
  );
}
