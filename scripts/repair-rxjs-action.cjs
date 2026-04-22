'use strict';

const fs = require('fs');
const path = require('path');

const actionSource = `'use strict';

Object.defineProperty(exports, "__esModule", { value: true });
exports.Action = void 0;

const Subscription_1 = require("../Subscription");

class Action extends Subscription_1.Subscription {
  constructor(scheduler, work) {
    super();
  }

  schedule(state, delay = 0) {
    return this;
  }
}

exports.Action = Action;
`;

const argvPayloadSource = `'use strict';

Object.defineProperty(exports, "__esModule", { value: true });
exports.argPrefix = void 0;
exports.compress = compress;
exports.decompress = decompress;

const zlib_1 = require("zlib");

exports.argPrefix = '--brotli-base64-config=';

function compress(object) {
  return (0, zlib_1.brotliCompressSync)(Buffer.from(JSON.stringify(object), 'utf8'), {
    [zlib_1.constants.BROTLI_PARAM_QUALITY]: zlib_1.constants.BROTLI_MIN_QUALITY,
  }).toString('base64');
}

function decompress(str) {
  return JSON.parse(
    (0, zlib_1.brotliDecompressSync)(Buffer.from(str, 'base64')).toString(),
  );
}
`;

function findFiles(rootDir, fileName, matcher) {
  const results = [];

  function walk(dir) {
    if (!fs.existsSync(dir)) {
      return;
    }

    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        walk(fullPath);
        continue;
      }

      if (entry.isFile() && entry.name === fileName && matcher(fullPath)) {
        results.push(fullPath);
      }
    }
  }

  walk(rootDir);
  return results;
}

function ensureSiblingFiles(mapFiles, targetName, contents) {
  let repaired = 0;

  for (const mapFile of mapFiles) {
    const target = path.join(path.dirname(mapFile), targetName);

    if (fs.existsSync(target)) {
      continue;
    }

    fs.writeFileSync(target, contents, 'utf8');
    repaired += 1;
  }

  return repaired;
}

const nodeModulesDir = path.join(process.cwd(), 'node_modules');

const rxjsActionMaps = findFiles(nodeModulesDir, 'Action.js.map', (fullPath) =>
  fullPath.includes(`${path.sep}rxjs${path.sep}dist${path.sep}cjs${path.sep}internal${path.sep}scheduler${path.sep}`),
);

const tsNodeArgvMaps = findFiles(nodeModulesDir, 'argv-payload.js.map', (fullPath) =>
  fullPath.includes(`${path.sep}ts-node${path.sep}dist${path.sep}child${path.sep}`),
);

const repairedRxjs = ensureSiblingFiles(rxjsActionMaps, 'Action.js', actionSource);
const repairedTsNode = ensureSiblingFiles(tsNodeArgvMaps, 'argv-payload.js', argvPayloadSource);

if (repairedRxjs > 0) {
  console.log(`Repaired ${repairedRxjs} missing rxjs Action.js file(s).`);
}

if (repairedTsNode > 0) {
  console.log(`Repaired ${repairedTsNode} missing ts-node argv-payload.js file(s).`);
}
