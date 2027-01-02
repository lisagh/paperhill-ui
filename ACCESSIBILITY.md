# Accessibility

The goal is WCAG 2.2 level AA. The keys and roles follow the [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/patterns/) (APG). This is not an audit.

Both versions follow the same rules. The React version leaves more to the browser: real checkboxes, radio buttons, sliders, dialogs and tables.

## Keys on the web

| Component | Keys |
|---|---|
| Checkbox | Space. Enter does nothing, as in the browser |
| Switch | Space or Enter |
| RadioGroup, SegmentedControl | Tab goes in and out. Arrows move and choose, and wrap around. Space chooses |
| Slider | Arrows: one step. Shift + arrow, Page Up, Page Down: a big step. Home, End: the ends |
| NumberField | Up, Down: one step. Page Up, Page Down: ten steps |
| Select | Down, Up, Enter, Space or a letter opens it. Arrows, Home, End and typing move. Enter or Space chooses. Escape closes without a change |
| Combobox | Typing filters. Down and Up move. Enter chooses. Escape goes back to the last choice |
| Calendar | Arrows: day and week. Home, End: the ends of the week. Page Up, Page Down: month. With Shift: year |
| Tabs | Left, Right, Home, End move and open |
| Menu | Down or Enter opens at the first item, Up at the last. Arrows, Home, End and typing move. Escape closes |
| Dialog, Drawer | Tab stays inside. Escape closes. The focus returns to what opened it |
| Popover, DatePicker | The focus moves in. Escape closes and gives it back |
| Tooltip | Shows on keyboard focus. Escape hides it, also when only the pointer is there |
| SignatureField | Drawing needs a pointer. The button beside it changes to a text field for the name, which needs only the keyboard |

## What came from reading other libraries

Read on 2026-12-30. The code here is new; the ideas are theirs.

| Rule | Seen in |
|---|---|
| A control works with `value` or with `defaultValue` | Radix Primitives (`useControllableState`), also MUI and Mantine |
| The focus is not lost when a button becomes disabled while in use | React Aria (`allowFocusWhenDisabled`) |
| Letters typed quickly belong together; the same letter again goes on | Radix Primitives (menu and select) |
| A number field is a text box, not `role="spinbutton"`, because VoiceOver cannot move to one. New values are read out instead. This differs from the APG | React Aria (`useNumberField`) |
| A filtered list says how many choices are left | React Aria (`useComboBox`) |
| A tooltip waits before it shows, and Escape always hides it | Radix Primitives, React Aria |
| Closing a message gives the focus back | React Aria (`useToastRegion`) |
| Taking off a tag moves the focus to the next one | React Aria tag groups |
| axe runs on every component in the tests | Ant Design (`accessibilityTest`) |
| Parts have names for style sheets (`data-part`) | shadcn/ui (`data-slot`) |

## What is checked

- `npm test` runs axe (WCAG 2.2 A and AA, and its best practices) on every component, with menus, lists and dialogs open, and tests the keys above.
- The React version has its own tests for the same rules, and the keys that come from the browser (radio buttons, sliders, Escape in a dialog) were tried in Chromium, Firefox and WebKit (Safari's engine). Safari does not focus a button that is clicked, so the components do it: otherwise a closed dialog could not give the focus back.
- The paper demo page was checked with axe in Chromium on all four backgrounds, and the React demo with all six themes. Every page of the website was checked with axe in Chromium, Firefox and WebKit, 1280 and 360 pixels wide.
- Text contrast in the paper style was computed against the lightest and darkest grain, not only the average color. Disabled text was left out.
- VoiceOver on macOS 15 read nine components in WebKit on 2026-12-31: Button, TextField, Checkbox, Tabs, Menu, Dialog, Combobox, DatePicker and Toast. The test (`tools/voiceover`, started by hand on GitHub) keeps what was said, such as "Care selected tab, 2 of 3" and "Delete this order? web alert dialog". When the menu opened, it said that one is in a menu; the names of the actions were heard with the arrow keys.

## What is not

- No person has used the components with a screen reader. The VoiceOver test covers nine of them on a Mac. NVDA, JAWS, TalkBack and VoiceOver on an iPhone have not been tried. Automatic checks find only part of the problems.
- The React version was only looked at briefly in Safari on an iPhone (simulator), and not on Android. The React Native version was not tried in Safari or Firefox.
- iOS and Android have not been opened. There the components use React Native's own accessibility properties, and nobody has tried them.
- Right-to-left languages: the arrow keys are not mirrored. The built-in words, such as "Close", are English only.
