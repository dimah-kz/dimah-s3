/// <reference types="node" />
import { createRequire } from "node:module";
import { packageConfig } from "@workspace/tsdown-config";

const { version } = createRequire(import.meta.url)("./package.json") as {
  version: string;
};

export default packageConfig({
  entry: [
    "src/index.ts",
    "src/cli.ts",
    "src/client/index.ts",
    "src/react/index.ts",
  ],
  clientEntries: ["react/index"],
  define: {
    __DIMAH_S3_SHARE_VERSION__: JSON.stringify(version),
  },
});
