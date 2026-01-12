import { existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

const requiredFiles = [
  'jest-reporter.js',
  'src/services/sendEmailService.js',
  'jest.setup.env.js',
  '.env.example',
  'scripts/test-sendgrid-config.js',
];

let allFilesExist = true;

for (const file of requiredFiles) {
  const filePath = join(rootDir, file);
  const exists = existsSync(filePath);
  if (!exists) {
    console.error(`Archivo faltante: ${file}`);
    allFilesExist = false;
  }
}

if (!allFilesExist) {
  console.error('Faltan algunos archivos. Por favor verifica la instalación.');
  process.exit(1);
}

try {
  const reporterPath = join(rootDir, 'jest-reporter.js');
  const reporterContent = await import('fs/promises').then(fs => 
    fs.readFile(reporterPath, 'utf-8')
  );
  
  const checks = {
    'Tiene clase SendGridReporter': reporterContent.includes('class SendGridReporter'),
    'Tiene método onRunComplete': reporterContent.includes('onRunComplete'),
    'Tiene método onTestResult': reporterContent.includes('onTestResult'),
    'Exporta la clase': reporterContent.includes('module.exports') || reporterContent.includes('export'),
  };
  
  for (const [check, passed] of Object.entries(checks)) {
    if (!passed) {
      console.error(`Error: ${check}`);
      allFilesExist = false;
    }
  }
  
} catch (error) {
  console.error(`Error al verificar reporter: ${error.message}`);
  allFilesExist = false;
}

try {
  const servicePath = join(rootDir, 'src/services/sendEmailService.js');
  const serviceContent = await import('fs/promises').then(fs => 
    fs.readFile(servicePath, 'utf-8')
  );
  
  const checks = {
    'Importa SendGrid': serviceContent.includes('@sendgrid/mail'),
    'Tiene función sendTestReport': serviceContent.includes('sendTestReport'),
    'Maneja errores': serviceContent.includes('catch') || serviceContent.includes('try'),
  };
  
  for (const [check, passed] of Object.entries(checks)) {
    if (!passed) {
      console.error(`Error: ${check}`);
    }
  }
  
} catch (error) {
  console.error(`Error al verificar servicio: ${error.message}`);
}

try {
  const jestConfigPath = join(rootDir, 'jest.config.js');
  const jestConfigContent = await import('fs/promises').then(fs => 
    fs.readFile(jestConfigPath, 'utf-8')
  );
  
  const hasReporter = jestConfigContent.includes('jest-reporter.js') || 
                      jestConfigContent.includes('reporters');
  
  if (!hasReporter) {
    console.warn('El reporter puede no estar configurado correctamente en jest.config.js');
  }
  
} catch (error) {
  console.error(`Error al verificar Jest: ${error.message}`);
}

if (allFilesExist) {
  console.log('Verificación completada. Todos los archivos están en su lugar.');
} else {
  console.error('Hay problemas con la configuración. Por favor revisa los errores arriba.');
  process.exit(1);
}
