import { escapeHtml } from './html.js';

export function card(children, { tag = 'article', size = 'default', className = '', href, label } = {}) {
  const attributes = [
    `class="${escapeHtml(['surface-card', className].filter(Boolean).join(' '))}"`,
    'data-slot="card"',
    `data-size="${escapeHtml(size)}"`,
  ];
  if (href) attributes.push(`href="${escapeHtml(href)}"`);
  if (label) attributes.push(`aria-label="${escapeHtml(label)}"`);
  return `<${tag} ${attributes.join(' ')}>${children}</${tag}>`;
}

export function cardHeader(children, action = '') {
  return `<header data-slot="card-header">
    ${children}${action ? `<div data-slot="card-action">${action}</div>` : ''}
  </header>`;
}

export function cardTitle(children, tag = 'h3') {
  return `<${tag} data-slot="card-title">${children}</${tag}>`;
}

export const cardDescription = children => `<p data-slot="card-description">${children}</p>`;
export const cardSubtitle = children => `<p data-slot="card-subtitle">${children}</p>`;
export const cardThumbnail = children => `<div data-slot="card-thumbnail">${children}</div>`;
export const cardValue = children => `<strong data-slot="card-value">${children}</strong>`;
export const cardTimestamp = children => `<small data-slot="card-timestamp">${children}</small>`;
export const cardContent = children => `<div data-slot="card-content">${children}</div>`;
export const cardFooter = children => `<div data-slot="card-footer">${children}</div>`;

export function cardImage({ src, alt, width, height, className }) {
  const attributes = [
    'data-slot="card-image"',
    `src="${escapeHtml(src)}"`,
    `alt="${escapeHtml(alt)}"`,
  ];
  if (width) attributes.push(`width="${escapeHtml(width)}"`);
  if (height) attributes.push(`height="${escapeHtml(height)}"`);
  if (className) attributes.push(`class="${escapeHtml(className)}"`);
  return `<img ${attributes.join(' ')}>`;
}
