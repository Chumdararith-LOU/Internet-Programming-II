export const EVENT_PUBLISHER = Symbol('EVENT_PUBLISHER');


// STRINGS
// const a = 'EVENT_PUBLISHER';
// const b = 'EVENT_PUBLISHER';
// console.log(a === b); 
// Output: true
// Strings with the same text are IDENTICAL. They can collide.

// SYMBOLS
// const x = Symbol('EVENT_PUBLISHER');
// const y = Symbol('EVENT_PUBLISHER');
// console.log(x === y); 
// Output: false
// Every Symbol() call creates a BRAND NEW, UNIQUE value. 
// Even if the label inside looks the same, they are completely different in memory.