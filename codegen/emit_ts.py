"""Writes the TypeScript models, parameter types and resource classes.

Output goes to `<out>/src/models.ts`, `<out>/src/params.ts` and `<out>/src/resources/*.ts`.
Run prettier over the result; this emitter aims for correct, readable code and leaves final
line breaking to the formatter.
"""

from __future__ import annotations

import os
import re
import textwrap
from typing import Dict, List, Optional

import core
import testdata
from core import Api, Enum, Model, Operation, Param, T, camel, pascal, summarize

HEADER = "// Generated from the OpenAPI file by codegen/generate.py. Change the generator or naming.yaml, not this file.\n"
DOCS = "https://docs.therundown.io"


# --------------------------------------------------------------------------
# Small helpers
# --------------------------------------------------------------------------


def _wrap(text: str, width: int, subsequent: str = "") -> List[str]:
    return textwrap.wrap(text.replace("*/", "* /"), width=width, break_long_words=False, break_on_hyphens=False, subsequent_indent=subsequent) or [""]


def jsdoc(text: str, indent: str = "", tags: Optional[List[str]] = None) -> str:
    """A JSDoc block. `text` may hold paragraphs separated by blank lines; `tags` are @-lines."""
    width = 96 - len(indent)
    lines: List[str] = []
    for para in [p for p in (text or "").split("\n\n") if p.strip()]:
        if lines:
            lines.append("")
        lines.extend(_wrap(para.strip(), width))
    if tags:
        if lines:
            lines.append("")
        for tag in tags:
            lines.extend(_wrap(tag, width, "  "))
    if not lines:
        return ""
    if len(lines) == 1 and len(lines[0]) + len(indent) < 92:
        return f"{indent}/** {lines[0]} */\n"
    out = [f"{indent}/**"]
    for line in lines:
        out.append(f"{indent} * {line}".rstrip())
    out.append(f"{indent} */")
    return "\n".join(out) + "\n"


def ts_type(t: Optional[T], for_param: bool = False) -> str:
    if t is None:
        return "unknown"
    k = t.kind
    if k == "ref":
        out = t.ref or "unknown"
    elif k == "array":
        inner = ts_type(t.items)
        out = f"({inner})[]" if "|" in inner else f"{inner}[]"
    elif k == "map":
        out = f"Record<string, {ts_type(t.items)}>"
    elif k == "object":
        out = "Record<string, unknown>"
    elif k in ("number_or_string", "integer_or_string"):
        out = "number | string"
    elif k in ("integer", "number"):
        out = "number"
    elif k == "boolean":
        out = "boolean"
    elif k == "string":
        if t.enum and all(isinstance(v, str) for v in t.enum):
            # Known values for editor completion, and any other string so new values still type-check.
            out = " | ".join(f'"{v}"' for v in t.enum) + " | (string & {})"
        else:
            out = "string"
    else:
        out = "unknown"
    if t.nullable:
        out += " | null"
    return out


def field_doc(doc: str, t: T) -> str:
    extra = ""
    if t.fmt == "date-time" and "timestamp" not in doc.lower() and "time" not in doc.lower():
        extra = " An ISO 8601 timestamp."
    return (doc + extra).strip()


# --------------------------------------------------------------------------
# models.ts
# --------------------------------------------------------------------------


def emit_models(api: Api) -> str:
    out = [HEADER, "//\n"]
    out.append("// The response types of TheRundown API. Every field is optional because the API leaves out\n")
    out.append("// fields that have no value. A price is `number | string`: the `odds_format` parameter decides\n")
    out.append("// which. Timestamps are strings exactly as the API sends them.\n\n")
    for model in core.used_models(api):
        out.append(jsdoc(model.doc or f"{model.name}."))
        out.append(f"export interface {model.name} {{\n")
        for f in model.fields:
            doc = field_doc(f.doc, f.type)
            tags = ["@deprecated"] if f.deprecated else None
            out.append(jsdoc(doc, "  ", tags))
            name = f.name if f.name.isidentifier() else f'"{f.name}"'
            # A request body says which fields it needs. Response fields are all optional.
            mark = "" if model.request and f.required else "?"
            out.append(f"  {name}{mark}: {ts_type(f.type)};\n")
        out.append("}\n\n")
    return "".join(out)


