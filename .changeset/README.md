# Changesets

Changesets is optional release tooling for versioned workspace packages.

- Run `pnpm changeset` when a publishable package changes.
- Run `pnpm version-packages` to consume changesets and update package
  versions and changelogs.
- Run `pnpm release` from an authenticated release environment to publish.

Repova packages are private by default and are never published accidentally.
To publish a package, first remove `"private": true` from that package, confirm
its name and exports, and configure npm authentication.

Application deployment is outside Changesets. Do not add apps to a changeset
unless a project intentionally versions them.
