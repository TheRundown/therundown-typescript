"""Writes the TypeScript models, parameter types and resource classes.

The code goes to `src/` and the test data to `test/`. This emitter aims for correct, readable code
and leaves the layout to prettier.
"""

from __future__ import annotations

import json
import re
from collections.abc import Iterable

import testdata
from core import Api, Model, Operation, Param, Resource, T, block, pascal, wrap

HEADER = """\
// Generated from the OpenAPI file by codegen/generate.py. Change the generator or naming.yaml, not this file.
"""

TYPES = {
    "string": "string",
    "integer": "number",
    "number": "number",
    "boolean": "boolean",
    "object": "Record<string, unknown>",
    "number_or_string": "number | string",
    "integer_or_string": "number | string",
}
# For each kind of parameter: its type, where {0} is its enum, and the function of `q` that turns
# it into text.
PARAMS = {
    "csv_int": ("IdList", "csv"),
    "csv_str": ("StringList", "csv"),
    "csv_enum": ("{0} | readonly {0}[]", "csv"),
    "repeat": ("{0} | readonly {0}[]", "repeat"),
    "enum": ("{0}", "str"),
    "boolean": ("boolean", "bool"),
    "flag01": ("boolean", "flag01"),
    "flag_true": ("boolean", "flagTrue"),
    "integer": ("number", "str"),
    "number": ("number", "str"),
    "date": ("DateInput", "date"),
    "datetime": ("DateTimeInput", "dateTime"),
    "int_or_string": ("number | string", "str"),
    "line_id": ("string | number", "str"),
    "string": ("string", "str"),
}


# --------------------------------------------------------------------------
# Small helpers
# --------------------------------------------------------------------------


def camel(name: str) -> str:
    return name[:1].lower() + pascal(name)[1:]


def ts_type(t: T) -> str:
    if t.kind == "array":
        item = ts_type(t.items)
        out = f"({item})[]" if "|" in item else f"{item}[]"
    elif t.kind == "map":
        out = f"Record<string, {ts_type(t.items)}>"
    elif t.kind == "string" and t.enum:
        # Known values for editor completion, and any other string so new values still type-check.
        out = " | ".join(map(json.dumps, t.enum)) + " | (string & {})"
    else:
        out = t.ref or TYPES[t.kind]
    return out + " | null" if t.nullable else out


def param_type(p: Param) -> str:
    return PARAMS[p.kind][0].format(p.enum and p.enum.name)


def jsdoc(*paragraphs: str, indent: str = "", tags: Iterable[str] = ()) -> str:
    """A doc comment: paragraphs, and then @-lines."""
    width, lines = 96 - len(indent), []
    for paragraph in filter(None, paragraphs):
        lines += ["", *wrap(paragraph, width)]
    if tags:
        lines += ["", *(line for tag in tags for line in wrap(tag, width, rest="  "))]
    if len(lines) == 2 and len(lines[1]) + len(indent) < 92:
        return f"{indent}/** {lines[1]} */\n"
    body = [f"{indent} * {line}".rstrip() for line in lines[1:]]
    return block([f"{indent}/**", *body, f"{indent} */"]) if body else ""


def import_from(module: str, names: Iterable[str | None], keyword: str = "import type") -> str:
    names = sorted(filter(None, names))
    return f'{keyword} {{ {", ".join(names)} }} from "{module}.js";\n' if names else ""


# --------------------------------------------------------------------------
# models.ts, stream/payloads.ts and params.ts
# --------------------------------------------------------------------------

MODELS_DOC = """//
// The response types of TheRundown API. Every field is optional because the API leaves out
// fields that have no value. A price is `number | string`: the `odds_format` parameter decides
// which. Timestamps are strings exactly as the API sends them.

"""
PAYLOADS_DOC = """//
// The payloads carried by the WebSocket streams. As with the REST types, every field is
// optional and timestamps are strings exactly as the API sends them.

"""


def emit_model(model: Model) -> str:
    out = [jsdoc(model.doc), f"export interface {model.name} {{\n"]
    for f in model.fields:
        doc = f.doc
        if f.type.fmt == "date-time" and "time" not in doc.lower():
            doc = f"{doc} An ISO 8601 timestamp.".strip()
        out.append(jsdoc(doc, indent="  "))
        # A request body says which fields it needs. Response fields are all optional.
        out.append(f"  {f.name}{'' if f.required else '?'}: {ts_type(f.type)};\n")
    out.append("}\n\n")
    return "".join(out)


