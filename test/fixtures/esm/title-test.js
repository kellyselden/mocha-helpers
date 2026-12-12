import install from '../../../index.js';

let mocha = {
  exports: {},
};

install(mocha);

let { describe, it } = mocha.exports;

function applyPatch() {}

describe(function() {
  it('works with a file path title', function() {});
});

describe(applyPatch, function() {
  it('works with a function title', function() {});
});
