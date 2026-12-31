// @ts-expect-error The library does not install react-dom's types, and only the pages need them.
import { createRoot } from 'react-dom/client';
import { Link } from 'paperhill-ui';
import { Shop } from './Shop';

// A short wait stands in for a server, so that one sees the button work. Nothing leaves the page.
createRoot(document.getElementById('root')!).render(
  <>
    <aside aria-label="About this page" style={{ padding: '14px 20px', background: '#17403d', color: '#fffaf0', font: '600 16px/1.5 system-ui, sans-serif', textAlign: 'center' }}>
      This shop is an example. Nothing is sold or sent. <Link href="../../#/templates" style={{ color: 'inherit', display: 'inline' }}>Get the code of this page</Link>
    </aside>
    <Shop scenes="../../scenes" onOrder={() => new Promise((done) => setTimeout(done, 900))} />
  </>,
);
