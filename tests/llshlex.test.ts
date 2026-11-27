import { describe, before, it} from 'node:test';
import { build } from './fixtures';
import { FixtureResult } from 'llparse-test-fixture';

describe('llshlex', () => {
  let binary: FixtureResult;

  // build the parser once before all tests
  before(async () => {
    binary = await build();
  });

  /* TODO: (Vizonex) add more as time goes on... */
  it('splits simple words on spaces', async () => {
    await binary.check('hello world', [
      'off=0 len=5 token="hello"',
      'off=6 len=5 token="world"',
    ]);
  });

  it('keeps quoted text together', async () => {
    await binary.check('echo "hello world"', [
      'off=0 len=4 token="echo"',
      'off=5 len=13 token="hello world"',
    ]);
  });

  it('handles single quotes', async () => {
    await binary.check("ls 'my file.txt'", [
      'off=0 len=2 token="ls"',
      'off=3 len=12 token="my file.txt"',
    ]);
  });

  it('handles escaped spaces', async () => {
    await binary.check('cat file\\ name', [
      'off=0 len=3 token="cat"',
      'off=4 len=9 token="file name"',
    ]);
  });

  it('ignores extra whitespace', async () => {
    await binary.check('  a   b  ', [
      'off=2 len=1 token="a"',
      'off=6 len=1 token="b"',
    ]);
  });

  it('returns an empty result for empty input', async () => {
    await binary.check('', ['']);
  });


  it('handles python code snippets and escapes string correctly.', async () => {
    await binary.check('python -c "a = input()\nprint(f\\\'hello {a}\\\')"',
      [
        'off=0 len=6 token="python"',
        'off=7 len=2 token="-c"', 
        'off=9 len=33 token="a = input() print(f\'hello {a}\')"'
      ]
    );
  })
});