def emit_models(api: Api) -> str:
    return HEADER + MODELS_DOC + "".join(map(emit_model, api.rest_models))


def emit_payloads(api: Api) -> str:
    used = {f.type.model() for model in api.stream_models for f in model.fields}
    shared = import_from("../models", [model.name for model in api.rest_models if model.name in used])
    return f"{HEADER}{PAYLOADS_DOC}{shared}\n" + "".join(map(emit_model, api.stream_models))


def emit_params(api: Api) -> str:
    out = [HEADER, "\n", import_from("./core/query", ["DateInput", "DateTimeInput", "IdList", "StringList"])]
    out.append("\n")
    for enum in api.enums:
        out.append(jsdoc(f"Values the API accepts for this parameter: {', '.join(enum.values)}."))
        out.append(f"export type {enum.name} = {' | '.join(map(json.dumps, enum.values))};\n\n")
    for op in api.operations:
        if op.query_params:
            out.append(jsdoc(f"Query parameters for `{reach(op.resource)}.{camel(op.method)}()`."))
            out.append(f"export interface {params_name(op)} {{\n")
            for p in op.query_params:
                out.append(jsdoc(p.doc, indent="  "))
                out.append(f"  {camel(p.arg)}{'' if p.required else '?'}: {param_type(p)};\n")
            out.append("}\n\n")
    return "".join(out)


# --------------------------------------------------------------------------
# resources/*.ts
# --------------------------------------------------------------------------


def reach(path: list[str]) -> str:
    return ".".join(["client", *map(camel, path)])


def class_name(path: list[str]) -> str:
    return pascal("_".join(path))


def params_name(op: Operation) -> str:
    return class_name([*op.resource, op.method]) + "Params"


def method_doc(op: Operation, paged: bool = False) -> str:
    name = camel(op.method)
    if paged:
        paragraphs = [
            f"Iterate over every item that `{name}()` returns, following the cursor from page to page.",
            f"Takes the same arguments as `{name}()`. Each page is one request, made when the loop reaches it.",
        ]
        returns = "An async iterator over every item, fetching pages as needed."
    else:
        paragraphs = [op.summary, op.detail]
        returns = "`{ data, response }`: the parsed body and the response details (status, headers, usage)."
    paragraphs.append(f"`{op.http_method} {op.path}`" + (" This call needs no API key." if op.keyless else ""))
    tags = [f"@param {camel(p.arg)} - {p.doc}" for p in op.path_params]
    if op.body:
        tags.append("@param body - The request body.")
    if op.query_params:
        required = ", ".join(f"`{camel(p.arg)}`" for p in op.required)
        text = f"Query parameters. Required: {required}." if required else "Optional query parameters."
        tags.append(f"@param params - {text}")
    tags.append("@param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.")
    return jsdoc(*paragraphs, indent="  ", tags=[*tags, f"@returns {returns}"])


def emit_method(op: Operation) -> str:
    args = [f"{camel(p.arg)}: {param_type(p)}" for p in op.path_params]
    if op.body:
        args.append(f"body: {ts_type(op.body)}")
    if op.query_params:
        args.append(f"params{'' if op.required else '?'}: {params_name(op)}")
    args.append("options?: RequestOptions")

    path = op.path
    for p in op.path_params:
        value = f"q.date({camel(p.arg)})" if p.kind == "date" else camel(p.arg)
        path = path.replace(f"{{{p.name}}}", f"${{{value}}}")
    request = [f'method: "{op.http_method}"', f"path: path`{path}`"]
    if op.query_params:
        values = [
            f'["{p.name}", q.{PARAMS[p.kind][1]}(params{"." if p.required else "?."}{camel(p.arg)})]'
            for p in op.query_params
        ]
        request.append(f"query: [{', '.join(values)}]")
    if op.body:
        request.append("body")
    if op.keyless:
        request.append("keyless: true")

    name, response = camel(op.method), ts_type(op.response)
    # `async` turns an argument error into a rejected promise, never a synchronous throw.
    out = f"""{method_doc(op)}  async {name}({", ".join(args)}): Promise<APIResult<{response}>> {{
    return this.client.request<{response}>({{ {", ".join(request)} }}, options);
  }}
"""
    if op.pagination is None:
        return out
    page, cursor = op.pagination, camel(op.pagination.param.arg)
    item = ts_type(page.item_type)
    changed = "cursor" if cursor == "cursor" else f"{cursor}: cursor"
    call = [camel(p.arg) for p in op.path_params] + [f"{{ ...params, {changed} }}", "options"]
    if page.kind == "last_item":
        next_cursor = f'lastItemCursor(page.data.{page.items}, "{page.next_path[-1]}")'
    else:
        next_cursor = "page.data." + "?.".join(page.next_path)
    return f"""{out}
{method_doc(op, paged=True)}  {name}All({", ".join(args)}): AsyncIterableIterator<{item}> {{
    return paginate<{response}, {item}>(
      (cursor) => this.{name}({", ".join(call)}),
      (page) => page.data.{page.items} ?? [],
      (page) => {next_cursor},
      params?.{cursor},
    );
  }}
"""