def emit_stream_models(api: Api) -> str:
    """stream/payloads.ts: the payload types of the WebSocket streams."""
    models = core.stream_models(api)
    own = {m.name for m in models}
    imported: set = set()
    for model in models:
        for f in model.fields:
            refs: set = set()
            collect_refs(f.type, refs)
            imported |= refs - own
    out = [HEADER, "//\n"]
    out.append("// The payloads carried by the WebSocket streams. As with the REST types, every field is\n")
    out.append("// optional and timestamps are strings exactly as the API sends them.\n\n")
    if imported:
        out.append(f'import type {{ {", ".join(sorted(imported))} }} from "../models.js";\n\n')
    for model in models:
        out.append(jsdoc(model.doc or f"{model.name}."))
        out.append(f"export interface {model.name} {{\n")
        for f in model.fields:
            out.append(jsdoc(field_doc(f.doc, f.type), "  ", ["@deprecated"] if f.deprecated else None))
            name = f.name if f.name.isidentifier() else f'"{f.name}"'
            out.append(f"  {name}?: {ts_type(f.type)};\n")
        out.append("}\n\n")
    return "".join(out)


# --------------------------------------------------------------------------
# params.ts
# --------------------------------------------------------------------------


def param_ts_type(p: Param) -> str:
    k = p.kind
    if k in ("csv_int", "csv_str"):
        return "IdList" if k == "csv_int" else "StringList"
    if k == "csv_enum" or k == "repeat":
        return f"{p.enum.name} | readonly {p.enum.name}[]" if p.enum else "string | readonly string[]"
    if k in ("boolean", "flag01", "flag_true"):
        return "boolean"
    if k in ("integer", "number"):
        return "number"
    if k == "enum":
        return p.enum.name if p.enum else "string"
    if k == "date":
        return "DateInput"
    if k == "datetime":
        return "DateTimeInput"
    if k == "int_or_string":
        return "number | string"
    return "string"


def params_name(op: Operation) -> str:
    return pascal("_".join(op.resource + [op.method])) + "Params"


def path_arg_name(p: Param) -> str:
    return {"sportID": "sportId", "eventID": "eventId", "teamID": "teamId", "playerID": "playerId", "marketID": "marketId", "eventId": "eventId", "lineId": "lineId", "id": "lineId"}.get(p.name, camel(p.name))


def path_arg_type(p: Param) -> str:
    if p.kind == "date" or p.name == "date":
        return "DateInput"
    if p.kind == "integer":
        return "number"
    if p.name in ("eventID", "eventId", "lineId", "id"):
        return "string | number" if p.name in ("lineId", "id") else "string"
    return "string"


def emit_params(api: Api) -> str:
    out = [HEADER, "\n"]
    out.append('import type { DateInput, DateTimeInput, IdList, StringList } from "./core/query.js";\n')
    body_types = sorted({op.body.ref for op in api.operations if op.body is not None and op.body.kind == "ref" and op.body.ref})
    if body_types:
        out.append(f'import type {{ {", ".join(body_types)} }} from "./models.js";\n')
    out.append("\n")
    for enum in api.enums.values():
        values = " | ".join(f'"{v}"' if isinstance(v, str) else str(v) for v in enum.values)
        out.append(jsdoc(enum.doc or f"Values the API accepts for this parameter: {', '.join(str(v) for v in enum.values)}."))
        out.append(f"export type {enum.name} = {values};\n\n")
    for op in api.operations:
        if not op.query_params:
            continue
        name = params_name(op)
        out.append(jsdoc(f"Query parameters for `{resource_accessor(op)}.{camel(op.method)}()`."))
        out.append(f"export interface {name} {{\n")
        for p in op.query_params:
            doc = sentence(param_text(p))
            if p.default is not None and "default" not in doc.lower():
                doc = (doc + f" Default: {str(p.default).lower() if isinstance(p.default, bool) else p.default}.").strip()
            out.append(jsdoc(doc, "  "))
            out.append(f"  {camel(p.name)}{'' if p.required else '?'}: {param_ts_type(p)};\n")
        out.append("}\n\n")
    return "".join(out)


