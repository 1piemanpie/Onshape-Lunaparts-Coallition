// DXF file names the team's CAM software can read (Micah, 2026-12-30).
//
//   <PART>_<MATERIAL>_<THICKNESS>_<MACHINE>[_<SIDE>].dxf
//   26O-E018_6061-ALUMINUM_0.250in_CNC.dxf
//   26O-E003_6061-ALUMINUM_TUBE_CNC_top-side.dxf
//
// Fields are split by "_"; no field ever holds a "_" (anything that isn't a
// letter, digit, "." or "-" becomes "-"). Material, thickness and machine come
// from the LUNA part, which holds what was typed or picked on the panel's card
// (the material box, the Thickness and Machine chips), not from Onshape, so
// naming a DXF costs no Onshape calls.
//
// MACHINE is CNC (machine name has cnc, mill or router, not lathe), NOT-CNC
// (another machine is set), or NO-MACHINE (none set). A missing material or
// thickness is NO-MATERIAL / NO-THICKNESS so the CAM software can stop and
// ask. Box tube sides say TUBE where a plate has its thickness.

const isCncTool = (name) => /cnc|mill|router/i.test(name || '') && !/lathe/i.test(name || '');

// One field: upper case, only A-Z 0-9 . -, never empty.
function field(text, fallback) {
  const clean = String(text || '').toUpperCase().replace(/[^A-Z0-9.]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  return clean || fallback;
}

// LUNA thickness names look like "1/4", '0.125"' or "1/8 in". Inches with
// three decimals ("0.250in"), or the name itself if it isn't a number.
function inchesFromLabel(label) {
  const text = String(label || '').replace(/["”]|in(ch(es)?)?\b|\s/gi, '');
  const mixed = text.match(/^(\d+)-(\d+)\/(\d+)$/);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  const frac = text.match(/^(\d+)\/(\d+)$/);
  if (frac && Number(frac[2])) return Number(frac[1]) / Number(frac[2]);
  const n = Number(text);
  return text && Number.isFinite(n) && n > 0 ? n : null;
}

function thicknessField(label) {
  if (!label) return 'NO-THICKNESS';
  const inches = inchesFromLabel(label);
  return inches ? `${inches.toFixed(3)}in` : field(label, 'NO-THICKNESS');
}

function machineField(toolName) {
  if (!toolName) return 'NO-MACHINE';
  return isCncTool(toolName) ? 'CNC' : 'NOT-CNC';
}

// info: { partNumber, material, thickness (LUNA thickness name), machine
// (LUNA tool name), side (box tube side, e.g. "top") }.
function dxfFileName(info) {
  const parts = [
    field(info.partNumber, 'PART'),
    field(info.material, 'NO-MATERIAL'),
    info.side ? 'TUBE' : thicknessField(info.thickness),
    machineField(info.machine),
  ];
  if (info.side) parts.push(`${field(info.side, 'SIDE').toLowerCase()}-side`);
  return `${parts.join('_')}.dxf`;
}

// The LUNA part's material, thickness name and machine name, for dxfFileName.
// part: a LUNA part (from the synced list); options: getOptions().
function dxfInfoFromLuna(part, options) {
  const material = part && part.material && typeof part.material === 'object' ? part.material.name : part && part.material;
  const thickness = part && (options.thicknesses || []).find((t) => t.id === Number(part.material_thickness_id));
  const tool = part && (options.tools || []).find((t) => t.id === Number(part.tool_id));
  return {
    material: material || '',
    thickness: thickness ? thickness.name : '',
    machine: tool ? tool.name : '',
  };
}

module.exports = { dxfFileName, dxfInfoFromLuna, inchesFromLabel, isCncTool };
