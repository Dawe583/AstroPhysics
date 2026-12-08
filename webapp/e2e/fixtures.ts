import { expect, test as base, type Browser, type BrowserContextOptions } from "@playwright/test";

export type { Locator, Page } from "@playwright/test";
export { expect };

type IsolatedBrowserFixtures = {
  isolatedBrowser: Browser;
};

export const test = base.extend<IsolatedBrowserFixtures>({
  isolatedBrowser: async ({ playwright, browserName, headless, channel, launchOptions }, use) => {
    const options = { ...launchOptions };
    if (headless !== undefined) options.headless = headless;
    if (channel !== undefined) options.channel = channel;
    const browser = await playwright[browserName].launch(options);
    await use(browser);
    await browser.close();
  },
  context: async (
    {
      isolatedBrowser,
      acceptDownloads,
      bypassCSP,
      colorScheme,
      contrast,
      deviceScaleFactor,
      extraHTTPHeaders,
      forcedColors,
      hasTouch,
      geolocation,
      httpCredentials,
      ignoreHTTPSErrors,
      isMobile,
      javaScriptEnabled,
      locale,
      offline,
      permissions,
      proxy,
      reducedMotion,
      storageState,
      clientCertificates,
      timezoneId,
      userAgent,
      viewport,
      baseURL,
      serviceWorkers,
      contextOptions,
    },
    use,
  ) => {
    const options: BrowserContextOptions = { ...contextOptions };
    if (acceptDownloads !== undefined) options.acceptDownloads = acceptDownloads;
    if (bypassCSP !== undefined) options.bypassCSP = bypassCSP;
    if (colorScheme !== undefined) options.colorScheme = colorScheme;
    if (contrast !== undefined) options.contrast = contrast;
    if (deviceScaleFactor !== undefined) options.deviceScaleFactor = deviceScaleFactor;
    if (extraHTTPHeaders !== undefined) options.extraHTTPHeaders = extraHTTPHeaders;
    if (forcedColors !== undefined) options.forcedColors = forcedColors;
    if (geolocation !== undefined) options.geolocation = geolocation;
    if (hasTouch !== undefined) options.hasTouch = hasTouch;
    if (httpCredentials !== undefined) options.httpCredentials = httpCredentials;
    if (ignoreHTTPSErrors !== undefined) options.ignoreHTTPSErrors = ignoreHTTPSErrors;
    if (isMobile !== undefined) options.isMobile = isMobile;
    if (javaScriptEnabled !== undefined) options.javaScriptEnabled = javaScriptEnabled;
    if (locale !== undefined) options.locale = locale;
    if (offline !== undefined) options.offline = offline;
    if (permissions !== undefined) options.permissions = permissions;
    if (proxy !== undefined) options.proxy = proxy;
    if (reducedMotion !== undefined) options.reducedMotion = reducedMotion;
    if (storageState !== undefined) options.storageState = storageState;
    if (clientCertificates !== undefined) options.clientCertificates = clientCertificates;
    if (timezoneId !== undefined) options.timezoneId = timezoneId;
    if (userAgent !== undefined) options.userAgent = userAgent;
    if (viewport !== undefined) options.viewport = viewport;
    if (baseURL !== undefined) options.baseURL = baseURL;
    if (serviceWorkers !== undefined) options.serviceWorkers = serviceWorkers;
    const context = await isolatedBrowser.newContext(options);
    await use(context);
    await context.close();
  },
});
