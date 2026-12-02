const { add, subtract } = require('../calculator');

describe('add', () => {
  test('adds two positive numbers', () => {
    expect(add(10, 20)).toBe(30);
  });

  test('adds negative numbers', () => {
    expect(add(-5, -7)).toBe(-12);
  });

  test('adds a positive and a negative number', () => {
    expect(add(5, -8)).toBe(-3);
  });

  test('adding zero returns the same number', () => {
    expect(add(42, 0)).toBe(42);
  });

  test('adds decimal numbers', () => {
    expect(add(0.1, 0.2)).toBeCloseTo(0.3);
  });
});

describe('subtract', () => {
  test('subtracts two positive numbers', () => {
    expect(subtract(20, 10)).toBe(10);
  });

  test('returns a negative result when b > a', () => {
    expect(subtract(3, 10)).toBe(-7);
  });

  test('subtracts negative numbers', () => {
    expect(subtract(-5, -7)).toBe(2);
  });

  test('subtracting zero returns the same number', () => {
    expect(subtract(42, 0)).toBe(42);
  });

  test('subtracts decimal numbers', () => {
    expect(subtract(0.3, 0.1)).toBeCloseTo(0.2);
  });
});
