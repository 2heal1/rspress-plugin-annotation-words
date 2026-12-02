/** @rstest-environment jsdom */
import { afterEach, expect, test } from '@rstest/core';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createElement } from 'react';
import GlossaryTerm from '../src/GlossaryTerm.js';
import dictionary from '../example/words-map.json';

afterEach(cleanup);

test('hover opens the rich entry, exposes actionable references and lets the reader expand Markdown details', async () => {
  const user = userEvent.setup();
  render(createElement(GlossaryTerm, { name: '远程入口', label: 'Remote Entry', record: JSON.stringify(dictionary['远程入口']) }));
  expect(screen.queryByRole('dialog')).toBeNull();
  await user.hover(screen.getByRole('button', { name: 'Remote Entry' }));
  const card = within(await screen.findByRole('dialog', { name: '远程入口' }));
  expect(card.getByText(dictionary['远程入口'].summary)).toBeDefined();
  expect(card.getByRole('link', { name: '入口配置' }).getAttribute('href')).toBe('/docs/config');
  expect(card.getByRole('link', { name: 'Module Federation' }).getAttribute('href')).toBe('https://module-federation.io/');
  await user.click(card.getByText('补充说明'));
  expect((await card.findByText('remoteEntry.js')).closest('details').open).toBe(true);
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).toBeNull();
});

test('keyboard focus opens a summary-only card without empty resource or detail controls', async () => {
  const user = userEvent.setup();
  render(createElement(GlossaryTerm, { name: '宿主', label: '宿主', record: JSON.stringify(dictionary['宿主']) }));
  await user.tab();
  const card = within(await screen.findByRole('dialog', { name: '宿主' }));
  expect(card.getByText(dictionary['宿主'].summary)).toBeDefined();
  expect(card.queryByRole('link')).toBeNull();
  expect(card.queryByText('补充说明')).toBeNull();
});
