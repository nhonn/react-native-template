const { withEntitlementsPlist } = require("expo/config-plugins");

/** Adds the Declared Age Range capability to the iOS target on prebuild. */
module.exports = function withAgeSignal(config) {
  return withEntitlementsPlist(config, (mod) => {
    mod.modResults["com.apple.developer.declared-age-range"] = true;
    return mod;
  });
};
