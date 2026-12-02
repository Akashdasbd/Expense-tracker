# Keyboard shortcuts

Small, keyboard-first ways to move faster without reaching for the mouse. Today there is
one direct shortcut plus the undo combination.

## What you can do

- Press `/` to open the **Add expense** dialog from anywhere on the page.
- Press **Ctrl+Z** (**Cmd+Z** on a Mac) to undo the last expense deletion.

## How to use it

1. Make sure focus is not inside a text field — click empty space on the page, or press
   Tab until focus is on the page itself.
2. Press `/`. The **Add an expense** dialog opens with the description field ready.
3. Fill in the details and press **Save expense**, as usual.

## Details

| Shortcut | Action |
|---|---|
| `/` | Opens the **Add an expense** dialog |
| Ctrl+Z / Cmd+Z | Restores the most recently deleted expense, within a few seconds |

## When the `/` shortcut is ignored

The shortcut is deliberately careful so it never fires where it would be disruptive. It
does nothing when:

- focus is in an input, a select, a textarea, or any editable region, so typing a slash
  in a field types a slash;
- the add, delete-confirmation, or category dialog is already open;
- Ctrl, Cmd, or Alt is held down (those combinations belong to the browser or other
  shortcuts).

When it does fire, it also stops the browser's own quick-find behaviour so the page does
not jump to a search box.

## Edge cases

- **Pressing `/` twice:** the second press is ignored because the dialog is already open.
- **Inside the expense form:** a slash typed into any field is entered as text, never
  treated as the shortcut.
- **No dialogs open, but focus on a button:** pressing `/` still opens the dialog, because
  a button is not a text field.

## Accessibility

The shortcut only acts when focus is not in a text field, so it does not interfere with
keyboard or assistive-technology users typing or navigating form controls. The dialog it
opens is a native modal that traps and restores focus.