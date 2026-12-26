import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { HomePage } from './pages/HomePage';

const ShowcaseLayout = lazy(() => import('@/showcase/ShowcaseLayout'));

/**
 * Application HashRouter supporting static GitHub Pages hosting.
 */
export function AppRouter() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/components/*"
          element={
            <Suspense fallback={<div style={{ padding: '32px' }}>Loading Showcase…</div>}>
              <ShowcaseLayout />
            </Suspense>
          }
        />
      </Routes>
    </HashRouter>
  );
}
