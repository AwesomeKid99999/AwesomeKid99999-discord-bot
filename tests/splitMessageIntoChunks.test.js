const assert = require('node:assert/strict');
const test = require('node:test');
const splitMessageIntoChunks = require('../src/helpers/splitMessageIntoChunks');

test('splits messages at line boundaries when possible', () => {
	assert.deepEqual(splitMessageIntoChunks('first\nsecond\nthird', 10), [
		'first',
		'second',
		'third',
	]);
});

test('splits lines that exceed the maximum chunk size', () => {
	assert.deepEqual(splitMessageIntoChunks('abcdefghijk', 5), ['abcde', 'fghij', 'k']);
});

test('rejects invalid chunk sizes', () => {
	assert.throws(() => splitMessageIntoChunks('text', 0), RangeError);
});
