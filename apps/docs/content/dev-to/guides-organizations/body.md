In a team app, some files belong to a person, such as an avatar, and some to the organization, such as its logo or shared documents. Give each route one owner. This guide builds on [Authentication](https://s3.dimah.dev/docs/guides/authentication) and uses Better Auth's [organization plugin](https://www.better-auth.com/docs/plugins/organization).

We recommend the [`db()`](https://s3.dimah.dev/docs/db) plugin for organization files. It records the owner of every file and checks it on every call, so your routes carry no ownership code, and it adds a file list and a quota per organization. [Without db()](https://s3.dimah.dev/docs/guides/organizations#without-db) shows the alternative.

### Add the organization to locals

Read the active organization in the same instance guard as the user:

**`lib/s3.ts`**

```ts
import { dimahS3, s3Error } from "@dimah-s3/server";
import { auth } from "@/lib/auth";

declare module "@dimah-s3/server" {
  interface DimahS3Locals {
    userId?: string;
    organizationId?: string;
  }
}

export const s3 = dimahS3({
  // client, bucket, routes
  guard: async ({ request, locals }) => {
    if (locals.userId) return;
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) throw s3Error("UNAUTHORIZED");
    return {
      locals: {
        userId: session.user.id,
        organizationId: session.session.activeOrganizationId ?? undefined,
      },
    };
  },
});
```

With Clerk, `auth()` returns the active organization as `orgId`.

### Give each route an owner

[Authentication](https://s3.dimah.dev/docs/guides/authentication#give-each-file-an-owner) scoped every file to its user. Resolve the scope from the route instead: the organization for its routes, the user for the rest.

**`lib/s3.ts`**

```ts
import { db } from "@dimah-s3/db";
import { dimahS3Db } from "@/lib/dimah-s3-db";

// Files on these routes belong to the active organization.
const organizationRoutes = new Set(["documents", "logo"]);

export const s3 = dimahS3({
  // client, bucket, guard, routes
  plugins: [
    db({
      client: dimahS3Db,
      resolveScope: ({ route, locals }) => {
        if (route && organizationRoutes.has(route)) {
          return locals.organizationId ? `org:${locals.organizationId}` : null;
        }
        return locals.userId ? `user:${locals.userId}` : null;
      },
    }),
  ],
});
```

- Each file's row keeps the scope that uploaded it. A caller from another organization gets `404 OBJECT_NOT_FOUND`, so download and delete need no check of yours.
- A user who switches organizations reaches the new organization's files, and no longer the old one's.
- Cap each organization's storage with [`quota`](https://s3.dimah.dev/docs/db/api#quota), which receives the resolved scope.
- Folder calls name no route, so they resolve to the user here. For one folder tree per organization, return the organization's scope for every call, as in [File manager](https://s3.dimah.dev/docs/guides/file-manager).

### Allow writes by permission

Members read the organization's files. Uploads and deletes need a permission, checked in a route guard that every organization route shares:

**`lib/s3-guards.ts`**

```ts
import { s3Error, type Guard, type RouteGuardContext } from "@dimah-s3/server";
import { auth } from "@/lib/auth";

export const organizationGuard: Guard<RouteGuardContext> = async ({
  request,
  locals,
  operation,
}) => {
  if (!locals.organizationId) throw s3Error("FORBIDDEN");
  if (operation === "download" || operation === "file") return;
  const { success } = await auth.api.hasPermission({
    headers: request.headers,
    body: {
      organizationId: locals.organizationId,
      permissions: { organization: ["update"] },
    },
  });
  if (!success) throw s3Error("FORBIDDEN");
};
```

- A route guard runs on every call to its route, after the instance guard. `operation` names the call, so one guard can let reads through and check writes.
- `organization: ["update"]` is a permission of the default owner and admin roles. For a permission of your own, such as `file: ["upload"]`, define it with Better Auth's access control.

### Add an organization route

**`lib/s3.ts`**

```ts
import { route } from "@dimah-s3/server";
import { organizationGuard } from "@/lib/s3-guards";

export const s3 = dimahS3({
  // client, bucket, guard, plugins
  routes: {
    documents: route({
      guard: organizationGuard,
      upload: {
        maxFileSize: 50 * 1024 * 1024, // 50 MB
        // documents/{organizationId}/{uuid}/{name}
        object: ({ locals }) => ({ keyFolder: locals.organizationId }),
      },
      download: true,
      delete: true,
    }),
  },
});
```

`db()` checks ownership by scope, so `download: true` and `delete: true` are safe here. `keyFolder` only keeps the bucket organized by organization.

## Without db()

Without the plugin, nothing records who owns a key. Key the route's objects under the organization, as above, and check that folder on download and delete:

**`lib/s3.ts`**

```ts
// Keys of the documents route: documents/{organizationId}/{uuid}/{name}
function assertOrganizationKey(key: string, organizationId?: string) {
  if (!organizationId || !key.startsWith(`documents/${organizationId}/`)) {
    throw s3Error("FORBIDDEN");
  }
}

documents: route({
  guard: organizationGuard,
  upload: {
    maxFileSize: 50 * 1024 * 1024,
    object: ({ locals }) => ({ keyFolder: locals.organizationId }),
  },
  download: {
    guard: ({ key, locals }) =>
      assertOrganizationKey(key, locals.organizationId),
  },
  delete: {
    guard: ({ key, locals }) =>
      assertOrganizationKey(key, locals.organizationId),
  },
}),
```

The server writes every key under the uploader's organization, so the prefix check is an ownership check. You give up the file list, folders, and quotas that `db()` adds, unless you keep your own [file records](https://s3.dimah.dev/docs/guides/file-records) with an `organizationId` column.

## Check it works

1. As a member without the permission, upload to `documents`. The server answers `403` with the code `FORBIDDEN`.
2. As an admin, upload a file. Its key starts with `documents/{organizationId}/`, its row has the scope `org:{organizationId}`, and every member can download it.
3. Switch to another organization, and download that key. The server answers `404` with the code `OBJECT_NOT_FOUND`.

## Next steps

More in the docs:

- [Profile pictures and logos](https://s3.dimah.dev/docs/guides/profile-pictures): A user's avatar and an organization's logo, on a public bucket.
- [File manager](https://s3.dimah.dev/docs/guides/file-manager): Folders, search, move, and quotas on the db() plugin.
- [Database](https://s3.dimah.dev/docs/db): What the db() plugin records, and how it checks ownership.

---

I maintain dimah-s3, the open-source (MIT) library this guide uses. This guide is a page of the [dimah-s3 docs](https://s3.dimah.dev/docs/guides/organizations), where it stays up to date.

{% github dimah-kz/dimah-s3 %}
