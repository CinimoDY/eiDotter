import React from 'react';
import { render, screen } from '@testing-library/react';
import { Breadcrumb } from './Breadcrumb';
import { Pager } from './Pager';
import { TimelineContainer } from './TimelineContainer';
import { spanNames } from './TimelineContainer/components/labels';

/** Two of a kind on one page are told apart by what they show, without a label from the page. */
const names = (role: string) => screen.getAllByRole(role).map((e) => e.getAttribute('aria-label'));
const entry = (id: string, date: string) => ({ id, date, title: id, kind: 'article' as const });

it('two pagers and two breadcrumbs have different names', () => {
  render(
    <>
      <Pager position="March 2026" />
      <Pager position="Step 2 of 5" />
      <Pager position={<b>Any node</b>} />
      <Pager position="March 2026" label="Months" />
      <Breadcrumb trail={[]} currentLabel="Rice" />
      <Breadcrumb trail={[]} currentLabel="Beans" aria-label="Recipe" />
    </>,
  );
  expect(names('navigation')).toEqual(['Pagination: March 2026', 'Pagination: Step 2 of 5', 'Pagination', 'Months', 'Breadcrumb: Rice', 'Recipe']);
});

it('a timeline is named after its years; a given name wins', () => {
  const entries = [entry('a', '2024-05-01'), entry('b', '2026-02-01')];
  render(
    <>
      <TimelineContainer mode="static" entries={entries} />
      <TimelineContainer mode="static" entries={entries.slice(0, 1)} />
      <TimelineContainer mode="static" entries={entries} labels={{ timeline: 'Verlauf' }} />
    </>,
  );
  expect(names('region')).toEqual(['Timeline: 2024 to 2026', 'Timeline: 2024', 'Verlauf']);
  expect(spanNames([{ date: 'no date' }])).toEqual({});
});
