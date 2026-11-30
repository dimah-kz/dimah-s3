---
packages:
  "@dimah-s3/db": minor
  "@dimah-s3/share": minor
---

### One CLI for db and share

`runCli` from `@dimah-s3/db/cli` takes a list of clients, such as `runCli([dimahS3Db, dimahS3Share])`, so a shared PostgreSQL schema no longer needs a script of its own around `generateSchema`. [runCli](https://s3.dimah.dev/docs/db/setup#runcli).

- **`generate`.** Writes every client into one file, `./db/dimah-s3.ts` by default, and declares a shared PostgreSQL schema once, so `drizzle-kit` accepts it.
- **`migrate`.** Migrates each client in order. `latest` applies to every client; otherwise pass one version per client, in the order of the list.
- **`argv`.** `runCli` from `@dimah-s3/db/cli` and `@dimah-s3/share/cli` take an optional command line, `process.argv` by default.
