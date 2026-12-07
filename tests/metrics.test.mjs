import {test} from 'node:test'
import assert from 'node:assert/strict'
import {summarize,safeDownload} from '../src/services/metrics.mjs'
test('empty results are not fabricated',()=>assert.deepEqual(summarize([]),{total:0,completed:0,completion:null,mean:null,modes:[]}))
test('average uses only completed sessions with valid times',()=>{const r=summarize([{status:'completed',modality:'desktop',evacuation_time:10},{status:'completed',modality:'vr',evacuation_time:20},{status:'failed',modality:'vr',evacuation_time:100},{status:'completed',modality:'desktop',evacuation_time:null}]);assert.equal(r.mean,15);assert.equal(r.completion,75);assert.equal(r.modes.length,2)})
test('only safe HTTPS downloads',()=>{assert.equal(safeDownload('javascript:alert(1)'),'');assert.equal(safeDownload('http://example.com/file'),'');assert.equal(safeDownload('https://user:pass@example.com/file'),'');assert.equal(safeDownload('https://example.com/file'),'https://example.com/file')})
