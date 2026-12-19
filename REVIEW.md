# Review

@CODING_STANDARDS.md

This file holds the review policy of this repository. The rules for the code are
in `CODING_STANDARDS.md`.

## What blocks a merge

- A crash, for example an index outside its list.
- A link or source that lets an unsafe URL through.
- A change that breaks an import, a prop or a build of a site that uses the
  package, without a deprecated alias.
- Files that would be lost, for example under `docs/`.

Past reviews treated findings of these kinds as blocking (#284, #321).
