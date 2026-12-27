const limit = 900000;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const string = value => typeof value === 'string' && value.length <= 250;
const id = value => string(value) && value.trim() !== '';
const number = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;
const integer = (value, min, max) => Number.isSafeInteger(value) && number(value, min, max);
const date = value => /^\d{4}-\d\d-\d\d$/.test(value) && Number.isFinite(Date.parse(value)) &&
  new Date(value).toISOString().slice(0, 10) === value;
const list = (value, check) => Array.isArray(value) && value.every(check);
const fields = (value, schema) => object(value) && Object.entries(value).every(([key, item]) =>
  Object.hasOwn(schema, key) && schema[key](item));
const map = (value, keys, items) => object(value) &&
  Object.entries(value).every(([key, item]) => keys(key) && items(item));
const unique = (rows, by) => new Set(rows.map(by)).size === rows.length;
const nutrientValues = value => map(value, key => /^[a-z0-9-]{1,64}$/.test(key), item => number(item, 0, 1e8));
const macro = value => value === null || number(value, 0, 1e7);
const food = value => fields(value, {
  id, name: string, en: string, it: string, de: string, unit: value => ['g', 'ml'].includes(value),
  barcode: string, source: string, kcal: macro, p: macro, c: macro, f: macro,
  micronutrients: nutrientValues,
  micronutrientSource: value => id(value) && !/[\u0000-\u001f\u007f]/.test(value)
}) && id(value.id) && ['name', 'en', 'it', 'de'].some(key => id(value[key]));
const meal = value => fields(value, {
  uid: id, food, grams: n => number(n, 1, 5000), meal: n => integer(n, 0, 3)
}) && ['uid', 'food', 'grams', 'meal'].every(key => Object.hasOwn(value, key));
const supplement = value => fields(value, {uid: id, name: id, values: nutrientValues}) &&
  id(value.uid) && id(value.name) && object(value.values);
const total = value => fields(value, {
  id, label: value => id(value) || (list(value, id) && value.length === 3), unit: id,
  ref: n => number(n, 0, 1e8), food: n => number(n, 0, 1e12),
  supp: n => number(n, 0, 1e12), known: n => integer(n, 0, 1e6), has: value => typeof value === 'boolean'
});
const diary = value => fields(value, {
  days: days => map(days, date, rows => list(rows, meal)),
  custom: rows => list(rows, food) && unique(rows, item => item.id),
  favorites: rows => list(rows, id) && unique(rows, item => item),
  targets: values => map(values, key => ['kcal', 'p', 'c', 'f'].includes(key), n => number(n, 0, 10000)),
  micronutrientSupplements: days => map(days, date, rows => list(rows, supplement) && unique(rows, row => row.uid)),
  micronutrientTotals: days => map(days, date, row => fields(row, {
    version: value => value === 1, rows: values => list(values, total)
  }) && row.version === 1 && Array.isArray(row.rows))
}) && unique(Object.values(value.days ?? {}).flat(), row => row.uid);
const profile = value => fields(value, {
  age: string, weight: string, height: string, sex: string, activity: string, level: string, goal: string,
  lang: value => ['it', 'de', 'en'].includes(value), weightUpdatedAt: value => integer(value, 0, Number.MAX_SAFE_INTEGER)
});
const validators = {diary, profile};

export async function accountNutrition(request, env) {
  const reply = (data, status = 200) => Response.json(data, {status, headers: {'Cache-Control': 'no-store'}});
  const user = request.headers.get('oai-authenticated-user-id');
  if (!user) return reply({error: 'sign-in'}, 401);
  if (!env.DB) return reply({error: 'storage'}, 503);
  const url = new URL(request.url);
  const dataset = url.searchParams.get('dataset');
  if (!Object.hasOwn(validators, dataset)) return reply({error: 'dataset'}, 400);
  if (!['GET', 'PUT'].includes(request.method)) return reply({error: 'method'}, 405);
  const read = () => env.DB.prepare(
    'SELECT revision, payload, updated_at AS updatedAt FROM account_nutrition_versions WHERE user_id=? AND dataset=? ORDER BY revision DESC LIMIT 1'
  ).bind(user, dataset).first();
  try {
    if (request.method === 'GET') {
      const requested = url.searchParams.get('revision');
      if (requested === null) return reply({userKey: user, ...(await read() ?? {revision: 0, payload: null, updatedAt: null})});
      if (!/^\d+$/.test(requested) || !integer(Number(requested), 1, Number.MAX_SAFE_INTEGER)) return reply({error: 'revision'}, 400);
      const revision = await env.DB.prepare(
        'SELECT revision,payload,updated_at AS updatedAt FROM account_nutrition_versions WHERE user_id=? AND dataset=? AND revision=?'
      ).bind(user, dataset, Number(requested)).first();
      return revision ? reply({userKey: user, ...revision}) : reply({error: 'revision'}, 404);
    }
    if (request.headers.get('Origin') !== url.origin ||
        !/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type') ?? '')) return reply({error: 'origin'}, 403);
    if (Number(request.headers.get('Content-Length')) > limit) return reply({error: 'size'}, 413);
    const bytes = await request.arrayBuffer();
    if (bytes.byteLength > limit) return reply({error: 'size'}, 413);
    let input;
    try { input = JSON.parse(new TextDecoder().decode(bytes)); } catch { return reply({error: 'input'}, 400); }
    if (input?.expectedOwner !== user) return reply({error: 'identity'}, 409);
    const {baseRevision, operationId, payload} = input;
    if (Object.keys(input).length !== 4 || !integer(baseRevision, 0, Number.MAX_SAFE_INTEGER - 1) ||
        typeof operationId !== 'string' || !/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(operationId) ||
        typeof payload !== 'string') return reply({error: 'input'}, 400);
    let value;
    try { value = JSON.parse(payload); } catch { return reply({error: 'input'}, 400); }
    if (!validators[dataset](value)) return reply({error: 'input'}, 400);
    const updatedAt = new Date().toISOString();
    // A single statement checks the current revision and inserts an immutable version.
    const saved = await env.DB.prepare(
      'INSERT OR IGNORE INTO account_nutrition_versions (user_id,dataset,revision,operation_id,payload,updated_at) ' +
      'SELECT ?,?,?,?,?,? WHERE COALESCE((SELECT MAX(revision) FROM account_nutrition_versions WHERE user_id=? AND dataset=?),0)=?'
    ).bind(user, dataset, baseRevision + 1, operationId, payload, updatedAt, user, dataset, baseRevision).run();
    if (saved.meta?.changes) return reply({userKey: user, revision: baseRevision + 1, updatedAt});
    const previous = await env.DB.prepare(
      'SELECT revision,payload,updated_at AS updatedAt FROM account_nutrition_versions WHERE user_id=? AND dataset=? AND operation_id=?'
    ).bind(user, dataset, operationId).first();
    if (previous?.revision === baseRevision + 1 && previous.payload === payload) {
      return reply({userKey: user, revision: previous.revision, updatedAt: previous.updatedAt});
    }
    return reply({error: 'conflict'}, 409);
  } catch {
    return reply({error: 'storage'}, 503);
  }
}
