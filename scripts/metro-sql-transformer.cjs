// Metro transformer that turns Drizzle's `.sql` migrations into modules exporting their text.
// Everything else goes to Expo's transformer. A Babel plugin would not run here: metro.config.js
// sets `enableBabelRCLookup: false`, so Metro ignores babel.config.js.
const upstream = require("@expo/metro-config/babel-transformer");

module.exports = {
  ...upstream,
  transform(args) {
    return upstream.transform(
      args.filename.endsWith(".sql") ? { ...args, src: `export default ${JSON.stringify(args.src)};` } : args,
    );
  },
};