# --------------------------------------------------------------------------
# resources/*.ts
# --------------------------------------------------------------------------


def resource_accessor(op: Operation) -> str:
    return "client." + ".".join(camel(r) for r in op.resource)


def resource_class(resource: List[str]) -> str:
    return "".join(pascal(r) for r in resource)


def resource_file(resource: List[str]) -> str:
    return "-".join(r.replace("_", "-") for r in resource)


def query_expr(p: Param) -> str:
    access = f"params?.{camel(p.name)}" if not p.required else f"params.{camel(p.name)}"
    fn = {
        "csv_int": "q.csv",
        "csv_str": "q.csv",
        "csv_enum": "q.csv",
        "repeat": "q.repeat",
        "boolean": "q.bool",
        "flag01": "q.flag01",
        "flag_true": "q.flagTrue",
        "date": "q.date",
        "datetime": "q.dateTime",
    }.get(p.kind, "q.str")
    return f'["{p.name}", {fn}({access})]'


def path_expr(op: Operation) -> str:
    expr = op.path
    for p in op.path_params:
        arg = path_arg_name(p)
        value = f"q.date({arg})" if path_arg_type(p) == "DateInput" else arg
        expr = expr.replace("{" + p.name + "}", "${" + value + "}")
    return "path`" + expr + "`"


def param_text(p: Param) -> str:
    """A query parameter's description, reworded where the SDK takes a list instead of a string."""
    doc = summarize(p.doc, 420)
    if p.kind in ("csv_int", "csv_str", "csv_enum"):
        # The SDK joins the list itself, so "Comma-separated market IDs" reads "Market IDs".
        doc = re.sub(r"^Comma-separated (list of )?(\w)", lambda m: m.group(2).upper(), doc)
    return doc


def sentence(text: str) -> str:
    """The text with a closing full stop, unless it already ends a sentence."""
    text = text.strip()
    return text if not text or text[-1] in ".!?" else text + "."


def method_doc(op: Operation, api: Api, paged: bool = False) -> str:
    if paged:
        name = camel(op.method)
        parts = [
            f"Iterate over every item that `{name}()` returns, following the cursor from page to page.",
            f"Takes the same arguments as `{name}()`. Each page is one request, made when the loop reaches it.",
        ]
    else:
        parts = [sentence(op.summary)]
        detail = summarize(op.doc, 520)
        if detail and detail.rstrip(".") != op.summary.rstrip("."):
            parts.append(sentence(detail))
    parts.append(f"`{op.http_method} {op.path}`" + (" This call needs no API key." if op.keyless else ""))
    text = "\n\n".join(parts)
    tags = []
    for p in op.path_params:
        tags.append(f"@param {path_arg_name(p)} - {sentence(summarize(p.doc, 200) or p.name)}")
    if op.body is not None:
        tags.append("@param body - The request body.")
    if op.query_params:
        required = [camel(p.name) for p in op.query_params if p.required]
        tags.append("@param params - " + ("Query parameters. Required: " + ", ".join(f"`{r}`" for r in required) + "." if required else "Optional query parameters."))
    tags.append("@param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.")
    if paged:
        tags.append("@returns An async iterator over every item, fetching pages as needed.")
    else:
        tags.append("@returns `{ data, response }`: the parsed body and the response details (status, headers, usage).")
    return jsdoc(text, "  ", tags)


