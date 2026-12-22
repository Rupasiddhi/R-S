// Microsoft Store සඳහා .msix සාදයි (Windows runner එකේ, `tauri build` වලින් පසුව).
// Partner Center → Product identity හි අගයන් msix/identity.json හි තිබිය යුතුය.
// Package එක unsigned ය — Store එකට upload කළ පසු Microsoft විසින් sign කරයි.
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, rmSync, existsSync, readdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const tauri = resolve(here, '..', 'src-tauri');
const release = join(tauri, 'target', 'release');
const id = JSON.parse(readFileSync(resolve(here, '..', 'msix', 'identity.json'), 'utf8'));
const version = JSON.parse(readFileSync(join(tauri, 'tauri.conf.json'), 'utf8')).version;
if (+version.split('.')[0] < 1) throw new Error('Store packages need a version of 1.0.0 or higher');
const placeholder = id.identityName.includes('Placeholder');
if (placeholder) console.log('::warning::msix/identity.json still has placeholder values: this .msix cannot be uploaded to the Store yet');

const layout = join(release, 'msix-layout');
const outDir = join(release, 'bundle', 'msix');
rmSync(layout, { recursive: true, force: true });
mkdirSync(join(layout, 'Assets'), { recursive: true });
mkdirSync(outDir, { recursive: true });
copyFileSync(join(release, 'rupasiddhi.exe'), join(layout, 'rupasiddhi.exe'));
for (const f of ['StoreLogo.png', 'Square44x44Logo.png', 'Square150x150Logo.png'])
  copyFileSync(join(tauri, 'icons', f), join(layout, 'Assets', f));

const x = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
writeFileSync(join(layout, 'AppxManifest.xml'), `<?xml version="1.0" encoding="utf-8"?>
<Package xmlns="http://schemas.microsoft.com/appx/manifest/foundation/windows10"
         xmlns:uap="http://schemas.microsoft.com/appx/manifest/uap/windows10"
         xmlns:rescap="http://schemas.microsoft.com/appx/manifest/foundation/windows10/restrictedcapabilities"
         IgnorableNamespaces="uap rescap">
  <Identity Name="${x(id.identityName)}" Publisher="${x(id.publisher)}" Version="${version}.0" ProcessorArchitecture="x64" />
  <Properties>
    <DisplayName>${x(id.displayName)}</DisplayName>
    <PublisherDisplayName>${x(id.publisherDisplayName)}</PublisherDisplayName>
    <Logo>Assets\\StoreLogo.png</Logo>
  </Properties>
  <Dependencies>
    <TargetDeviceFamily Name="Windows.Desktop" MinVersion="10.0.17763.0" MaxVersionTested="10.0.26100.0" />
  </Dependencies>
  <Resources>
    <Resource Language="si-LK" />
    <Resource Language="en-US" />
  </Resources>
  <Applications>
    <Application Id="Rupasiddhi" Executable="rupasiddhi.exe" EntryPoint="Windows.FullTrustApplication">
      <uap:VisualElements DisplayName="${x(id.displayName)}" Description="රූපසිද්ධි — පාළි ව්‍යාකරණ සංහිතා"
        BackgroundColor="transparent" Square150x150Logo="Assets\\Square150x150Logo.png" Square44x44Logo="Assets\\Square44x44Logo.png" />
    </Application>
  </Applications>
  <Capabilities>
    <rescap:Capability Name="runFullTrust" />
  </Capabilities>
</Package>
`);

const kits = 'C:\\Program Files (x86)\\Windows Kits\\10\\bin';
const makeappx = readdirSync(kits).filter(d => /^10\./.test(d))
  .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
  .map(d => join(kits, d, 'x64', 'makeappx.exe')).find(existsSync);
if (!makeappx) throw new Error('makeappx.exe not found in the Windows SDK');
const out = join(outDir, `Rupasiddhi_${version}_x64${placeholder ? '_NOT-FOR-STORE' : ''}.msix`);
execFileSync(makeappx, ['pack', '/o', '/d', layout, '/p', out], { stdio: 'inherit' });
console.log('msix ready:', out, JSON.stringify({ ...id, version: version + '.0' }));
