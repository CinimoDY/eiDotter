# When eiDotter has no component that fits

1. **Look first.** `llms.txt` in this package lists what the installed version has. The [changelog](https://github.com/CinimoDY/eiDotter/blob/main/CHANGELOG.md) shows what a newer version adds.
2. **Build your own** if nothing fits, in your project, with eiDotter's tokens. You do not need to ask.
3. **Report it** once it is in use: one issue per component, in the eiDotter project. Use the form below.
4. **Keep using yours.** If it becomes part of eiDotter, a release says so. Then replace yours with it, so that there is only one.

## What you report

Give the pattern, not your project's content.

- Invented examples only. Never real names of accounts, account numbers, prices or other private information, also not in a screenshot.
- Describe your subject only where the component makes no sense without it.
- If your project is private, its owner decides for each component whether it may become public.

## The form

The fields follow a component contract: they describe the component, not your code, so a report reads the same whether it was built in React, Swift or anything else.

```markdown
Title: <name of the component>

**What it is for:** one or two sentences, from the point of view of the person using it.
**Why nothing fitted:** what you tried, and what was missing.
**Parts:** what it is made of, top to bottom, for example title, list, empty message, button.
**Properties:** what can be set from outside: name, the values it takes, the default.
**States:** for example empty, loading, error, disabled, selected, and what changes in each.
**Words on screen:** every fixed text it shows, labels and messages included.
**Keyboard and screen reader:** how it is used without a mouse, and what is announced.
**Tokens it uses, and any value it needed that has no token:**
**Where it lives:** repository and file, and where in the page it is used.
**Public:** may it become public? yes, no, or not asked yet.
```

The same fields are the eiDotter project's issue template "New component", in Linear.
