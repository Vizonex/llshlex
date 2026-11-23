import {
  type IntDict, 
  ERROR
} from './constants';

type Encoding = 'none' | 'hex';

/* Code borrowed from llhttp 
  https://github.com/nodejs/llhttp/blob/main/src/llhttp/c-headers.ts
*/

export class CHeaders {
  public build(): string {
    let res = '';

    res += '#ifndef __LLSHLEX_C_HEADERS__\n';
    res += '#define __LLSHLEX_C_HEADERS__\n';

    res += '#ifdef __cplusplus\n';
    res += 'extern "C" {\n';
    res += '#endif\n';

    res += '\n';
    res += this.buildEnum("llshlex_errno", 'SLE', ERROR);
    res += '\n';
    res += this.buildMap("SHLEX_ERRNO", ERROR);
    res += '\n';

    res += '#ifdef __cplusplus\n';
    res += '}  /* extern "C" */\n';
    res += '#endif\n';
    res += '#endif  /* __LLSHLEX_C_HEADERS__ */\n';

    return res;
  }

  private buildEnum(name: Lowercase<string>, prefix: string, map: IntDict,
                    encoding: Encoding = 'none'): string {
    let res = '';

    for (const [ key, value ] of Object.entries(map).sort((a,b) => a[1] - b[1])) {
      if (res !== "") {
        res += ',\n';
      }

      res += `  ${prefix}_${key.replace(/-/g, '')} = `

      if (encoding === 'hex') {
        res += `0x${value.toString(16)}`;
      } else {
        res += value;
      }
    }

    return `enum ${name} {\n${res}\n};\ntypedef enum ${name} ${name}_t;\n`;
  }

  private buildMap(name: Uppercase<string>, map: IntDict): string {
    let res = '';

    res += `#define ${name}_MAP(XX) \\\n`;
    for (const [ key, value ] of Object.entries(map).sort((a,b) => a[1] - b[1])) {
      res += `  XX(${value}, ${key.replace(/-/g, '')}, ${key}) \\\n`;
    }
    res += '\n';

    return res;
  }

  private maxValue(map: IntDict): number {
    return Math.max(...Object.values(map));
  }
}