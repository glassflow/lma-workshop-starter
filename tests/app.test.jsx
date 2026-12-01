import { describe, expect, it } from 'vitest';
import { renderAt, screen, LMA } from './helpers.jsx';

const pages = LMA.registries.features.filter((f) => f.nav);

describe('every page renders', () => {
  it.each(pages.map((f) => [f.id, f.route]))('%s', async (id, route) => {
    await renderAt(route);
    expect(screen.getByTestId(`nav-${id}`)).toBeInTheDocument();
    expect(screen.queryByTestId(`feature-error-${id}`)).not.toBeInTheDocument();
    expect(screen.getByTestId('main').textContent.length).toBeGreaterThan(50);
  });

  it('shows not found for an unknown route', async () => {
    await renderAt('/nope');
    expect(screen.getByTestId('route-not-found')).toBeInTheDocument();
  });
});
