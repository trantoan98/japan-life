// Default runtime config (overwritten cleanly in dist/js/config.js by scripts/build-web.mjs)
if (!Object.prototype.hasOwnProperty.call(window, '__JAPAN_LIFE_CONFIG__')) {
  Object.defineProperty(window, '__JAPAN_LIFE_CONFIG__', {
    value: Object.freeze({ mobileBuild: false, enableAdmin: false, billingMode: 'v1_free', appVersion: '1.0.0', appId: 'jp.japanlife.app' }),
    writable: false,
    configurable: false,
    enumerable: true,
  });
}
