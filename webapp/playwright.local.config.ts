import base from "./playwright.config";

export default {
  ...base,
  workers: 1,
  fullyParallel: false,
  use: { ...base.use, channel: "chrome" },
};
