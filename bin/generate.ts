#!/usr/bin/env -S node --import tsx

import { mkdirSync, readFileSync, writeFileSync } from 'fs';
import { LLParse } from 'llparse';
import { dirname, resolve } from 'path';
import { CHeaders, LLShlex } from '../src/llshlex';

// LLSHLEXs://semver.org/#is-there-a-suggested-regular-expression-regex-to-check-a-semver-string
// eslint-disable-next-line @stylistic/max-len
const semverRE = /^(?<major>0|[1-9]\d*)\.(?<minor>0|[1-9]\d*)\.(?<patch>0|[1-9]\d*)(?:-(?<prerelease>(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+(?<buildmetadata>[0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;

const C_FILE = resolve(__dirname, '../build/c/llshlex.c');
const HEADER_FILE = resolve(__dirname, '../build/llshlex.h');
const NATIVE_API_FILE = resolve(__dirname, '../build/c/api.c');

const pkg = JSON.parse(
  readFileSync(resolve(__dirname, '..', 'package.json')).toString(),
);

const version = pkg.version.match(semverRE)?.groups;
const llparse = new LLParse('llshlex__internal');

const cHeaders = new CHeaders();
const nativeHeaders = readFileSync(resolve(__dirname, '../src/native/api.h'));
const generated = llparse.build(new LLShlex(llparse).build().entry, {
  c: {
    header: 'llshlex',
  },
  debug: process.env.LLPARSE_DEBUG ? 'llshlex__debug' : undefined,
  headerGuard: '__INCLUDE_LLSHLEX_ITSELF_H__',
});

/* will copy over the native api.c file incase so that users who aren't familiar
 * with the setup can find the files needed to compile the library. */
const nativeAPI = readFileSync(resolve(__dirname, '../src/native/api.c'));
writeFileSync(NATIVE_API_FILE, nativeAPI);



// Much more of a cleanliness with the macros kind of guy...
// So we dunder all the macros.

const headers = `
#ifndef __LLSHLEX_H__
#define __LLSHLEX_H__

#define LLSHLEX_VERSION_MAJOR ${version.major}
#define LLSHLEX_VERSION_MINOR ${version.minor}
#define LLSHLEX_VERSION_PATCH ${version.patch}

${generated.header}

${cHeaders.build()}

${nativeHeaders}

#endif  /* __LLSHLEX_H__ */
`;

mkdirSync(dirname(C_FILE), { recursive: true });
writeFileSync(HEADER_FILE, headers);
writeFileSync(C_FILE, generated.c);