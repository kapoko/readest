const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

// In the 0.12.26 webpack build, the synthetic namespace for the callable
// node:stream export drops Readable and pipeline. Load the CommonJS export
// directly in each bundled copy of publicFetch to retain both properties.
const server = '/app/apps/readest-app/.next/server';
const routes = [
  'pages/api/kosync.js',
  'pages/api/bookorbit.js',
  'pages/api/grimmory.js',
  'pages/api/send/fetch-url.js',
  'app/api/opds/proxy/route.js',
];

const streamModule = '57075:a=>{a.exports=require("node:stream")}';
const bundledImport = '.then(c.t.bind(c,57075,23))';
const directImport = '.then(c.bind(c,57075))';

for (const route of routes) {
  const file = join(server, route);
  const bundle = readFileSync(file, 'utf8');
  if (!bundle.includes(streamModule) || bundle.split(bundledImport).length !== 2) {
    throw new Error(`Unexpected Readest bundle: ${route}`);
  }
  writeFileSync(file, bundle.replace(bundledImport, directImport));
}
