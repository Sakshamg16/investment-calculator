import assert from 'node:assert/strict';
import test from 'node:test';
import { downloadTableAsCSV } from '../src/browser/downloadCsv.ts';
import { setFavicon } from '../src/scripts/setFavicon.ts';

function documentStub(t, document) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'document');
  Object.defineProperty(globalThis, 'document', { value: document, configurable: true });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'document', original);
    else delete globalThis.document;
  });
}

for (const filename of [undefined, 'example.csv']) {
  test(`CSV download creates correct bytes and releases its URL after the click (${filename ?? 'default'})`, async (t) => {
    const events = [];
    const link = {
      click() {
        events.push('click');
      },
      remove() {
        events.push('remove');
      },
    };
    documentStub(t, {
      createElement(tag) {
        assert.equal(tag, 'a');
        return link;
      },
      body: {
        appendChild(node) {
          assert.equal(node, link);
          events.push('append');
        },
      },
    });
    let blob, release;
    t.mock.method(URL, 'createObjectURL', (value) => {
      blob = value;
      return 'blob:test-csv';
    });
    const revoke = t.mock.method(URL, 'revokeObjectURL', (url) => {
      assert.equal(url, 'blob:test-csv');
      events.push('revoke');
    });
    t.mock.method(globalThis, 'setTimeout', (callback, delay) => {
      assert.equal(delay, 1000);
      release = callback;
    });
    downloadTableAsCSV(['amount', 'label'], [[-1, 'a,b']], filename);
    assert.deepEqual(events, ['append', 'click', 'remove']);
    assert.equal(link.href, 'blob:test-csv');
    assert.equal(link.download, filename ?? 'table_data.csv');
    assert.equal(blob.type, 'text/csv;charset=utf-8');
    assert.equal(await blob.text(), 'amount,label\r\n-1,"a,b"');
    assert.equal(revoke.mock.callCount(), 0);
    release();
    assert.deepEqual(events, ['append', 'click', 'remove', 'revoke']);
    assert.equal(revoke.mock.callCount(), 1);
  });
}

for (const hasExisting of [true, false]) {
  test(`favicon ${hasExisting ? 'reuses existing link' : 'creates a missing link'}`, (t) => {
    const link = {},
      appended = [];
    documentStub(t, {
      querySelector(selector) {
        assert.equal(selector, "link[rel*='icon']");
        return hasExisting ? link : null;
      },
      createElement(tag) {
        assert.equal(hasExisting, false);
        assert.equal(tag, 'link');
        return link;
      },
      getElementsByTagName(tag) {
        assert.equal(tag, 'head');
        return [
          {
            appendChild(node) {
              appended.push(node);
            },
          },
        ];
      },
    });
    setFavicon('/icon.svg');
    assert.equal(link.href, '/icon.svg');
    assert.equal(link.type, 'image/svg+xml');
    assert.equal(link.rel, 'shortcut icon');
    assert.deepEqual(appended, [link]);
  });
}
