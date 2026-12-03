import { packageConfig } from "@workspace/tsdown-config";

export default packageConfig({
  // Only the bin is published. The snapshot script reads
  // `src/snapshot/transform.ts` as source.
  entry: { index: "src/index.ts" },
  platform: "node",
  target: "node22",
  banner: { js: "#!/usr/bin/env node" },
});
