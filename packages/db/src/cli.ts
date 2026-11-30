import { createCli } from "fumadb/cli";
import type { DimahS3DbClient } from "./fuma-db";

/*
 * FumaDB's `generateSchema`, so an app writes one file for several clients
 * from code, without depending on `fumadb` itself. `runCli` with a list of
 * clients does the same from the command line. The clients must share one
 * adapter.
 *
 *   const adapter = drizzleAdapter({ db: undefined, provider: "postgresql" });
 *   const { code } = generateSchema([
 *     DimahS3Db.names.schema("storage").client(adapter),
 *     DimahS3Share.names.schema("storage").client(adapter),
 *   ]);
 */
export { generateSchema } from "fumadb";

declare const __DIMAH_S3_DB_VERSION__: string;

/** A FumaDB client `runCli` takes in a list, such as `@dimah-s3/share`'s. */
type CliClient = Extract<
  Parameters<typeof createCli>[0]["db"],
  readonly unknown[]
>[number];

/**
 * Runs the FumaDB CLI for the @dimah-s3/db schema. `generate` writes the
 * Drizzle or Prisma schema for the client's adapter, and with Kysely, the SQL
 * that creates the tables. `migrate` creates them with Kysely; from code,
 * call `migrate(client)` from `@dimah-s3/db`.
 *
 * Pass a list to handle several clients that share one adapter, such as
 * `@dimah-s3/db` and `@dimah-s3/share`. `generate` then writes them into one
 * file, `./db/dimah-s3.ts` by default, declaring a shared PostgreSQL schema
 * once, and `migrate` migrates each one in order. `latest` applies to every
 * client; otherwise pass one version per client, in the order of the list.
 *
 * Generating does not query the database, so the clients can wrap an adapter
 * that has no connection yet.
 *
 * ```ts
 * // scripts/dimah-s3.mts
 * import { DimahS3Db } from "@dimah-s3/db";
 * import { drizzleAdapter } from "@dimah-s3/db/adapters/drizzle";
 * import { runCli } from "@dimah-s3/db/cli";
 *
 * await runCli(DimahS3Db.client(drizzleAdapter({ db: undefined, provider: "postgresql" })));
 * ```
 *
 * `node scripts/dimah-s3.mts generate latest -o db/dimah-s3.ts`
 *
 * @param argv - the command line, `process.argv` by default
 */
export function runCli(
  clients: DimahS3DbClient | readonly CliClient[],
  argv?: string[],
): Promise<void> {
  const list = Array.isArray(clients)
    ? (clients as readonly CliClient[])
    : null;
  const { main } = createCli(
    list
      ? {
          db: [...list],
          command: "dimah-s3",
          description: "FumaDB CLI for @dimah-s3/db and the clients beside it",
          version: __DIMAH_S3_DB_VERSION__,
        }
      : {
          db: clients as DimahS3DbClient,
          command: "dimah-s3-db",
          description: "FumaDB CLI for @dimah-s3/db",
          version: __DIMAH_S3_DB_VERSION__,
        },
  );

  return main(argv);
}
