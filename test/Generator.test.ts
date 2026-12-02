import Generator from '../src';

describe("Yet another password generator test", () => {
  it("Discards values that would bias the character selection", () => {
    const getRandomValues = jest.spyOn(globalThis.crypto, 'getRandomValues')
      .mockImplementationOnce(array => {
        (array as Uint32Array)[0] = 0xffffffff;
        return array;
      })
      .mockImplementationOnce(array => {
        (array as Uint32Array)[0] = 62;
        return array;
      });

    try {
      expect(new Generator({ length: 1, group: 0, symbols: false }).generate()).toBe('0');
      expect(getRandomValues).toHaveBeenCalledTimes(2);
    } finally {
      getRandomValues.mockRestore();
    }
  });

  it("Generates a grouped password by default", () => {
    const pg = new Generator();

    expect(pg.generate()).toMatch(/^[0-9A-Za-z!-.:-@\^-`{-~]{4}([!#$%&'*+,.:;=?@^_~-])[0-9A-Za-z!-.:-@\^-`{-~]{4}\1[0-9A-Za-z!-.:-@\^-`{-~]{4}$/);
  });

  it("Allows hyphen and dot in the password alphabet by default and inserts the chosen separator", () => {
    const values = [12, 13, 12, 13, 2];
    const getRandomValues = jest.spyOn(globalThis.crypto, 'getRandomValues')
      .mockImplementation(array => {
        (array as Uint32Array)[0] = values.shift()!;
        return array;
      });

    try {
      const pg = new Generator({
        numbers: false,
        uppercase: false,
        lowercase: false,
        length: 4,
        group: 2,
      });

      expect(pg.generate()).toBe('-.$-.');
      expect(getRandomValues).toHaveBeenCalledTimes(5);
    } finally {
      getRandomValues.mockRestore();
    }
  });

  it("Generates an ungrouped password from the enabled character sets", () => {
    const pg = new Generator({
      numbers: true,
      uppercase: true,
      lowercase: true,
      symbols: true,
      length: 10,
      group: 0,
    });

    expect(pg.generate()).toMatch(/^[0-9A-Za-z!-.:-@\^-`{-~]{10}$/);
  });
});
