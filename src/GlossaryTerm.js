import { createElement as element, Fragment, lazy, Suspense, useState, useId, useMemo } from 'react';
import { useLang, withBase } from '@rspress/core/runtime';
import { autoUpdate, flip, offset, shift, FloatingFocusManager, FloatingPortal, useClick, useDismiss, useFloating, useFocus, useHover, useInteractions, useRole, safePolygon } from '@floating-ui/react';
import './card.css';

const Markdown = lazy(() => import('react-markdown'));

export default function GlossaryTerm({ name, label, record }) {
  const entry = useMemo(() => JSON.parse(record), [record]);
  const zh = useLang().startsWith('zh');
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const { refs, floatingStyles, context } = useFloating({
    open, onOpenChange: setOpen, whileElementsMounted: autoUpdate, placement: 'bottom-start',
    middleware: [offset(7), flip(), shift({ padding: 12 })],
  });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useHover(context, { mouseOnly: true, delay: { open: 100 }, handleClose: safePolygon() }),
    useFocus(context), useClick(context, { ignoreMouse: true }), useDismiss(context), useRole(context, { role: 'dialog' }),
  ]);
  const rows = (kind, title) => {
    const items = entry.references?.filter(ref => ref.kind === kind);
    if (!items?.length) return null;
    return element('section', { className: 'aw-resources' }, element('strong', null, title), items.map(({ title, url }) =>
      element('a', { key: `${title}:${url}`, href: url.startsWith('/') ? withBase(url) : url }, title,
        element('span', { 'aria-hidden': true }, kind === 'doc' ? '›' : '↗'))));
  };
  return element(Fragment, null,
    element('button', getReferenceProps({ ref: refs.setReference, type: 'button', className: 'aw-term' }), label),
    open && element(FloatingPortal, null, element(FloatingFocusManager, { context, modal: false, initialFocus: -1 },
      element('div', getFloatingProps({ ref: refs.setFloating, style: floatingStyles, className: 'aw-card', 'aria-labelledby': titleId }),
        element('header', null, element('strong', { id: titleId }, name), entry.aliases?.length ? element('small', null, entry.aliases.join(' / ')) : null),
        element('p', { className: 'aw-summary' }, entry.summary),
        entry.details && element('details', null, element('summary', null, zh ? '补充说明' : 'Details'), element(Suspense, { fallback: null }, element(Markdown, null, entry.details))),
        rows('doc', zh ? '相关文档' : 'Documentation'), rows('resource', zh ? '外部资源' : 'Resources')))));
}
