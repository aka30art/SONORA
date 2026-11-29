import Link from "next/link";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * Also serves as GitHub Pages' 404.html. Old path-style links
 * (`/studio/:id`, `/projects/:id`) are redirected to the static query-string
 * routes before the app hydrates, so refreshing or sharing them still works.
 */
const redirect = `(function(){var m=location.pathname.match(/\\/(studio|projects)\\/([A-Za-z0-9_-]+)\\/?$/);if(m){location.replace(${JSON.stringify(BASE)}+(m[1]==="studio"?"/studio/?id=":"/project/?id=")+encodeURIComponent(m[2])+location.hash);}})();`;

export default function NotFound() {
  return (
    <div className="panel max-w-xl space-y-3 p-6" data-testid="page-not-found">
      <script dangerouslySetInnerHTML={{ __html: redirect }} />
      <h1 className="text-lg font-semibold">Page not found</h1>
      <p className="text-sm text-steel">If you followed a session or project link, it is opening now. Otherwise start a new beat.</p>
      <div className="flex gap-2"><Link href="/" className="btn btn-primary">New Beat</Link><Link href="/projects" className="btn">Projects</Link></div>
    </div>
  );
}
