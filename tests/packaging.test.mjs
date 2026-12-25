import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

const EXPECTED_ANDROID_STRINGS_DIRS = [
  'values',
  'values-vi',
  'values-ja',
  'values-en',
  'values-zh-rCN',
  'values-ko',
  'values-fil',
  'values-ne',
  'values-in',
  'values-my',
  'values-pt-rBR',
];

const EXPECTED_IOS_LPROJ = [
  'vi',
  'ja',
  'en',
  'zh-Hans',
  'ko',
  'fil',
  'ne',
  'id',
  'my',
  'pt-BR',
];

const EXPECTED_MIPMAPS = {
  'mipmap-mdpi': { icon: 48, fg: 108 },
  'mipmap-hdpi': { icon: 72, fg: 162 },
  'mipmap-xhdpi': { icon: 96, fg: 216 },
  'mipmap-xxhdpi': { icon: 144, fg: 324 },
  'mipmap-xxxhdpi': { icon: 192, fg: 432 },
};

function readPngHeader(filePath) {
  const buf = fs.readFileSync(filePath);
  assert.equal(
    buf.subarray(0, 8).toString('hex'),
    '89504e470d0a1a0a',
    `Invalid PNG signature: ${filePath}`,
  );
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    bitDepth: buf[24],
    colorType: buf[25],
  };
}

function validateXmlFile(filePath) {
  execFileSync(
    'python3',
    ['-c', 'import sys, xml.etree.ElementTree as ET; ET.parse(sys.argv[1])', filePath],
    { stdio: 'pipe' },
  );
}

function parsePlistFile(filePath) {
  const out = execFileSync(
    'python3',
    [
      '-c',
      'import json, plistlib, sys; print(json.dumps(plistlib.load(open(sys.argv[1], "rb"))))',
      filePath,
    ],
    { encoding: 'utf8' },
  );
  return JSON.parse(out);
}

