try {
  const dotenv = await import('dotenv');
  if (dotenv && dotenv.config) {
    dotenv.config();
  }
} catch (_error) {
  // dotenv no está instalado, usando variables de entorno del sistema
}

let sgMail;
try {
  sgMail = (await import('@sendgrid/mail')).default;
} catch (_error) {
  console.error('Error: @sendgrid/mail no está instalado.');
  console.error('Solución:');
  console.error('  1. Ejecuta: npm install');
  console.error('  2. Esto instalará @sendgrid/mail y dotenv');
  console.error('  3. Luego vuelve a ejecutar: npm run test:sendgrid');
  process.exit(1);
}

const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY;
const FROM_EMAIL = process.env.SENDGRID_FROM_EMAIL || 'noreply@lebane.com';
const TO_EMAIL = process.env.SENDGRID_TO_EMAIL;

const checks = {
  'SENDGRID_API_KEY': {
    value: SENDGRID_API_KEY,
    required: true,
    valid: SENDGRID_API_KEY && SENDGRID_API_KEY !== 'your_sendgrid_api_key_here' && SENDGRID_API_KEY.length > 0,
  },
  'SENDGRID_FROM_EMAIL': {
    value: FROM_EMAIL,
    required: true,
    valid: FROM_EMAIL && FROM_EMAIL.includes('@'),
  },
  'SENDGRID_TO_EMAIL': {
    value: TO_EMAIL,
    required: true,
    valid: TO_EMAIL && TO_EMAIL !== 'tu-email@ejemplo.com' && TO_EMAIL.includes('@'),
  },
};

let allValid = true;

for (const [key, check] of Object.entries(checks)) {
  const maskedValue = key === 'SENDGRID_API_KEY' 
    ? (check.value ? `${check.value.substring(0, 10)}...` : 'no configurada')
    : check.value || 'no configurada';
  
  if (!check.valid) {
    console.log(`${key}: ${maskedValue} - INVALIDO`);
  }
  
  if (check.required && !check.valid) {
    allValid = false;
  }
}

if (!allValid) {
  console.error('Configuración incompleta. Por favor:');
  console.error('  1. Copia .env.example a .env: cp .env.example .env');
  console.error('  2. Edita .env con tus credenciales de SendGrid');
  console.error('  3. Asegúrate de que el correo FROM_EMAIL esté verificado en SendGrid');
  process.exit(1);
}

sgMail.setApiKey(SENDGRID_API_KEY);

const testReportData = {
  summary: {
    numPassedTests: 5,
    numFailedTests: 0,
    numPendingTests: 0,
    numTodoTests: 0,
    numTotalTests: 5,
    startTime: new Date().toISOString(),
    duration: '2.34s',
  },
  testResults: [
    {
      testFilePath: '/test/example.test.js',
      numPassingTests: 5,
      numFailingTests: 0,
      numPendingTests: 0,
      numTodoTests: 0,
      testResults: [
        { title: 'Test de ejemplo 1', status: 'passed', failureMessages: [], duration: 100 },
        { title: 'Test de ejemplo 2', status: 'passed', failureMessages: [], duration: 150 },
      ],
    },
  ],
  coverage: {
    lines: { total: 100, covered: 85, percentage: '85.00' },
    statements: { total: 100, covered: 85, percentage: '85.00' },
    functions: { total: 50, covered: 45, percentage: '90.00' },
    branches: { total: 40, covered: 35, percentage: '87.50' },
  },
};

try {
  const { sendTestReport } = await import('../src/services/sendEmailService.js');
  
  await sendTestReport(testReportData);
  
  console.log('Correo de prueba enviado exitosamente.');
  console.log(`Revisa tu bandeja de entrada en: ${TO_EMAIL}`);
  
} catch (error) {
  console.error('Error al enviar el correo de prueba:');
  console.error(error.message);
  
  if (error.response) {
    console.error('Detalles del error de SendGrid:');
    console.error(JSON.stringify(error.response.body, null, 2));
  }
  
  console.error('Posibles causas:');
  console.error('  - La API Key de SendGrid no es válida');
  console.error('  - El correo FROM_EMAIL no está verificado en SendGrid');
  console.error('  - Problemas de conectividad');
  
  process.exit(1);
}
