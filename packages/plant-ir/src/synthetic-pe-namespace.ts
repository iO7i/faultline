import { digest } from '../../contracts/src/index.js';

export const peStages = ['FEED', 'REACT', 'RECYCLE', 'DEGAS', 'EXTRUDE', 'HANDLING'] as const;
export const peKinds = [
  'TELEMETRY',
  'DERIVED',
  'PROPOSAL',
  'GATEWAY',
  'READBACK',
  'QUALITY',
  'TIMESTAMP',
  'PROVENANCE',
] as const;
type Stage = (typeof peStages)[number];
type Kind = (typeof peKinds)[number];
export type SyntheticPePoint = {
  id: string;
  stage: Stage;
  kind: Kind;
  meaning: string;
  dependsOn: string[];
};
export type SyntheticPeNamespace = {
  schemaVersion: 1;
  synthetic: true;
  plant: 'JUBAIL-PE-DEMO';
  revision: string;
  engineeringReferences: string[];
  points: SyntheticPePoint[];
};

const record = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);
const exactKeys = (v: Record<string, unknown>, keys: string[]) =>
  Object.keys(v).length === keys.length && keys.every((k) => Object.hasOwn(v, k));
const token = (v: unknown): v is string => typeof v === 'string' && /^[A-Z][A-Z0-9-]*$/.test(v);
const uniqueTokens = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every(token) && new Set(v).size === v.length;

// Identifiers describe synthetic evidence or intent; they never grant authority.
export function parseSyntheticPeNamespace(value: unknown): SyntheticPeNamespace {
  if (
    !record(value) ||
    !exactKeys(value, [
      'schemaVersion',
      'synthetic',
      'plant',
      'revision',
      'engineeringReferences',
      'points',
    ]) ||
    value.schemaVersion !== 1 ||
    value.synthetic !== true ||
    value.plant !== 'JUBAIL-PE-DEMO' ||
    !token(value.revision) ||
    !uniqueTokens(value.engineeringReferences) ||
    !Array.isArray(value.points) ||
    value.points.length === 0
  )
    throw new Error('INVALID_NAMESPACE');
  const refs = value.engineeringReferences;
  const seen = new Set<string>();
  for (const point of value.points) {
    if (
      !record(point) ||
      !exactKeys(point, ['id', 'stage', 'kind', 'meaning', 'dependsOn']) ||
      typeof point.stage !== 'string' ||
      !(peStages as readonly string[]).includes(point.stage) ||
      typeof point.kind !== 'string' ||
      !(peKinds as readonly string[]).includes(point.kind) ||
      typeof point.id !== 'string' ||
      typeof point.meaning !== 'string' ||
      !point.meaning.trim() ||
      !uniqueTokens(point.dependsOn) ||
      !point.dependsOn.every((r) => refs.includes(r))
    )
      throw new Error('INVALID_POINT');
    const parts = point.id.split('.');
    if (
      parts.length !== 5 ||
      parts[0] !== 'SYNPE' ||
      parts[1] !== point.stage ||
      !token(parts[2]) ||
      parts[3] !== point.kind ||
      !token(parts[4]) ||
      seen.has(point.id)
    )
      throw new Error('INVALID_POINT_ID');
    seen.add(point.id);
  }
  return structuredClone(value) as SyntheticPeNamespace;
}

export const syntheticPeNamespaceDigest = (value: unknown) => digest(parseSyntheticPeNamespace(value));
