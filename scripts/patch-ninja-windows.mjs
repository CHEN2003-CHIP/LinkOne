// Workaround for Windows builds without LongPathsEnabled: shorten only the intermediate
// object-path aliases in CMake's generated Ninja graph. Final shared libraries still live in
// their normal Gradle/CMake locations.
import fs from 'node:fs';
const file = process.argv[2];
if (!file) throw new Error('Usage: node scripts/patch-ninja-windows.mjs <path/to/build.ninja>');
const aliases = [
  ['rnasyncstorage_autolinked_build/CMakeFiles/react_codegen_rnasyncstorage.dir/', 'ob/async/'],
  ['RNDateTimePickerCGen_autolinked_build/CMakeFiles/react_codegen_RNDateTimePickerCGen.dir/', 'ob/datetime/'],
  ['rnreanimated_autolinked_build/CMakeFiles/react_codegen_rnreanimated.dir/', 'ob/reanimated/'],
  ['rnworklets_autolinked_build/CMakeFiles/react_codegen_rnworklets.dir/', 'ob/worklets/'],
  ['rngesturehandler_codegen_autolinked_build/CMakeFiles/react_codegen_rngesturehandler_codegen.dir/', 'ob/gesture/'],
  ['safeareacontext_autolinked_build/CMakeFiles/react_codegen_safeareacontext.dir/', 'ob/safearea/'],
  ['rnscreens_autolinked_build/CMakeFiles/react_codegen_rnscreens.dir/', 'ob/screens/'],
  ['rnsvg_autolinked_build/CMakeFiles/react_codegen_rnsvg.dir/', 'ob/svg/'],
  ['rnskia_autolinked_build/CMakeFiles/react_codegen_rnskia.dir/', 'ob/skia/'],
  ['lottiereactnative_autolinked_build/CMakeFiles/react_codegen_lottiereactnative.dir/', 'ob/lottie/'],
];
let text = fs.readFileSync(file, 'utf8');
let changed = 0;
for (const [from, to] of aliases) {
  for (const [a, b] of [[from, to], [from.replaceAll('/', '\\'), to.replaceAll('/', '\\')]]) {
    const parts = text.split(a);
    changed += parts.length - 1;
    text = parts.join(b);
  }
}
fs.writeFileSync(file, text);
console.log(`shortened ${changed} Ninja object paths in ${file}`);


