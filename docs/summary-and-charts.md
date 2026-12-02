# Summary and charts

A read of where your money is going: four headline figures plus two charts, all driven by
the expenses currently shown.

## What you can see

- **Total spent** for the current view.
- **Daily average** across the days the expenses span.
- **Transactions**, the number of expenses shown.
- **Top category**, your largest spending area with its share.
- **By category**, a donut chart and legend of spend per category.
- **Spending over time**, a line chart of daily spending.

## How to use it

The summary sits above the expense list and updates on its own whenever expenses are added,
edited, deleted, or filtered. There is nothing to switch on.

For the line chart, use the selector in its corner to choose **Last 7 days**, **Last 30
days** (the default), or **Last 90 days**. The chart redraws for that window.

## Details

| Figure | How it is calculated |
|---|---|
| Total spent | Sum of the amounts in the current view |
| Daily average | Total divided by the number of calendar days between the earliest and latest expense in the view (at least one day) |
| Transactions | Count of expenses in the view |
| Top category | The category with the largest total; its subtitle shows the amount and percent of spend |
| By category | One donut slice per category, largest first, with the legend showing percent and amount |
| Spending over time | One point per day across the selected range, showing that day's total |

Each category keeps its own color, taken from the category's definition, so the same color
appears in the list, the legend, and the donut.

## Edge cases

- **No expenses in view:** figures show `$0.00` and `0`; the top category reads `—`.
- **No category to chart:** the donut area reads **Add expenses to see your breakdown.**
- **Charts need a network connection to load:** shown if the chart library could not be
  fetched. The figures still work.

## Accessibility

Both charts carry a descriptive label so their content is available to screen readers, and
the figures are plain text. Animation is turned off when the operating system asks for
reduced motion.