def emit_resource(resource: Resource) -> str:
    methods = "\n".join(map(emit_method, resource.operations))
    models = {t.model() for op in resource.operations for t in (op.response, op.body) if t}
    models |= {op.pagination.item_type.model() for op in resource.operations if op.pagination}

    def used(*names: str) -> list[str]:
        return [name for name in names if re.search(rf"\b{name}\b", methods)]

    return f"""{HEADER}
import type {{ APIResult, RequestOptions }} from "../core/types.js";
import {{ APIResource, path }} from "../core/resource.js";
import * as q from "../core/query.js";
{import_from("../core/query", used("DateInput"))}\
{import_from("../core/pagination", used("lastItemCursor", "paginate"), "import")}\
{import_from("../models", models)}\
{import_from("../params", [params_name(op) for op in resource.operations if op.query_params])}
{jsdoc(resource.doc, f"Reach it as `{reach(resource.path)}`.")}\
export class {class_name(resource.path)} extends APIResource {{
{methods}}}
"""


def emit_index(api: Api) -> str:
    """Every resource class, the V1 group, and the base class of the client."""

    def properties(members: list[Resource]) -> str:
        return "".join(
            f"{jsdoc(r.doc, indent='  ')}  readonly {camel(r.path[-1])}: {class_name(r.path)};\n" for r in members
        )

    def assignments(members: list[Resource], argument: str) -> str:
        return "".join(f"    this.{camel(r.path[-1])} = new {class_name(r.path)}({argument});\n" for r in members)

    classes = [class_name(r.path) for r in api.resources]
    files = ["./" + "-".join(r.path) for r in api.resources]
    out = [HEADER, "\n", import_from("../core/resource", ["Requester"])]
    out += [import_from(file, [cls], "import") for file, cls in zip(files, classes)]
    out.append(f"\nexport {{\n{block(f'  {cls},' for cls in classes)}}};\n\n")
    groups = [Resource([group], f"The legacy {group.upper()} API.", []) for group in api.groups]
    for group, members in api.groups.items():
        legacy = f"The legacy {group.upper()} API, which returns line-based odds."
        out.append(f"""{jsdoc(legacy + " New integrations should use the V2 resources on the client itself.")}\
export class {pascal(group)} {{
{properties(members)}
  constructor(client: Requester) {{
{assignments(members, "client")}  }}
}}

""")
    out.append(f"""/** Every resource of the API. The client extends this class. */
export class Resources<R extends Requester = Requester> {{
  /** Sends the requests. */
  protected readonly transport: R;
{properties(api.top + groups)}
  constructor(transport: R) {{
    this.transport = transport;
{assignments(api.top + groups, "transport")}  }}
}}
""")
    return "".join(out)


# --------------------------------------------------------------------------
# Everything
# --------------------------------------------------------------------------


def emit_operations_json(api: Api) -> str:
    """The contract tests' table: a call of each operation, and the request it must send."""
    rows = []
    for op in api.operations:
        sample = testdata.sample_call(op)
        args = sample.path_args + ([json.loads(sample.body)] if sample.body else [])
        if sample.query_args:
            args.append({camel(name): value for name, value in sample.query_args.items()})
        call = ".".join(map(camel, [*op.resource, op.method]))
        row = {"id": op.id, "call": call, "args": args, "request": sample.request, "keyless": op.keyless}
        rows.append(json.dumps(row))
    return "[\n" + ",\n".join(rows) + "\n]\n"


def emit(api: Api) -> dict[str, str]:
    """The files to write, as {path: text}."""
    return {
        "src/models.ts": emit_models(api),
        "src/params.ts": emit_params(api),
        "src/stream/payloads.ts": emit_payloads(api),
        "src/resources/index.ts": emit_index(api),
        **{f"src/resources/{'-'.join(r.path)}.ts": emit_resource(r) for r in api.resources},
        "test/operations.json": emit_operations_json(api),
        **testdata.fixtures(api, "test/fixtures"),
    }