def emit_resource(resource: List[str], ops: List[Operation], api: Api, doc: str) -> str:
    cls = resource_class(resource)
    model_names: set = set()
    param_names: set = set()
    needs_paginate = False
    uses_last_item = False
    methods: List[str] = []
    for op in ops:
        args: List[str] = []
        for p in op.path_params:
            args.append(f"{path_arg_name(p)}: {path_arg_type(p)}")
        if op.body is not None:
            args.append(f"body: {ts_type(op.body)}")
            collect_refs(op.body, model_names)
        has_required_query = any(p.required for p in op.query_params)
        if op.query_params:
            pname = params_name(op)
            param_names.add(pname)
            args.append(f"params{'' if has_required_query else '?'}: {pname}")
        args.append("options?: RequestOptions")
        ret = ts_type(op.response)
        collect_refs(op.response, model_names)
        query = ", ".join(query_expr(p) for p in op.query_params)
        spec_lines = [f'method: "{op.http_method}"', f"path: {path_expr(op)}"]
        if op.query_params:
            spec_lines.append(f"query: [{query}]")
        if op.body is not None:
            spec_lines.append("body")
        if op.keyless:
            spec_lines.append("keyless: true")
        spec_lines.append(f'operationId: "{op.id}"')
        methods.append(
            method_doc(op, api)
            # `async` turns an argument error into a rejected promise, never a synchronous throw.
            + f"  async {camel(op.method)}({', '.join(args)}): Promise<APIResult<{ret}>> {{\n"
            + f"    return this.client.request<{ret}>({{ {', '.join(spec_lines)} }}, options);\n"
            + "  }\n"
        )
        if op.pagination:
            needs_paginate = True
            pg = op.pagination
            item = ts_type(pg.item_type)
            collect_refs(pg.item_type, model_names)
            call_args = [path_arg_name(p) for p in op.path_params]
            pname = params_name(op)
            all_args = [a for a in args if not a.startswith("params")]
            all_args.insert(len(op.path_params), f"params?: {pname}" if not has_required_query else f"params: {pname}")
            cursor_prop = "cursor" if camel(pg.param) == "cursor" else camel(pg.param) + ": cursor"
            page_call = ", ".join(call_args + ["{ ...params, " + cursor_prop + " }", "options"])
            if pg.kind == "last_item":
                uses_last_item = True
                next_expr = f"lastItemCursor(page.data.{pg.items}, \"{pg.next_path[-1]}\")"
            else:
                next_expr = "page.data." + "?.".join(pg.next_path)
            doc_all = method_doc(op, api, paged=True)
            methods.append(
                doc_all
                + f"  {camel(op.method)}All({', '.join(all_args)}): AsyncIterableIterator<{item}> {{\n"
                + f"    return paginate<{ret}, {item}>(\n"
                + f"      (cursor) => this.{camel(op.method)}({page_call}),\n"
                + f"      (page) => page.data.{pg.items} ?? [],\n"
                + f"      (page) => {next_expr},\n"
                + f"      params?.{camel(pg.param)},\n"
                + "    );\n"
                + "  }\n"
            )
    out = [HEADER, "\n"]
    out.append('import type { APIResult, RequestOptions } from "../core/types.js";\n')
    out.append('import { APIResource, path } from "../core/resource.js";\n')
    out.append('import * as q from "../core/query.js";\n')
    if any(path_arg_type(p) == "DateInput" for op in ops for p in op.path_params):
        out.append('import type { DateInput } from "../core/query.js";\n')
    if needs_paginate:
        names = "lastItemCursor, paginate" if uses_last_item else "paginate"
        out.append(f'import {{ {names} }} from "../core/pagination.js";\n')
    if model_names:
        out.append(f'import type {{ {", ".join(sorted(model_names))} }} from "../models.js";\n')
    if param_names:
        out.append(f'import type {{ {", ".join(sorted(param_names))} }} from "../params.js";\n')
    out.append("\n")
    out.append(jsdoc(doc + f"\n\nReach it as `{'client.' + '.'.join(camel(r) for r in resource)}`."))
    out.append(f"export class {cls} extends APIResource {{\n")
    out.append("\n".join(methods))
    out.append("}\n")
    return "".join(out)


def collect_refs(t: Optional[T], into: set) -> None:
    while t is not None:
        if t.kind == "ref" and t.ref:
            into.add(t.ref)
        t = t.items


