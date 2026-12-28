# Synthetic PE tag namespace

This is a fictional contributor fixture, not a model of a real Jubail facility,
an operating envelope, a safety specification or a control interface.

## Naming

Use `SYNPE.<STAGE>.<EQUIPMENT>.<KIND>.<POINT>`. Components are uppercase
ASCII tokens with optional hyphens. The six stage tokens are FEED, REACT,
RECYCLE, DEGAS, EXTRUDE and HANDLING. Equipment and point tokens identify
fictional roles within a stage. Never import site tag names or credentials.

KIND separates TELEMETRY (observations), DERIVED (calculation results),
PROPOSAL (unexecuted intent), GATEWAY (boundary observations), READBACK
(independent observations), QUALITY, TIMESTAMP and PROVENANCE. A name is
never a permit, approval or execution instruction. The fixture contains
descriptions, not operating limits or writable endpoints.

## Revision and provenance

The schema version governs the naming grammar. The engineering revision and
declared reference tokens bind the fixture to a synthetic engineering basis.
R17 and R18 may change the declared dependencies without changing a point's
meaning. If meaning changes, allocate a new point ID; preserve old fixtures.
References are identifiers only and do not imply approval. Keep evidence,
authority decisions, dispatch and verification in their existing boundaries.

To add a point, select a stage and kind, use a unique equipment/point pair,
declare any new synthetic engineering references, and add a fixture test.
Run `pnpm test` and `pnpm build`. The namespace digest uses the contracts
package's canonical JSON digest. Array order is part of the fixture identity.

## Example

See [the R17 fixture](../fixtures/jubail-pe/namespace-r17.json). Its entries
are symbolic and contain no plant connection, safety limits or execution path.
