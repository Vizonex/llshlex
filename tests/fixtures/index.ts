import fs from 'fs';
import { Fixture, FixtureResult } from 'llparse-test-fixture';
import * as path from 'path';
import { LLParse } from 'llparse';
import llshlex, { LLShlex } from '../../src/llshlex';
import { Dot } from 'llparse-dot';


const BUILD_DIR = path.join(__dirname, '..', 'tmp');
const CHEADERS_FILE = path.join(BUILD_DIR, 'cheaders.h');

const cheaders = new llshlex.CHeaders().build();
try {
  fs.mkdirSync(BUILD_DIR);
} catch {
  // no-op
}
fs.writeFileSync(CHEADERS_FILE, cheaders);


const fixtures = new Fixture({
  buildDir: path.join(__dirname, 'tmp'),
  extra: [
    '-msse4.2',
    '-DLLSHLEX__TEST',
    '-DLLPARSE__ERROR_PAUSE=' + llshlex.constants.ERROR.PAUSED,
    '-include', CHEADERS_FILE,
    path.join(__dirname, 'extra.c'),
  ],
  maxParallel: process.env.LLPARSE_DEBUG ? 1 : undefined,
});


// builds the C binary once and returns something you can .check() against
export async function build(): Promise<FixtureResult> {
    const p = new LLParse();
    let shlex = new LLShlex(p);
 
    const start = shlex.build().entry;
 
    const dot = new Dot();
        fs.writeFileSync(path.join(BUILD_DIR, 'llshlex.dot'),
    dot.build(start));

    return fixtures.build(
          p.build(start, { c: { header: 'llshlex' } }), 'llshlex'
      );
}

