// DXF file names for the team's CAM software (lib/dxf-name.js).

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { dxfFileName, dxfInfoFromLuna, inchesFromLabel } = require('../lib/dxf-name');

test('plate on the CNC: number, material, thickness, CNC', () => {
  assert.equal(dxfFileName({ partNumber: '26O-E018', material: '6061 Aluminum', thickness: '1/4', machine: 'CNC Router' }),
    '26O-E018_6061-ALUMINUM_0.250in_CNC.dxf');
  assert.equal(dxfFileName({ partNumber: '26O-E020', material: 'Polycarbonate', thickness: '0.125"', machine: 'Mill' }),
    '26O-E020_POLYCARBONATE_0.125in_CNC.dxf');
});

test('not a CNC part, or nothing set, says so', () => {
  assert.equal(dxfFileName({ partNumber: '26O-E005', material: '6061', thickness: '1/8', machine: 'Bandsaw' }),
    '26O-E005_6061_0.125in_NOT-CNC.dxf');
  assert.equal(dxfFileName({ partNumber: '26O-E005', material: '6061', thickness: '1/8', machine: 'CNC Lathe' }),
    '26O-E005_6061_0.125in_NOT-CNC.dxf');
  assert.equal(dxfFileName({ partNumber: '26O-E006' }), '26O-E006_NO-MATERIAL_NO-THICKNESS_NO-MACHINE.dxf');
});

test('box tube sides say TUBE and the side', () => {
  assert.equal(dxfFileName({ partNumber: '26O-E003', material: '6061 Aluminum', thickness: '', machine: 'CNC Router', side: 'top' }),
    '26O-E003_6061-ALUMINUM_TUBE_CNC_top-side.dxf');
});

test('no field ever holds an underscore or odd characters', () => {
  assert.equal(dxfFileName({ partNumber: 'a/b_c', material: 'Al_6061 (T6)', thickness: 'thick', machine: 'CNC' }),
    'A-B-C_AL-6061-T6_THICK_CNC.dxf');
});

test('thickness names', () => {
  assert.equal(inchesFromLabel('1/4'), 0.25);
  assert.equal(inchesFromLabel('0.09 in'), 0.09);
  assert.equal(inchesFromLabel('1-1/2"'), 1.5);
  assert.equal(inchesFromLabel('thin'), null);
});

test('reads material, thickness and machine from the LUNA part', () => {
  const options = { thicknesses: [{ id: 8, name: '1/4' }], tools: [{ id: 2, name: 'CNC Router' }] };
  assert.deepEqual(dxfInfoFromLuna({ material: '6061', material_thickness_id: 8, tool_id: 2 }, options),
    { material: '6061', thickness: '1/4', machine: 'CNC Router' });
  assert.deepEqual(dxfInfoFromLuna({}, options), { material: '', thickness: '', machine: '' });
});
