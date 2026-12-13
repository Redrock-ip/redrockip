// A single text-only worksheet. Inline strings keep IPs as text and never
// interpret cell contents as formulas. Store five small XML files in a ZIP.
const encoder = new TextEncoder();
const crcTable = Uint32Array.from({length:256}, (_,i)=>{
  for (let j=0;j<8;j++) i = (i>>>1) ^ ((i&1) ? 0xedb88320 : 0);
  return i;
});
function archive(files) {
  const local = [], directory = [];
  let offset = 0, length = 0;
  const word = n => [n & 255, (n>>>8)&255];
  const dword = n => [...word(n), ...word(n>>>16)];
  for (const [path,xml] of Object.entries(files)) {
    const name = encoder.encode(path), data = encoder.encode(xml);
    let crc = -1;
    for (const byte of data) crc = (crc>>>8) ^ crcTable[(crc^byte)&255];
    const info = [20,0,0,0,0,0,0,0,33,0,...dword(~crc),...dword(data.length),...dword(data.length),...word(name.length),0,0];
    const file = new Uint8Array([80,75,3,4,...info,...name]);
    const entry = new Uint8Array([80,75,1,2,20,0,...info,0,0,0,0,0,0,0,0,0,0,...dword(offset),...name]);
    directory.push(entry);
    local.push(file,data);
    offset += file.length + data.length;
    length += entry.length;
  }
  const count = word(directory.length);
  const end = new Uint8Array([80,75,5,6,0,0,0,0,...count,...count,...dword(length),...dword(offset),0,0]);
  return new Blob([...local,...directory,end]);
}
export function sheet(rows) {
  const xml = input => String(input).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'')
    .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const office = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const main = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const rel = (type,target) => '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+office+'/'+type+'" Target="'+target+'"/></Relationships>';
  const columns = [18,35,28,46,28,28].map((width,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+width+'" customWidth="1"/>').join('');
  const body = rows.map(row=>'<row>'+row.map(v=>'<c t="inlineStr"><is><t>'+xml(v)+'</t></is></c>').join('')+'</row>').join('');
  return archive({
    '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
    '_rels/.rels':rel('officeDocument','xl/workbook.xml'),
    'xl/workbook.xml':'<workbook xmlns="'+main+'" xmlns:r="'+office+'"><sheets><sheet name="IP" sheetId="1" r:id="rId1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels':rel('worksheet','worksheets/sheet1.xml'),
    'xl/worksheets/sheet1.xml':'<worksheet xmlns="'+main+'"><cols>'+columns+'</cols><sheetData>'+body+'</sheetData></worksheet>'
  });
}
