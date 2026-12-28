import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { canonicalize, digest } from '../../contracts/src/index.js';
import {
  parseSyntheticPeNamespace,
  peKinds,
  peStages,
  syntheticPeNamespaceDigest,
} from './synthetic-pe-namespace.js';

const fixture = JSON.parse(
  readFileSync(new URL('../../../fixtures/jubail-pe/namespace-r17.json', import.meta.url), 'utf8'),
);
describe('synthetic PE namespace', () => {
  it('covers the bounded stages and distinct evidence and intent kinds', () => {
    const parsed = parseSyntheticPeNamespace(fixture);
    expect(new Set(parsed.points.map((p) => p.stage))).toEqual(new Set(peStages));
    expect(new Set(parsed.points.map((p) => p.kind))).toEqual(new Set(peKinds));
    expect(parsed.synthetic).toBe(true);
  });
  it('has a deterministic canonical digest and binds the revision', () => {
    expect(syntheticPeNamespaceDigest(fixture)).toBe(digest(JSON.parse(canonicalize(fixture))));
    expect(syntheticPeNamespaceDigest(fixture)).toBe(
      'a55b7e587681278200956cd4233db29bdec4fb5f4abe430d69a0c64ff4aafc8d',
    );
    expect(syntheticPeNamespaceDigest({ ...fixture, revision: 'R18' })).not.toBe(
      syntheticPeNamespaceDigest(fixture),
    );
  });
  it('rejects duplicate IDs, undeclared dependencies and authority fields', () => {
    const duplicate = structuredClone(fixture);
    duplicate.points.push(duplicate.points[0]);
    expect(() => parseSyntheticPeNamespace(duplicate)).toThrow('INVALID_POINT_ID');
    const unknown = structuredClone(fixture);
    unknown.points[0].dependsOn = ['UNKNOWN'];
    expect(() => parseSyntheticPeNamespace(unknown)).toThrow('INVALID_POINT');
    expect(() => parseSyntheticPeNamespace({ ...fixture, approved: true })).toThrow('INVALID_NAMESPACE');
  });
  it('rejects mismatched stage and kind and never mutates the source', () => {
    const parsed = parseSyntheticPeNamespace(fixture);
    parsed.points[0]!.meaning = 'changed';
    expect(parsed.points[0]!.meaning).not.toBe(fixture.points[0].meaning);
    const bad = structuredClone(fixture);
    bad.points[0].kind = 'READBACK';
    expect(() => parseSyntheticPeNamespace(bad)).toThrow('INVALID_POINT_ID');
  });
});
