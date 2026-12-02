export type TGeneratorOptions = {
  numbers: boolean;
  uppercase: boolean;
  lowercase: boolean;
  symbols: boolean,
  length: number;
  group: number;
  numbersRanges?: TRanges;
  uppercaseRanges?: TRanges;
  lowercaseRanges?: TRanges;
  symbolsRanges?: TRanges;
  groupSeparatorsRanges?: TRanges;
};

type TRange = [number, number];
type TRanges = TRange[];
type TRangeCollection = TRanges[];

export class Generator {
  protected options: TGeneratorOptions = {
    numbers: true,
    uppercase: true,
    lowercase: true,
    symbols: true,
    length: 12,
    group: 4,
  };

  public constructor(options?: Partial<TGeneratorOptions>) {
    this.options = Object.assign({}, this.options, options);
  }

  public generate() {
    const rangeCollections = this.getRangeCollection();
    const charMap = [...new Set(this.getCharMap(rangeCollections))];
    if (charMap.length === 0) return '';

    const crypto = globalThis.crypto;
    if (typeof crypto?.getRandomValues !== 'function') {
      throw new Error('YAPG requires Web Crypto (crypto.getRandomValues).');
    }

    const random = new Uint32Array(1);
    const range = 2 ** 32;
    const randomIndex = (size: number) => {
      // Reject the incomplete final block so each index has the same probability.
      const limit = range - (range % size);
      do {
        crypto.getRandomValues(random);
      } while (random[0] >= limit);
      return random[0] % size;
    };

    const password: string[] = [];
    while (password.length < this.options.length) {
      password.push(charMap[randomIndex(charMap.length)]);
    }
    const value = password.join('');
    if (!this.options.group) return value;

    const re = new RegExp(`[\\s\\S]{1,${this.options.group}}`, 'g');
    const groups = value.match(re);
    if (!groups || groups.length < 2) return value;

    const separators = [...new Set(this.getCharsByRanges(this.groupSeparatorsRanges))];
    if (separators.length === 0) return value;

    return groups.join(separators[randomIndex(separators.length)]);
  }

  protected getRangeCollection(): TRangeCollection {
    const collection = [];
    if (this.options.numbers) collection.push(this.numbersRanges);
    if (this.options.uppercase) collection.push(this.uppercaseRanges);
    if (this.options.lowercase) collection.push(this.lowercaseRanges);
    if (this.options.symbols) collection.push(this.symbolsRanges);
    return collection;
  }

  /** Default digits: 0–9. */
  private get numbersRanges(): TRanges {
    return this.options.numbersRanges ?? [[48, 57]];
  }

  /** Default uppercase letters: A–Z. */
  private get uppercaseRanges(): TRanges {
    return this.options.uppercaseRanges ?? [[65, 90]];
  }

  /** Default lowercase letters: a–z. */
  private get lowercaseRanges(): TRanges {
    return this.options.lowercaseRanges ?? [[97, 122]];
  }

  /** Default symbols: !"#$%&'()*+,-. :;<=>?@ ^_` {|}~ (spaces separate ranges). */
  private get symbolsRanges(): TRanges {
    return this.options.symbolsRanges ?? [[33, 46], [58, 64], [94, 96], [123, 126]];
  }

  /** Default group separators: !#$%&'*+,-.:;=?@^_~ */
  private get groupSeparatorsRanges(): TRanges {
    return this.options.groupSeparatorsRanges ?? [[33, 33], [35, 39], [42, 46], [58, 59], [61, 61], [63, 64], [94, 95], [126, 126]];
  }

  protected getCharMap(rangeCollection: TRangeCollection) {
    let map: string[] = [];
    rangeCollection.forEach(ranges => {
      map = map.concat(this.getCharsByRanges(ranges));
    });
    return map;
  }

  protected getCharsByRanges(ranges: TRanges) {
    const map: string[] = [];
    ranges.forEach(([start, end]) => {
      if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end > 0xffff || start > end) {
        throw new RangeError('YAPG ranges must have ascending integer endpoints between 0 and 65535.');
      }
      for (let i = start; i <= end; i++) {
        map.push(String.fromCharCode(i));
      }
    });
    return map;
  }
}