describe('dist/ mobile build output', () => {
  it('dist/index.html has strict CSP, loads ./js/config.js, has zero inline scripts, and zero forbidden tokens', () => {
    const htmlPath = path.join(DIST, 'index.html');
    assert.ok(fs.existsSync(htmlPath), 'dist/index.html must exist');
    const html = fs.readFileSync(htmlPath, 'utf8');

    assert.match(html, /http-equiv=["']Content-Security-Policy["']/i);
    assert.match(html, /default-src 'self'/);
    assert.match(html, /script-src 'self'(?!\s*'unsafe-inline')/);
    assert.match(html, /object-src 'none'/);
    assert.match(html, /connect-src 'self' https:\/\/api\.open-meteo\.com https:\/\/open\.er-api\.com/);

    assert.match(html, /<script\s+src=["']\.\/js\/config\.js(?:\?[^"']*)?["']\s*><\/script>/);
    assert.ok(!html.includes('APP_CONFIG_PLACEHOLDER'), 'APP_CONFIG_PLACEHOLDER must not remain');
    assert.ok(!html.includes('role-switch-btn'), 'static role-switch-btn must not exist');

    const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
    assert.ok(scripts.length >= 2, 'Expected config.js and app.js script tags');
    for (const [, attrs, body] of scripts) {
      assert.match(attrs, /\bsrc=["'][^"']+["']/i, `Inline script forbidden: <script${attrs}>`);
      assert.equal(body.trim(), '', `Script tag with src must have empty body: <script${attrs}>`);
    }
  });

  it('dist/js/config.js freezes mobileBuild: true, enableAdmin: false, billingMode: v1_free', () => {
    const cfgPath = path.join(DIST, 'js', 'config.js');
    assert.ok(fs.existsSync(cfgPath), 'dist/js/config.js must exist');
    const code = fs.readFileSync(cfgPath, 'utf8');

    const win = {};
    vm.runInNewContext(code, { window: win });

    const desc = Object.getOwnPropertyDescriptor(win, '__JAPAN_LIFE_CONFIG__');
    assert.ok(desc, '__JAPAN_LIFE_CONFIG__ must be defined on window');
    assert.equal(desc.writable, false);
    assert.equal(desc.configurable, false);
    assert.equal(Object.isFrozen(win.__JAPAN_LIFE_CONFIG__), true);
    assert.equal(win.__JAPAN_LIFE_CONFIG__.mobileBuild, true);
    assert.equal(win.__JAPAN_LIFE_CONFIG__.enableAdmin, false);
    assert.equal(win.__JAPAN_LIFE_CONFIG__.billingMode, 'v1_free');
  });

  it('dist/js/views/admin.js is a stripped stub with 6 exports and zero admin CRUD tokens', () => {
    const adminPath = path.join(DIST, 'js', 'views', 'admin.js');
    assert.ok(fs.existsSync(adminPath), 'dist/js/views/admin.js must exist');
    const src = fs.readFileSync(adminPath, 'utf8');

    const expectedExports = [
      'renderAdminUsers',
      'renderAdminCourses',
      'renderAdminVideos',
      'renderAdminExams',
      'renderAdminPayments',
      'renderAdminRevenue',
    ];
    for (const fn of expectedExports) {
      assert.match(src, new RegExp(`export\\s+function\\s+${fn}\\b`), `Missing export ${fn}`);
    }

    const forbiddenTokens = ['deleteCourse', 'deleteUser', 'approvePayment', 'csvCell', 'addExam', 'editCourse'];
    for (const tok of forbiddenTokens) {
      assert.ok(!src.includes(tok), `Admin CRUD token "${tok}" leaked into mobile stub`);
    }
    assert.ok(src.length < 2000, `Mobile admin stub unexpectedly large: ${src.length} bytes`);
  });

  it('dist/sw.js precaches all JS modules and JPG fallbacks and enforces https: for external API hosts', () => {
    const swPath = path.join(DIST, 'sw.js');
    assert.ok(fs.existsSync(swPath), 'dist/sw.js must exist');
    const sw = fs.readFileSync(swPath, 'utf8');

    assert.match(sw, /url\.protocol\s*===\s*'https:'\s*&&\s*EXTERNAL_API_HOSTS\.has\(url\.hostname\)/);
    assert.ok(!sw.includes('__PRECACHE_MODULES__'), 'PRECACHE placeholder must be expanded');

    const match = sw.match(/const\s+PRECACHE_ASSETS\s*=\s*\[([\s\S]*?)\];/);
    assert.ok(match, 'PRECACHE_ASSETS array must exist');
    const entries = [...match[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]);
    assert.ok(entries.length > 30, `Expected >30 precache entries, got ${entries.length}`);

    for (const entry of entries) {
      const target = entry === './' ? path.join(DIST, 'index.html') : path.join(DIST, entry.replace(/^\.\//, ''));
      assert.ok(fs.existsSync(target) && fs.statSync(target).size > 0, `Missing precache entry: ${entry}`);
    }

    for (const required of [
      './js/app.js',
      './js/config.js',
      './js/store.js',
      './js/views/admin.js',
      './assets/hero_japan_life.jpg',
      './assets/course_jlpt.jpg',
      './assets/course_life_tokyo.jpg',
      './assets/course_tokutei.jpg',
    ]) {
      assert.ok(entries.includes(required), `dist/sw.js missing precache entry: ${required}`);
    }
  });
});

describe('PWA, Capacitor, and image assets', () => {
  it('capacitor.config.json is configured properly for mobile release', () => {
    const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'capacitor.config.json'), 'utf8'));
    assert.equal(cfg.appId, 'jp.japanlife.app');
    assert.equal(cfg.webDir, 'dist');
    assert.equal(cfg.server?.androidScheme, 'https');
    assert.equal(cfg.android?.allowMixedContent, false);
    assert.equal(cfg.android?.webContentsDebuggingEnabled, false);
  });

  it('manifest.webmanifest is valid JSON and all referenced icons exist', () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8'));
    assert.ok(manifest.name && manifest.short_name && manifest.start_url);
    assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 3);
    for (const icon of manifest.icons) {
      const target = path.join(ROOT, icon.src.replace(/^\.\//, ''));
      assert.ok(fs.existsSync(target) && fs.statSync(target).size > 0, `Missing manifest icon: ${icon.src}`);
    }
  });

  it('preserves all 4 original JPGs and provides WebP assets strictly < 25% of JPG size', () => {
    for (const base of ['course_jlpt', 'course_life_tokyo', 'course_tokutei', 'hero_japan_life']) {
      const jpgPath = path.join(ROOT, 'assets', `${base}.jpg`);
      const webpPath = path.join(ROOT, 'assets', `${base}.webp`);
      assert.ok(fs.existsSync(jpgPath), `Missing JPG: ${base}.jpg`);
      assert.ok(fs.existsSync(webpPath), `Missing WebP: ${base}.webp`);

      const jpgSize = fs.statSync(jpgPath).size;
      const webpSize = fs.statSync(webpPath).size;
      assert.ok(jpgSize > 0 && webpSize > 0);
      assert.ok(
        webpSize < jpgSize * 0.25,
        `${base}.webp (${webpSize}B) should be < 25% of ${base}.jpg (${jpgSize}B)`,
      );
    }

    for (const splash of ['splash-light.png', 'splash-dark.png']) {
      const p = path.join(ROOT, 'assets', 'splash', splash);
      assert.ok(fs.existsSync(p) && fs.statSync(p).size > 0, `Missing splash: ${splash}`);
    }
    for (const icon of ['apple-touch-icon.png', 'favicon-32.png', 'icon-192.png', 'icon-512.png', 'icon-512-maskable.png']) {
      const p = path.join(ROOT, 'assets', 'icons', icon);
      assert.ok(fs.existsSync(p) && fs.statSync(p).size > 0, `Missing icon: ${icon}`);
    }
  });
});

describe('Android & iOS native packaging', () => {
  it('validates AndroidManifest.xml, file_paths.xml, variables.gradle, 11 strings.xml, and mipmap PNG sizes', () => {
    const manifestPath = path.join(ROOT, 'android/app/src/main/AndroidManifest.xml');
    validateXmlFile(manifestPath);
    const manifestXml = fs.readFileSync(manifestPath, 'utf8');
    assert.match(manifestXml, /android:allowBackup="false"/);
    assert.match(manifestXml, /android:usesCleartextTraffic="false"/);
    assert.match(manifestXml, /android:screenOrientation="unspecified"/);

    const filePathsPath = path.join(ROOT, 'android/app/src/main/res/xml/file_paths.xml');
    validateXmlFile(filePathsPath);
    const filePathsXml = fs.readFileSync(filePathsPath, 'utf8');
    assert.match(filePathsXml, /path="exports\/"/);
    assert.ok(!filePathsXml.includes('path="."'), 'file_paths.xml must stay scoped to exports/');

    const gradleVars = fs.readFileSync(path.join(ROOT, 'android/variables.gradle'), 'utf8');
    assert.match(gradleVars, /targetSdkVersion\s*=\s*35\b/);

    for (const dir of EXPECTED_ANDROID_STRINGS_DIRS) {
      const stringsPath = path.join(ROOT, 'android/app/src/main/res', dir, 'strings.xml');
      assert.ok(fs.existsSync(stringsPath), `Missing Android strings.xml: ${dir}`);
      validateXmlFile(stringsPath);
    }

    for (const [dir, sizes] of Object.entries(EXPECTED_MIPMAPS)) {
      const baseDir = path.join(ROOT, 'android/app/src/main/res', dir);
      for (const name of ['ic_launcher.png', 'ic_launcher_round.png']) {
        const hdr = readPngHeader(path.join(baseDir, name));
        assert.equal(hdr.width, sizes.icon, `${dir}/${name} width`);
        assert.equal(hdr.height, sizes.icon, `${dir}/${name} height`);
      }
      const fgHdr = readPngHeader(path.join(baseDir, 'ic_launcher_foreground.png'));
      assert.equal(fgHdr.width, sizes.fg, `${dir}/ic_launcher_foreground.png width`);
      assert.equal(fgHdr.height, sizes.fg, `${dir}/ic_launcher_foreground.png height`);
    }
  });

  it('validates iOS Info.plist, PrivacyInfo.xcprivacy, 10 InfoPlist.strings, and opaque RGB AppIcon-1024.png', () => {
    const infoPlist = parsePlistFile(path.join(ROOT, 'ios/App/App/Info.plist'));
    assert.equal(infoPlist.CFBundleIdentifier, 'jp.japanlife.app');
    assert.deepEqual(infoPlist.CFBundleLocalizations, EXPECTED_IOS_LPROJ);
    assert.deepEqual(infoPlist.UIRequiredDeviceCapabilities, ['arm64']);
    assert.equal('NSUserTrackingUsageDescription' in infoPlist, false);

    const privacy = parsePlistFile(path.join(ROOT, 'ios/App/App/PrivacyInfo.xcprivacy'));
    assert.equal(privacy.NSPrivacyTracking, false);
    assert.deepEqual(privacy.NSPrivacyTrackingDomains, []);

    for (const lproj of EXPECTED_IOS_LPROJ) {
      const stringsFile = path.join(ROOT, 'ios/App/App', `${lproj}.lproj`, 'InfoPlist.strings');
      assert.ok(fs.existsSync(stringsFile) && fs.statSync(stringsFile).size > 0, `Missing ${lproj}.lproj/InfoPlist.strings`);
    }

    const appIcon = readPngHeader(path.join(ROOT, 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-1024.png'));
    assert.equal(appIcon.width, 1024);
    assert.equal(appIcon.height, 1024);
    assert.equal(appIcon.colorType, 2, 'AppIcon-1024.png must be opaque RGB (colorType 2, no alpha channel)');
  });
});

describe('Store metadata & legal docs', () => {
  it('store-metadata/locales.json covers all 10 locales within Apple/Google length limits', () => {
    const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'store-metadata/locales.json'), 'utf8'));
    assert.equal(meta.appId, 'jp.japanlife.app');
    const expected = ['vi', 'ja', 'en', 'zh-CN', 'ko', 'fil', 'ne', 'id', 'my', 'pt-BR'];
    assert.deepEqual(Object.keys(meta.locales), expected);

    for (const code of expected) {
      const entry = meta.locales[code];
      assert.ok(entry.title && entry.title.length <= 30, `${code} title exceeds 30 chars (${entry.title?.length})`);
      assert.ok(
        entry.shortDescription && entry.shortDescription.length <= 80,
        `${code} shortDescription exceeds 80 chars (${entry.shortDescription?.length})`,
      );
      assert.ok(
        entry.fullDescription && entry.fullDescription.length <= 4000,
        `${code} fullDescription exceeds 4000 chars (${entry.fullDescription?.length})`,
      );
      assert.ok(
        entry.keywords && entry.keywords.length <= 100,
        `${code} keywords exceeds 100 chars (${entry.keywords?.length})`,
      );
      assert.ok(entry.releaseNotes && entry.releaseNotes.length <= 500, `${code} releaseNotes length`);
    }
  });

  it('docs/PRIVACY_POLICY.md discloses Google Fonts and localStorage', () => {
    const doc = fs.readFileSync(path.join(ROOT, 'docs/PRIVACY_POLICY.md'), 'utf8');
    assert.match(doc, /Google Fonts/i);
    assert.match(doc, /localStorage/);
  });
});
