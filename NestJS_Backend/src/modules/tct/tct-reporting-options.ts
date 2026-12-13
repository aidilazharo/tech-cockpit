import { selectReportingContext } from './domain/br53-reporting-choices.js';
import { reportingFilter } from './domain/br77-filter-context.js';

export const LAYOUT = [
  { section: '1/5', title: 'Enterprise Outcomes', editable: true, cards: [
    { id: 'investment', label: 'Investment' }, { id: 'vonb', label: 'VONB' },
    { id: 'opex', label: 'OPEX Savings' }, { id: 'claims', label: 'Claims Savings' },
  ] },
  { section: '2/5', title: 'Technology Performance', editable: false, cards: [
    { id: 'innovation', label: 'Innovation and Adoption' }, { id: 'availability', label: 'Critical-System Availability' },
    { id: 'integration', label: 'Enterprise Integration' }, { id: 'expense', label: 'Technology Expense' },
    { id: 'legacy', label: 'Legacy Modernisation' },
  ] },
  { section: '3/5', title: 'Enterprise commentary', editable: true, cards: [
    { id: 'distribution', label: 'Distribution' }, { id: 'customer', label: 'Customer' },
    { id: 'operations', label: 'Operations and Employee' }, { id: 'healthcare', label: 'Healthcare' },
  ] },
  { section: '4/5', title: 'Technology capabilities', editable: true, cards: [
    { id: 'data-ai', label: 'Data and AI' }, { id: 'resilience', label: 'Resilience' },
    { id: 'tech-security', label: 'Technology and Security' }, { id: 'governance-financial', label: 'Governance and Financial' },
  ] },
] as const;

/** BR-074: the server response must preserve the source-defined section/card contract. */
export function matchesFixedReportingLayout(layout: readonly {
  section: string; title: string; editable: boolean;
  cards: readonly { id: string; label: string }[];
}[]): boolean {
  return layout.length === LAYOUT.length && LAYOUT.every((expected, index) => {
    const actual = layout[index];
    return actual.section === expected.section && actual.title === expected.title &&
      actual.editable === expected.editable && actual.cards.length === expected.cards.length &&
      expected.cards.every((card, cardIndex) =>
        actual.cards[cardIndex].id === card.id && actual.cards[cardIndex].label === card.label);
  });
}

/** BR-052: only these three Technology Performance cards accept narrative text. */
export function isPerformanceCommentaryCard(section: string, card: string): boolean {
  return section === '2/5' && ['innovation', 'integration', 'legacy'].includes(card);
}

export function isEditableCommentaryCard(section: string, card: string): boolean {
  return isPerformanceCommentaryCard(section, card) ||
    LAYOUT.some(group => group.editable && group.section === section && group.cards.some(item => item.id === card));
}

export const FUNCTIONS = ['All', 'Agency Distribution', 'Partnership Distribution', 'Corporate Solution', 'Technology',
  'Marketing', 'Operations', 'Health and Claims', 'Finance and Actuarial', 'Risk and Compliance',
  'Distribution', 'Customer', 'Healthcare'] as const;
export function reportingOptions(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en', { timeZone: 'Asia/Kuala_Lumpur', year: 'numeric', month: '2-digit' }).formatToParts(now);
  const year = parts.find(part => part.type === 'year')!.value;
  const month = parts.find(part => part.type === 'month')!.value;
  return { years: Array.from({ length: 4 }, (_, index) => String(Number(year) - 2 + index)),
    months: Array.from({ length: 12 }, (_, index) => String(index + 1).padStart(2, '0')),
    functions: [...FUNCTIONS], baseline: { year, month, function: 'All' as const }, layout: LAYOUT };
}
export function validContext(context: { year: string; month: string; function: string }) {
  const options = reportingOptions();
  return selectReportingContext(context.year, context.function, options.years, options.functions) !== null &&
    reportingFilter(context, options) !== null;
}
