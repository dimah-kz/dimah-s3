import { packageConfig } from "@workspace/tsdown-config";

export default packageConfig({
  entry: ["src/index.ts", "src/share.ts"],
  clientEntries: ["index", "share"],
});
