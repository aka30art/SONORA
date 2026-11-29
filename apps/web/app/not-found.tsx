import { NotFoundView } from "@/components/NotFoundView";

/**
 * Also serves as GitHub Pages' 404.html. Old path-style links (`/studio/:id`, `/projects/:id`)
 * are redirected by LEGACY_REDIRECT_SCRIPT in the layout's <head>, before the app hydrates and
 * before the sign-in gate, so refreshing or sharing them still works.
 */

export default function NotFound() {
  return (
    <div className="panel max-w-xl space-y-3 p-6" data-testid="page-not-found">
      <NotFoundView />
    </div>
  );
}
