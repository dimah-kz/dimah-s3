import { packageConfig } from "@workspace/tsdown-config";

export default packageConfig({
  entry: {
    index: "src/index.ts",
    engine: "src/engine.ts",
  },
  clientEntries: ["index"],
});