def emit_resources_index(api: Api, naming: dict) -> str:
    """resources/index.ts: every resource class, the V1 group, and the base class of the client."""
    docs = naming.get("resource_docs") or {}
    out = [HEADER, "\n"]
    out.append('import type { Requester } from "../core/resource.js";\n')
    for resource in api.resources:
        out.append(f'import {{ {resource_class(resource)} }} from "./{resource_file(resource)}.js";\n')
    out.append("\n")
    out.append("export {\n" + "".join(f"  {resource_class(resource)},\n" for resource in api.resources) + "};\n\n")
    groups: Dict[str, List[List[str]]] = {}
    for resource in api.resources:
        if len(resource) > 1:
            groups.setdefault(resource[0], []).append(resource)
    for group, members in groups.items():
        out.append(jsdoc(f"The legacy {group.upper()} API, which returns line-based odds. New integrations should use the V2 resources on the client itself."))
        out.append(f"export class {pascal(group)} {{\n")
        for resource in members:
            out.append(jsdoc(docs.get(".".join(resource), ""), "  "))
            out.append(f"  readonly {camel(resource[-1])}: {resource_class(resource)};\n")
        out.append("\n  constructor(client: Requester) {\n")
        for resource in members:
            out.append(f"    this.{camel(resource[-1])} = new {resource_class(resource)}(client);\n")
        out.append("  }\n}\n\n")
    out.append(jsdoc("Every resource of the API. The client extends this class."))
    out.append("export class Resources<R extends Requester = Requester> {\n")
    out.append("  /** Sends the requests. */\n  protected readonly transport: R;\n")
    for resource in api.resources:
        if len(resource) == 1:
            out.append(jsdoc(docs.get(resource[0], ""), "  "))
            out.append(f"  readonly {camel(resource[0])}: {resource_class(resource)};\n")
    for group in groups:
        out.append(jsdoc(f"The legacy {group.upper()} API.", "  "))
        out.append(f"  readonly {camel(group)}: {pascal(group)};\n")
    out.append("\n  constructor(transport: R) {\n    this.transport = transport;\n")
    for resource in api.resources:
        if len(resource) == 1:
            out.append(f"    this.{camel(resource[0])} = new {resource_class(resource)}(transport);\n")
    for group in groups:
        out.append(f"    this.{camel(group)} = new {pascal(group)}(transport);\n")
    out.append("  }\n}\n")
    return "".join(out)


def emit_operations_json(api: Api) -> str:
    """A table of sample calls, one per operation, for the contract tests."""
    import json

    rows = []
    for op in api.operations:
        row = testdata.sample_call(op)
        row["call"] = ".".join(camel(r) for r in op.resource) + "." + camel(op.method)
        for arg in row["queryArgs"]:
            arg["option"] = camel(arg["name"])
        rows.append(row)
    return json.dumps(rows, indent=2) + "\n"


def write(path: str, text: str) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(text)


def emit(api: Api, naming: dict, out_dir: str) -> List[str]:
    written = []
    src = os.path.join(out_dir, "src")
    files = {
        os.path.join(src, "models.ts"): emit_models(api),
        os.path.join(src, "params.ts"): emit_params(api),
        os.path.join(src, "stream", "payloads.ts"): emit_stream_models(api),
        os.path.join(src, "resources", "index.ts"): emit_resources_index(api, naming),
        os.path.join(out_dir, "test", "operations.json"): emit_operations_json(api),
    }
    by_resource = core.operations_by_resource(api)
    docs = naming.get("resource_docs") or {}
    for resource in api.resources:
        key = ".".join(resource)
        files[os.path.join(src, "resources", resource_file(resource) + ".ts")] = emit_resource(resource, by_resource[key], api, docs.get(key, f"The {key} endpoints."))
    for path, text in files.items():
        write(path, text)
        written.append(path)
    written.extend(testdata.write_fixtures(api, os.path.join(out_dir, "test", "fixtures")))
    written.append(testdata.write_stream_frames(os.path.join(out_dir, "test", "stream-frames.json")))
    return written
