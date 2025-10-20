/**
 * Script de verificación del SDK
 * Verifica que el paquete está listo para publicar
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Verificando SDK de Wasapaso...\n');

let errors = 0;
let warnings = 0;

// 1. Verificar que existe package.json
console.log('✓ Verificando package.json...');
const packagePath = path.join(__dirname, 'package.json');
if (!fs.existsSync(packagePath)) {
  console.error('✗ package.json no encontrado');
  errors++;
} else {
  const pkg = require('./package.json');

  // Verificar campos requeridos
  if (!pkg.name) {
    console.error('✗ package.json: falta el campo "name"');
    errors++;
  }
  if (!pkg.version) {
    console.error('✗ package.json: falta el campo "version"');
    errors++;
  }
  if (!pkg.main) {
    console.error('✗ package.json: falta el campo "main"');
    errors++;
  }
  if (!pkg.types) {
    console.error('✗ package.json: falta el campo "types"');
    errors++;
  }

  console.log(`  Nombre: ${pkg.name}`);
  console.log(`  Versión: ${pkg.version}`);
  console.log(`  Main: ${pkg.main}`);
  console.log(`  Types: ${pkg.types}`);
}

// 2. Verificar que existe el directorio dist
console.log('\n✓ Verificando directorio dist...');
const distPath = path.join(__dirname, 'dist');
if (!fs.existsSync(distPath)) {
  console.error('✗ Directorio dist/ no encontrado. Ejecuta: npm run build');
  errors++;
} else {
  console.log('  Directorio dist/ existe');

  // Verificar archivos principales
  const mainFile = path.join(distPath, 'index.js');
  const typesFile = path.join(distPath, 'index.d.ts');

  if (!fs.existsSync(mainFile)) {
    console.error('✗ dist/index.js no encontrado');
    errors++;
  }
  if (!fs.existsSync(typesFile)) {
    console.error('✗ dist/index.d.ts no encontrado');
    errors++;
  }
}

// 3. Verificar que existe README
console.log('\n✓ Verificando README.md...');
const readmePath = path.join(__dirname, 'README.md');
if (!fs.existsSync(readmePath)) {
  console.error('✗ README.md no encontrado');
  errors++;
} else {
  const readme = fs.readFileSync(readmePath, 'utf-8');
  if (readme.length < 1000) {
    console.warn('⚠ README.md parece muy corto');
    warnings++;
  }
  console.log(`  Tamaño: ${readme.length} caracteres`);
}

// 4. Verificar que existe LICENSE
console.log('\n✓ Verificando LICENSE...');
const licensePath = path.join(__dirname, 'LICENSE');
if (!fs.existsSync(licensePath)) {
  console.warn('⚠ LICENSE no encontrado');
  warnings++;
}

// 5. Verificar archivos de código fuente
console.log('\n✓ Verificando archivos fuente...');
const requiredFiles = [
  'src/index.ts',
  'src/types.ts',
  'src/WasapasoClient.ts',
  'src/modules/Sessions.ts',
  'src/modules/Messages.ts'
];

requiredFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (!fs.existsSync(filePath)) {
    console.error(`✗ ${file} no encontrado`);
    errors++;
  }
});

// 6. Verificar .npmignore
console.log('\n✓ Verificando .npmignore...');
const npmignorePath = path.join(__dirname, '.npmignore');
if (!fs.existsSync(npmignorePath)) {
  console.warn('⚠ .npmignore no encontrado - se usará .gitignore');
  warnings++;
}

// 7. Verificar ejemplos
console.log('\n✓ Verificando ejemplos...');
const examplesPath = path.join(__dirname, 'examples');
if (!fs.existsSync(examplesPath)) {
  console.warn('⚠ Directorio examples/ no encontrado');
  warnings++;
} else {
  const examples = fs.readdirSync(examplesPath);
  console.log(`  Ejemplos encontrados: ${examples.length}`);
}

// Resumen
console.log('\n' + '='.repeat(50));
if (errors === 0 && warnings === 0) {
  console.log('✅ ¡SDK LISTO PARA PUBLICAR!');
  console.log('\nPara publicar, ejecuta:');
  console.log('  npm login');
  console.log('  npm publish --access public');
} else {
  if (errors > 0) {
    console.error(`❌ ${errors} error(es) encontrado(s)`);
  }
  if (warnings > 0) {
    console.warn(`⚠️  ${warnings} advertencia(s) encontrada(s)`);
  }
  if (errors > 0) {
    console.log('\nPor favor corrige los errores antes de publicar.');
    process.exit(1);
  }
}
