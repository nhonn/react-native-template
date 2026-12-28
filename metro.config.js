const { getDefaultConfig } = require("expo/metro-config");
const { withTamagui } = require("@tamagui/metro-plugin");
const { withNanoIcons } = require("react-native-nano-icons/metro");

const config = getDefaultConfig(__dirname);

// Metro replaces its base `nonInlinedRequires` list when a transform option is
// supplied, so the React/React Native entries must be repeated here.
const nonInlinedRequires = [
  "React",
  "react",
  "react/jsx-dev-runtime",
  "react/jsx-runtime",
  "react-compiler-runtime",
  "react-native",
];

config.transformer = {
  ...config.transformer,
  // Set before withTamagui, which wraps it.
  babelTransformerPath: require.resolve("./scripts/metro-sql-transformer.cjs"),
  getTransformOptions: async () => ({
    transform: {
      experimentalImportSupport: true,
      inlineRequires: true,
      nonInlinedRequires,
    },
  }),
  maxWorkerCount: require("node:os").cpus().length,
  enableBabelRCLookup: false,
  enableBabelRuntime: false,
};

config.serializer = {
  ...config.serializer,
};

config.resolver = {
  ...config.resolver,
  assetExts: [...(config.resolver?.assetExts || []), "bin"],
  sourceExts: [...(config.resolver?.sourceExts || []), "mjs", "sql"],
};

config.watchFolders = [];

module.exports = withTamagui(
  withNanoIcons(config, {
    iconSets: [{ inputDir: "./assets/icons/ui", fontFamily: "ui" }],
  }),
  {
    components: ["tamagui", "@tamagui/tailwind"],
    config: "./tamagui.config.ts",
  },
);
