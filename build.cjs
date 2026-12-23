const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm');
const parts = ['base', 'plan', 'work', 'discover', 'advice', 'sim', 'study', 'report', 'notice', 'events']
  .map((s) => '// ' + s + '\n' + fs.readFileSync(path.join(__dirname, 'src', s + '.js'), 'utf8'))
  .join('\n');
const source = '(() => {\n' + parts + '\n})();\n';
new vm.Script(source, { filename: 'app.js' });
fs.writeFileSync(
  path.join(__dirname, 'app.js'),
  '// src의 화면 모듈을 build.cjs로 묶은 파일입니다.\n' + source,
);
