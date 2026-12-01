// The LMA namespace and its extension API: registerFeature, registerLeadPanel,
// registerAIAction, registerColumn, registerData, registerReducer. See README.md.
export const LMA = {
  version: '1.0.0',
  // true under Vitest: simulated AI delays and sync timers drop to ~0.
  testMode: typeof import.meta !== 'undefined' && !!import.meta.env?.VITEST,
  loadErrors: [],
  registries: { features: [], leadPanels: [], aiActions: [], columns: [] },
  _dataSeeds: {},
  _reducers: {},
  _listeners: new Set(),
  _regVersion: 0,
};
(function (L) {
  const RESERVED = ['demo', 'persona', 'lead', 'duplicate', 'companyChange', 'outreach', 'nurture', 'sync', 'activity', 'signal'];
  L._emit = () => { L._regVersion++; L._listeners.forEach((f) => f()); };
  L._subscribeRegistry = (f) => { L._listeners.add(f); return () => L._listeners.delete(f); };
  function upsert(kind, def, required) {
    for (const k of required) if (def[k] == null) throw new Error(`LMA.${kind}: missing "${k}" in ${JSON.stringify(def.id || def)}`);
    const arr = L.registries[kind];
    const item = { order: 100, ...def };
    const i = arr.findIndex((x) => x.id === item.id);
    if (i >= 0) arr[i] = item; else arr.push(item);
    arr.sort((a, b) => a.order - b.order);
    L._emit();
    return item;
  }
  L.registerFeature = (def) => upsert('features', { nav: true, capability: null, icon: 'grid', ...def }, ['id', 'label', 'route', 'component']);
  L.registerLeadPanel = (def) => upsert('leadPanels', def, ['id', 'label', 'component']);
  L.registerAIAction = (def) => upsert('aiActions', { scope: 'lead', ...def }, ['id', 'label', 'run']);
  L.registerColumn = (def) => upsert('columns', { table: 'queue', ...def }, ['id', 'label', 'render']);
  L.registerData = (ns, data) => {
    if (RESERVED.includes(ns)) throw new Error(`LMA.registerData: "${ns}" is a reserved core namespace`);
    L._dataSeeds[ns] = data;
    if (L.store) L.store._seedExt(ns, data);
  };
  L.registerReducer = (ns, fn) => {
    if (RESERVED.includes(ns)) throw new Error(`LMA.registerReducer: "${ns}" is a reserved core namespace`);
    L._reducers[ns] = fn;
  };
  L._unregister = (kind, id) => { L.registries[kind] = L.registries[kind].filter((x) => x.id !== id); L._emit(); };
  L.navigate = (hash) => { location.hash = hash.startsWith('#') ? hash : '#' + hash; };
})(LMA);

if (typeof window !== 'undefined') window.LMA = LMA; // handy in the browser console
