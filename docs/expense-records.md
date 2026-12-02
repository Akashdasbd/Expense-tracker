# Expense records

Record what you spend, then edit or remove it. Each expense keeps a date, a category, an
amount, and a short description.

## What you can do

- Add an expense with a description, amount, category, and date.
- Edit any existing expense; the form reopens with its current values.
- Delete an expense, with a confirmation step and a short undo window.
- Export the expenses currently shown to a CSV file.

## How to use it

1. Select **Add expense** in the header. The form opens as a modal dialog.
2. Fill in **Description** (up to 80 characters), **Amount ($)**, **Category**, and
   **Date**. The amount must be greater than zero.
3. Select **Save expense**. The expense appears at the top of the list, and the summary,
   charts, and counts update.
4. To change one, select the pencil button on its row. The form opens titled **Edit
   expense** with the current values; **Save changes** writes them back.
5. To remove one, select the trash button on its row. A dialog asks **Delete this
   expense?** and names the expense and its amount. Select **Delete** to confirm.

## Details

| Item | Behavior |
|---|---|
| Description limit | 80 characters; trimmed before saving |
| Amount | Must be greater than zero; two decimal places |
| Date | Defaults to today when adding |
| Category | Chosen from your current categories; **Other** is always available |
| Sort order | Newest date first; ties broken by most recently created |
| Save feedback | A toast reads **Expense added** or **Changes saved** |

## Delete and undo

After you confirm a delete, the expense is removed immediately and a toast reads
`Deleted "<description>"` with an **Undo** button. The toast stays for six seconds.

- Select **Undo**, or press **Ctrl+Z** (**Cmd+Z** on a Mac), to restore the expense to its
  previous position.
- Undo is ignored while a dialog is open or while you are typing in a field.

## Export

**Export CSV** in the header downloads the expenses that match your current filters as a
file named `penny-expenses.csv`. The button is disabled when there are no expenses. The
file has the columns Date, Category, Description, and Amount.

## Where the data lives

Expenses are saved in the browser's local storage under the key `expense-tracker:v1` as a
JSON array. Each record has `id`, `date`, `category`, `amount`, `description`, and
`createdAt`. Nothing leaves the device.

If local storage is blocked, a warning banner appears and changes will not survive a
refresh.

## Edge cases

- **Empty list:** a placeholder reads **Nothing here yet** with an **Add an expense**
  button.
- **Validation errors:** each field shows its own message, for example **Add a short
  description.**, **Enter an amount above zero.**, **Choose a category.**, or **Choose a
  date.** The first invalid field receives focus.
- **Category deleted later:** an expense whose category was removed is shown under
  **Other**.

## Accessibility

- The add/edit form is a native modal dialog. Focus moves to the description field on
  open and returns to the control that opened it on close.
- Escape closes the dialog.
- Changes are announced to screen readers through a polite live region.