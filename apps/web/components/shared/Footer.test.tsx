// P-702 item 2: the footer logo uses a file that exists and sits on a white
// badge so the full-color mark reads against the dark footer.
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { Footer } from './Footer';

describe('Footer logo', () => {
  it('points at an image that exists in public/', () => {
    render(<Footer />);
    const img = screen.getByAltText('EPYC Courier Service');
    const raw = img.getAttribute('src') || '';
    const src = decodeURIComponent(raw.includes('url=') ? raw.split('url=')[1].split('&')[0] : raw);
    expect(src).toBe('/images/logo.png');
    expect(existsSync(join(__dirname, '../../public', src))).toBe(true);
  });

  it('sits on a white badge, not straight on the dark footer', () => {
    render(<Footer />);
    const img = screen.getByAltText('EPYC Courier Service');
    const badge = img.closest('[data-testid="footer-logo-badge"]');
    expect(badge).not.toBeNull();
    expect(badge!.className).toMatch(/\bbg-white\b/);
    // The old invert filter turned the opaque logo into a solid white box.
    expect(img.className).not.toMatch(/invert|brightness-0/);
  });
});
