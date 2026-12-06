/**
 * Baileys 7.0.2 depends on `whatsapp-rust-bridge`, whose package.json only declares the "import" export. The
 * application loads it fine (node resolves it as ESM), but tsx loads Baileys through the CommonJS resolver in the
 * tests and fails with ERR_PACKAGE_PATH_NOT_EXPORTED. Point that one package to its real entry file.
 * Loaded with `--require` by the test scripts (package.json), so it runs before any test or src module.
 */
const Module = require('module');
const path = require('path');

const original = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) {
  if (request === 'whatsapp-rust-bridge') {
    return path.join(path.dirname(require.resolve('baileys/package.json')), '..', 'whatsapp-rust-bridge', 'dist', 'index.js');
  }
  return original.call(this, request, ...rest);
};
