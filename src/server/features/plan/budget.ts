// Budget split: a deterministic allocator, a checker that audits any split (the AI's included) and a repair that always
// returns a split that sums to the budget. The model may reshape the split; it may never break these rules.
import { BUDGET_CATEGORY_LABELS, BUDGET_DEFAULT_REASONS } from '../../../shared/catalog/categories';
import {
  BUDGET_CATEGORIES,
  EVENT_PROFILES,
  type BudgetCategory,
} from '../../../shared/catalog/event-profiles';
import { MIN_CONTINGENCY_SHARE, SHARE_BAND } from '../../../shared/limits';
import type { BudgetLine, Finding } from '../../../shared/schemas/plan';
import type { EventRequest } from '../../../shared/schemas/request';
import { ruleFinding, type CheckContext } from './findings';

type Amounts = Record<BudgetCategory, number>;
interface Bounds {
  readonly min: number;
  readonly max: number;
}

const MAX_FIT_PASSES = 20;

/** Lowest and highest rupee amount a category may take for this event. */
export function boundsFor(request: EventRequest, category: BudgetCategory): Bounds {
  const share = EVENT_PROFILES[request.eventType].shares[category];
  const lowShare =
    category === 'contingency'
      ? Math.max(share * SHARE_BAND.low, MIN_CONTINGENCY_SHARE)
      : share * SHARE_BAND.low;
  return {
    min: Math.ceil(lowShare * request.budget),
    max: Math.floor(share * SHARE_BAND.high * request.budget),
  };
}

function emptyAmounts(): Amounts {
  return Object.fromEntries(BUDGET_CATEGORIES.map((category) => [category, 0])) as Amounts;
}

/** Sum the lines per category (duplicates merge) so the checks see one amount each. */
function amountsOf(lines: readonly BudgetLine[]): Amounts {
  const amounts = emptyAmounts();
  for (const line of lines) amounts[line.category] += line.amount;
  return amounts;
}

function total(amounts: Amounts): number {
  return BUDGET_CATEGORIES.reduce((sum, category) => sum + amounts[category], 0);
}

/** Guideline split by largest remainder, so the whole-rupee amounts add up exactly. */
export function allocateBudget(request: EventRequest): BudgetLine[] {
  const shares = EVENT_PROFILES[request.eventType].shares;
  const exact = BUDGET_CATEGORIES.map((category) => ({
    category,
    value: shares[category] * request.budget,
  }));
  const amounts = emptyAmounts();
  for (const { category, value } of exact) amounts[category] = Math.floor(value);
  const byRemainder = [...exact].sort((a, b) => (b.value % 1) - (a.value % 1));
  const leftover = request.budget - total(amounts);
  for (let i = 0; i < leftover; i += 1) {
    const slot = byRemainder[i % byRemainder.length];
    if (slot) amounts[slot.category] += 1;
  }
  return linesFrom(amounts, {});
}

function linesFrom(
  amounts: Amounts,
  reasons: Partial<Record<BudgetCategory, string>>,
): BudgetLine[] {
  return BUDGET_CATEGORIES.map((category) => ({
    category,
    amount: amounts[category],
    reason: reasons[category] ?? BUDGET_DEFAULT_REASONS[category],
  }));
}

function percent(amount: number, budget: number): number {
  return Math.round((amount / budget) * 100);
}

function bandFinding(ctx: CheckContext, category: BudgetCategory, amount: number): Finding | null {
  const { min, max } = boundsFor(ctx.request, category);
  if (amount >= min && amount <= max) return null;
  const budget = ctx.request.budget;
  const label = BUDGET_CATEGORY_LABELS[category];
  const range = `${String(percent(min, budget))}-${String(percent(max, budget))}%`;
  return ruleFinding(ctx, {
    code: 'budget_share_out_of_band',
    area: 'budget',
    severity: 'blocking',
    message: `${label} is ${String(percent(amount, budget))}% of the budget; a ${EVENT_PROFILES[ctx.request.eventType].label.toLowerCase()} normally keeps it within ${range}.`,
  });
}

