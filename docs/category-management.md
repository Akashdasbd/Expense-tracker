# Category management

Add your own categories, rename them, and remove ones you no longer use, so expenses are
grouped the way you think about them. Categories also drive the colors used in the list and
charts.

## What you can do

- Add a new category.
- Rename a category you created; every expense, form option, filter, and chart follows the
  new name.
- Delete a category you created and choose which category its expenses move to.
- See how many expenses use each category.
- Keep the built-in **Other** category, which can't be renamed or deleted.

## How to use it

1. Open the category manager:
   - On a wide screen, select **Categories** in the left sidebar.
   - On a smaller screen, select the tag button in the header (it reads **Categories**
     when there is room for the label).
2. The **Categories** dialog lists every category with its icon, name, and expense count.
3. To add one, type a name in **New category** and select **Add**. The new category appears
   in the list and immediately becomes available in the expense form and the filter.
4. To rename one, select the pencil button on its row. That row becomes a text field holding
   the current name, already selected, with **Save** and **Cancel** buttons. Type the new
   name and select **Save**, or press Enter. Select **Cancel**, or press Escape, to leave the
   name as it was.
5. To delete one, select the trash button on its row. A confirmation dialog names the
   category. If the category has expenses, the dialog also asks where they should go: choose
   a destination and select **Delete and move**. If it has no expenses, select **Delete**.

## Details

| Item | Behavior |
|---|---|
| Name limit | 24 characters; trimmed before saving when adding and when renaming |
| Duplicate names | Rejected, compared case-insensitively |
| Errors | **Enter a name.** for a blank name, **That category already exists.** for a duplicate |
| Rename field | Prefilled with the current name and selected, so typing replaces it |
| Renaming to the same name | The edit row closes and nothing else changes |
| What a rename keeps | The category's icon and its color |
| New category color | Assigned automatically from a built-in palette (the first unused color) |
| New category icon | Assigned automatically from a built-in set of icons |
| Default category | **Other** shows a **Default** badge and has no rename or delete button |
| Transfer dropdown | **Move these expenses to** lists every other category, with **Other** preselected |
| Confirmation | Deleting asks first, then reports the result in the dialog, the page toast, and the dialog's status line |

## Renaming a category

A rename is applied everywhere at once. Expenses filed under the old name are refiled under
the new one, so the expense list, totals, and charts group by the new name; the expense form
and the category filter offer it too. If the expense filter is currently set to the category
you rename, the filter follows it to the new name. Amounts and dates are untouched - only the
label changes.

The dialog's status line reports the change, for example `Renamed "Groceries" to Food.`

## Deleting a category that has expenses

Deleting a category never deletes expenses. When the category is in use, the confirmation
dialog asks where they should go: **Move these expenses to** lists every other category,
with **Other** preselected, and the confirm button reads **Delete and move**. Confirm, and
the expenses are refiled under the destination you chose.

Leaving the preselected **Other** is the same outcome as before, but it is now your choice
rather than automatic. After the move, totals and charts are unchanged; only the grouping
changes, and the result is reported as e.g. `Deleted "Groceries" · moved 3 to Transport`.

If you are filtering by the deleted category, the filter is cleared (it does not follow the
expenses to their new category).

A category with no expenses gets a simpler confirmation with a single line of text, no
dropdown, and a **Delete** button.

## Where the data lives

Categories are saved in the browser's local storage under the key
`expense-tracker:categories:v1` as a JSON array. Each entry has `name`, `color`, and
`icon`. Expenses stay under `expense-tracker:v1`. Nothing leaves the device.

Renaming and deleting both rewrite the affected expense records as well as the category
list: a rename changes the `name` of one category entry and the `category` of each expense
filed under it, and a delete removes the category entry and points its expenses at the
destination you picked.

On first run the app seeds the eight default categories: Food, Transport, Housing,
Utilities, Health, Entertainment, Shopping, and Other. **Other** is always restored on load
even if the saved list is missing it, and a corrupt or unreadable list falls back to the
defaults.

## Edge cases

- **No categories saved yet:** the defaults are used.
- **Renaming to the same name:** the edit row closes, and no toast, announcement, or change
  follows.
- **A name that differs only by capitalisation:** rejected as a duplicate, because names are
  compared case-insensitively.
- **Starting a second rename:** selecting the pencil on another row switches that row into
  edit mode; anything typed in the first row is dropped.
- **A category you delete:** gone from the list, the expense form, and the filter, and it
  stays gone after a refresh. Its expenses are not deleted; they carry the destination you
  chose.
- **Storage blocked:** a warning banner appears and changes will not survive a refresh.

## Accessibility

- The manager is a native modal dialog. Focus moves to the new-category field on open and
  returns to the control that opened it on close. Escape closes it.
- The rename pencil buttons name their category in their accessible label (for example,
  "Rename Food category"), and the inline field is labelled "Rename Food" too.
- The rename row is fully keyboard operable: Enter in the field saves, and Escape cancels the
  edit without closing the dialog. An error message appears in an alert element tied to the
  field, so it is announced when it appears.
- After a successful rename, focus returns to that row's pencil button. After **Cancel** or
  Escape, it returns to the **New category** field.
- Delete buttons name their category in their accessible label (for example, "Delete Food
  category").
- The transfer dropdown is a native select bound to the visible **Move these expenses to**
  label. It only exists in the confirmation for a category that has expenses; when it is
  there, focus lands on the confirm button, so Enter confirms the preselected destination.
  Escape, **Cancel**, or clicking the backdrop dismisses the confirmation without moving
  anything.
- Adding, renaming, and deleting announce their result through a polite live region, and a
  short status line inside the dialog confirms the last change.
