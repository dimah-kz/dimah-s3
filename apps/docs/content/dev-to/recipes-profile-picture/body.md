This recipe adds a profile picture to a Next.js app. The user clicks their picture and picks a new one. The server checks the image, saves its key on the user, and deletes the previous picture, and the new one shows everywhere the app renders the avatar.

It builds on [Upload files with Better Auth, Clerk, or Auth.js](https://s3.dimah.dev/docs/recipes/auth), which provides `getUserId` and the guard that sets `locals.userId`. The examples use Prisma; any database works the same way.

### Add a column for the key

Give your user table a nullable `avatarKey` column: `avatarKey String?` in Prisma, or `avatarKey: text("avatar_key")` in Drizzle. It holds the picture's object key. Store the key, not a URL: the URL is signed and expires.

### Create the avatar route

Add an `avatar` route next to your others in `lib/s3.ts`:

**`lib/s3.ts`**

```ts
import { dimahS3, route, s3Error } from "@dimah-s3/server";
import { prisma } from "@/lib/prisma";

export const s3 = dimahS3({
  // client, bucket, and the guard from the auth recipe
  routes: {
    avatar: route({
      upload: {
        fileTypes: ["image/png", "image/jpeg", "image/webp"],
        maxFileSize: 4 * 1024 * 1024, // 4 MB
        // Checks the first bytes, so a renamed file is refused.
        verifyContent: true,
        object: async ({ locals }) => {
          const user = await prisma.user.findUnique({
            where: { id: locals.userId! },
          });
          return {
            // avatar/users/{userId}/{uuid}/{name}
            keyFolder: `users/${locals.userId}`,
            // Deleted once the new picture is confirmed.
            previousKey: user?.avatarKey ?? undefined,
          };
        },
        onConfirmed: async ({ key, locals }) => {
          await prisma.user.update({
            where: { id: locals.userId! },
            data: { avatarKey: key },
          });
        },
      },
      // Any signed-in user may see an avatar.
      download: true,
      delete: {
        guard: ({ key, locals }) => {
          if (!key.startsWith(`avatar/users/${locals.userId}/`)) {
            throw s3Error("FORBIDDEN");
          }
        },
        onDeleted: async ({ locals }) => {
          await prisma.user.update({
            where: { id: locals.userId! },
            data: { avatarKey: null },
          });
        },
      },
    }),
  },
});
```

- `verifyContent` reads the first bytes of the stored object and deletes a file that is not the image its type claims, with `FILE_CONTENT_MISMATCH`.
- `previousKey` tells the server which object the new one replaces. It deletes it after every `onConfirmed` hook has succeeded, so a failed save keeps the old picture.
- `onConfirmed` runs at least once per upload. Setting `avatarKey` to the same key twice is harmless.

### Add the picker

Read the current key in a Server Component, and pass it to [`AvatarUpload`](https://s3.dimah.dev/docs/ui/components/avatar-upload), which shows the picture and uploads a new one when clicked:

**`app/settings/page.tsx`**

```tsx
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/session";
import { ProfilePhoto } from "./profile-photo";

export default async function SettingsPage() {
  const userId = await getUserId(await headers());
  if (!userId) redirect("/sign-in");

  const user = await prisma.user.findUnique({ where: { id: userId } });
  return <ProfilePhoto avatarKey={user?.avatarKey ?? null} />;
}
```

**`app/settings/profile-photo.tsx`**

```tsx
"use client";

import { useDelete, useUpload } from "@dimah-s3/react";
import { AvatarUpload, UploadToasts } from "@dimah-s3/ui";
import { useRouter } from "next/navigation";

export function ProfilePhoto({ avatarKey }: { avatarKey: string | null }) {
  const router = useRouter();
  const upload = useUpload({ route: "avatar", accept: ["image/*"] });
  const { remove } = useDelete({ route: "avatar" });

  return (
    <div className="flex items-center gap-4">
      <AvatarUpload
        upload={upload}
        route="avatar"
        objectKey={avatarKey}
        label="Change profile picture"
        onUploaded={() => router.refresh()}
      />
      {avatarKey ? (
        <button
          type="button"
          onClick={async () => {
            await remove(avatarKey);
            router.refresh();
          }}
        >
          Remove picture
        </button>
      ) : null}
      <UploadToasts upload={upload} />
    </div>
  );
}
```

The server has saved the key by the time `onUploaded` runs, so the refresh reads the new one.

### Show the picture anywhere

The bucket is private, so the picture needs a signed URL. [`ObjectImage`](https://s3.dimah.dev/docs/ui/components/object-image) signs one on the `avatar` route, signs it again before it expires, and shares it with every other image of the same object:

**`components/user-avatar.tsx`**

```tsx
"use client";

import { ObjectImage } from "@dimah-s3/ui";

export function UserAvatar({ avatarKey }: { avatarKey: string | null }) {
  return (
    <ObjectImage
      route="avatar"
      objectKey={avatarKey}
      alt=""
      className="size-8 rounded-full object-cover"
      fallback={<div className="bg-muted size-8 rounded-full" />}
    />
  );
}
```

## Check it works

1. Pick a picture. It shows on the button, and `avatarKey` is set.
2. Pick another one. Under `avatar/users/{your id}/` in the bucket, only the new object is left.
3. Rename a text file to `photo.png` and pick it. The upload fails with `FILE_CONTENT_MISMATCH`, and the old picture stays.
4. Click **Remove picture**. The object is gone, and the button shows its placeholder.

## Good to know

- dimah-s3 stores the image as uploaded. For thumbnails or other sizes, put an image service in front of the bucket.
- With the [`db()` plugin](https://s3.dimah.dev/docs/db), downloads reach only the owner's own objects, so other users cannot load the picture. Set `plugins: { db: false }` on this route to keep avatars visible to everyone signed in. The delete guard above still checks ownership.

## Next steps

More in the docs:

- [Avatar Upload](https://s3.dimah.dev/docs/ui/components/avatar-upload): Sizes, shapes, and every prop of the picture button.
- [Object Image](https://s3.dimah.dev/docs/ui/components/object-image): Images from a private bucket, with a fallback and refresh.
- [Routes](https://s3.dimah.dev/docs/server/routes#replace-an-object): Fixed keys, previousKey, and the other ways to replace an object.

---

I maintain dimah-s3, the open-source (MIT) library this guide uses. This guide is a page of the [dimah-s3 docs](https://s3.dimah.dev/docs/recipes/profile-picture), where it stays up to date.

{% github dimah-kz/dimah-s3 %}
