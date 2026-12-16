// Every API operation against the table in operations.json.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { KEY, api } from "./helpers.mjs";

const read = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));

for (const { id, call, args, request, keyless } of read("./operations.json")) {
  test(`${call} (${id})`, async () => {
    const answer = read(`./fixtures/${id}.json`);
    const names = call.split(".");
    const method = names.pop();
    const send = (client) =>
      names
        .reduce((owner, name) => owner[name], client)
        [method](...args, {
          headers: { "X-Mark": "1" },
        });

    const { client, calls } = api([[200, answer]]);
    const { data } = await send(client);
    assert.deepEqual(data, answer);
    const [{ url, init, headers }] = calls;
    const { pathname, search } = new URL(url);
    const body = init.body ? ` ${init.body}` : "";
    assert.equal(`${init.method} ${pathname}${decodeURIComponent(search)}${body}`, request);
    assert.deepEqual(
      ["X-Mark", "X-TheRundown-Key", "Accept", "Content-Type"].map((name) => headers.get(name)),
      ["1", KEY, "application/json", body ? "application/json" : null],
    );

    const bare = api([[200, answer]], { apiKey: undefined });
    if (keyless) {
      await send(bare.client);
      assert.equal(bare.calls[0].headers.get("X-TheRundown-Key"), null);
    } else {
      await assert.rejects(send(bare.client), { name: "MissingAPIKeyError" });
      assert.equal(bare.calls.length, 0);
    }
  });
}
