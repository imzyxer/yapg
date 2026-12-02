# YAPG

Yet another password generator. 
Utility with zero dependencies to generate strong passwords

[![yapg NPM](https://nodei.co/npm/@zyxer/yapg.png?downloads=true&downloadRank=true)](https://www.npmjs.com/package/@zyxer/yapg)

## Installation

YAPG uses the built-in Web Crypto API. It supports modern browsers and Node.js 19 or later with `globalThis.crypto.getRandomValues()` available.

###### NPM
`npm install --save @zyxer/yapg`

###### Yarn
`yarn add @zyxer/yapg`

## Examples

By default **yapg** doesn't require any options.

```javascript
import Generator from '@zyxer/yapg';
const pg = new Generator();
console.log(pg.generate()); // Output "hEg!@RJvb@ZBcF"
```

However, it's possible to pass options object to customize password.

```javascript
import Generator from '@zyxer/yapg';
const pg = new Generator({
  numbers: true,
  uppercase: true,
  lowercase: true,
  symbols: false, // Disable symbols
  length: 10,
  group: 0
});
console.log(pg.generate()); // Output "hEg5RJvbZB"
```

## Options

| Name      | Type    | Default | Description                                                                                                                                               |
|-----------|---------|---------|-----------------------------------------------------------------------------------------------------------------------------------------------------------|
| numbers   | boolean | `true`  | Enable/disable numbers (`0-9`)                                                                                                                            |
| uppercase | boolean | `true`  | Enable/disable uppercase (`A-Z`)                                                                                                                          |
| lowercase | boolean | `true`  | Enable/disable lowercase (`a-z`)                                                                                                                          |
| symbols   | boolean | `true`  | Enable/disable symbols (`!"#$%&'()*+,-.:;<=>?@^_{}~`)                                                                                                       |
| length    | integer | `12`    | Password length (does not take into account split into groups)                                                                                            |
| group     | integer | `4`     | Number of password characters per group. Set to `0` to disable grouping. |

When grouping is enabled, YAPG randomly chooses one separator per password. The default separator set is `!#$%&'*+,.:;=?@^-_~`. The selected separator is used between all groups. This also applies when `symbols` is disabled.

At the same total output length, grouping reduces password strength because it places a repeated separator at predictable positions. With the same `length` setting, grouping adds separators and keeps the number of independently generated password characters the same.

### Custom character ranges

Use `numbersRanges`, `uppercaseRanges`, `lowercaseRanges`, `symbolsRanges`, or
`groupSeparatorsRanges` to replace the corresponding default set. Each option
takes an array of inclusive UTF-16 code-unit ranges, with integer endpoints from
0 to 65535. A single character uses the same value for both endpoints. The
character-set flags still apply. An empty range list supplies no characters for
that set. An empty separator list disables separator insertion.

```js
const pg = new Generator({
  numbersRanges: [[50, 57]], // 2–9
  symbolsRanges: [[33, 33], [35, 35]], // ! and #
  groupSeparatorsRanges: [[46, 46]], // .
});
```

## License
[MIT LICENSE](https://github.com/imzyxer/yapg/blob/master/LICENSE)
