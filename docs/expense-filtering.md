# Expense filtering

Narrow the expense list and the summary to just the expenses you care about. Filters are
reversible; clearing them restores the full view.

## What you can do

- Filter by category, a start and end date, a minimum and maximum amount, and a text
  search on the description.
- See how many expenses match as you filter.
- Clear every filter at once.

## How to use it

1. In the **Recent expenses** panel, use the row of controls above the list:
   - **All categories** selects a single category.
   - The two date fields set a start and an end date (inclusive).
   - **Min $** and **Max $** set an amount range.
   - The search box matches text in the description.
2. The list and the summary update as you change any control. The footer reads
   `Showing N expenses`.
3. Select **Clear filters** to reset everything, or select the **Clear filters** button in
   the empty state when nothing matches.

## Details

| Filter | Behavior |
|---|---|
| Category | Exact match on one category; **All categories** shows everything |
| From date | Includes expenses on or after this date |
| To date | Includes expenses on or before this date |
| Min amount | Includes expenses at or above this value |
| Max amount | Includes expenses at or below this value |
| Search | Case-insensitive substring match on the description |
| Combined | All filters apply together (AND) |

## What the filters affect

Filtering is applied before anything is drawn, so the filtered set drives all of these at
once:

- the expense list and the **Showing N expenses** count,
- **Total spent**, **Daily average**, **Transactions**, and **Top category**,
- the **By category** donut and its legend,
- the CSV export.

The **Spending over time** line chart is different: its range follows the **Last 7 / 30 /
90 days** selector rather than the filters, but it only plots expenses in the current
filtered set.

## Edge cases

- **Nothing matches:** the list is replaced by **No expenses match** with guidance to
  change filters and a **Clear filters** button.
- **No expenses at all:** the empty state reads **Nothing here yet** and offers **Add an
  expense** instead.
- **Category deleted while filtering by it:** that filter is cleared automatically.

## Accessibility

The results count is a polite live region, so screen readers announce the number of
matching expenses as it changes. Each filter control has its own accessible label.