function cateringFloorFinding(ctx: CheckContext, amounts: Amounts): Finding | null {
  const perGuest = amounts.catering / ctx.request.guests;
  const floor = EVENT_PROFILES[ctx.request.eventType].minCateringPerGuest;
  if (perGuest >= floor) return null;
  return ruleFinding(ctx, {
    code: 'budget_catering_floor',
    area: 'budget',
    severity: 'advice',
    message: `Food comes to about ₹${String(Math.round(perGuest))} a guest, under the ₹${String(floor)} this kind of event needs. Trim the guest list or raise the budget.`,
  });
}

function completenessFindings(present: ReadonlySet<BudgetCategory>, ctx: CheckContext): Finding[] {
  return BUDGET_CATEGORIES.filter((category) => !present.has(category)).map((category) =>
    ruleFinding(ctx, {
      code: 'budget_category_missing',
      area: 'budget',
      severity: 'blocking',
      message: `The split has no ${BUDGET_CATEGORY_LABELS[category]} line.`,
    }),
  );
}

function sumFinding(amounts: Amounts, ctx: CheckContext): Finding[] {
  const sum = total(amounts);
  if (sum === ctx.request.budget) return [];
  return [
    ruleFinding(ctx, {
      code: 'budget_sum',
      area: 'budget',
      severity: 'blocking',
      message: `The lines add up to ₹${String(sum)} but the budget is ₹${String(ctx.request.budget)}.`,
    }),
  ];
}

/** Audit a budget split: all categories present, sums to the budget, each share in its band. */
export function checkBudget(lines: readonly BudgetLine[], ctx: CheckContext): Finding[] {
  const amounts = amountsOf(lines);
  const present = new Set(lines.map((line) => line.category));
  const bands = [...present].map((category) => bandFinding(ctx, category, amounts[category]));
  return [
    ...completenessFindings(present, ctx),
    ...sumFinding(amounts, ctx),
    ...bands.filter((finding): finding is Finding => finding !== null),
    ...[cateringFloorFinding(ctx, amounts)].filter(
      (finding): finding is Finding => finding !== null,
    ),
  ];
}

function clampAll(amounts: Amounts, request: EventRequest): Amounts {
  const clamped = emptyAmounts();
  for (const category of BUDGET_CATEGORIES) {
    const { min, max } = boundsFor(request, category);
    clamped[category] = Math.min(max, Math.max(min, amounts[category]));
  }
  return clamped;
}

/** Move the sum toward the budget, spreading the gap over categories that still have room. */
function fitToTotal(amounts: Amounts, request: EventRequest): Amounts {
  const fitted = { ...amounts };
  for (let pass = 0; pass < MAX_FIT_PASSES; pass += 1) {
    const gap = request.budget - total(fitted);
    if (gap === 0) break;
    const room = BUDGET_CATEGORIES.map((category) => {
      const { min, max } = boundsFor(request, category);
      return { category, room: gap > 0 ? max - fitted[category] : fitted[category] - min };
    }).filter((entry) => entry.room > 0);
    const totalRoom = room.reduce((sum, entry) => sum + entry.room, 0);
    if (totalRoom === 0) break;
    for (const { category, room: available } of room) {
      const share = Math.max(1, Math.floor((Math.abs(gap) * available) / totalRoom));
      const step = Math.min(available, share, Math.abs(request.budget - total(fitted)));
      fitted[category] += Math.sign(gap) * step;
    }
  }
  return fitted;
}

/** Always returns a complete split inside every band that sums to the budget, keeping the reasons that were given. */
export function repairBudget(lines: readonly BudgetLine[], request: EventRequest): BudgetLine[] {
  const reasons: Partial<Record<BudgetCategory, string>> = {};
  for (const line of lines) reasons[line.category] ??= line.reason;
  const fitted = fitToTotal(clampAll(amountsOf(lines), request), request);
  return linesFrom(fitted, reasons);
}
