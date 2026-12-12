'use strict';

const { describe, it, runTests, events } = require('../helpers/mocha');
const { expect } = require('../helpers/chai');
const path = require('path');
const sinon = require('sinon');
const { Runner } = require('mocha');
const {
  registerAsyncEvents,
  unregisterAsyncEvents,
} = require('../..');

describe(function() {
  before(function() {
    this.runTests = async() => {
      let {
        promise,
        runner,
      } = runTests.call(
        this,
        [path.resolve(__dirname, '../fixtures/esm/title-test.js')],
      );

      let titles = [];

      let testPassSpy = sinon.spy(test => {
        titles.push(test.fullTitle());
      });

      events.on(Runner.constants.EVENT_TEST_PASS, testPassSpy);

      let registered = false;

      try {
        // when mocha.run throws while loading files, runner is
        // undefined. awaiting the promise surfaces that error instead
        // of letting registerAsyncEvents/unregisterAsyncEvents mask
        // it with a TypeError
        if (!runner) {
          await promise;
        }

        registerAsyncEvents(runner);
        registered = true;

        let stats = await promise;

        return {
          stats,
          titles,
        };
      } finally {
        if (registered) {
          await unregisterAsyncEvents(runner);
        }

        events.off(Runner.constants.EVENT_TEST_PASS, testPassSpy);
      }
    };
  });

  it('works', async function() {
    let { stats, titles } = await this.runTests();

    expect(stats).matches(sinon.match({
      tests: 2,
      passes: 2,
      failures: 0,
    }));

    expect(titles).to.deep.equal([
      'Title works with a file path title',
      'applyPatch works with a function title',
    ]);
  });
});
