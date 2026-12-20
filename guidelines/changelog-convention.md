# The changelog convention (optional)

A way to write a changelog for the people who use your app. It is a suggestion: a project opts in, and using eiDotter does not require it. eiDotter's own changelog is written for developers and does not follow it.

```markdown
# Changelog

## Unreleased

## 1.4.0 - 2026-12-20

- **Tick comments off.** Press Done when a comment is dealt with. Before, comments stayed for ever. {tour: comments}
- {test} **Record twice.** Press R again to record a second take. — #45
```

1. **For the person using it.** What they can do now or what is different. Say what it was before when that helps. Work nobody can notice is left out.
2. **A title, then an explanation.** The title in bold, 45 characters at most, says what changed. One to four short sentences follow.
3. **One heading per release,** newest first: version or build, then the date it went out. `## 1.4.0 - 2026-12-20` or `## [Build 150] — 2026-12-20`.
4. **Groups are optional:** Added, Changed, Fixed, Removed. Useful from about six entries on.
5. **Marks,** never shown as text. `{test}` at the start: still to be tried on a real device, removed once that is done. `{tour: name}`: the app can show the place. `{demo: name}`: the app has a small drawing of it.
6. **Issue and pull request numbers** at the end after a dash. The app removes them.
7. **In the same change as the code,** under `Unreleased`. The release turns that into its heading.
8. **One file, every place:** the page in the app and the release notes are made from it.
9. **The newest release equals the app's version.**

A withdrawn release keeps its heading, with a line that says why.

## Opting in

Name the convention in your project's instructions (`CLAUDE.md` or `README.md`), with the release it starts from:

> Changelog: follows the eiDotter changelog convention since 1.4.0.

Older releases are not rewritten.
