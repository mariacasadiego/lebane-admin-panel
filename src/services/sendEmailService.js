import sgMail from '@sendgrid/mail';

const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY;
const FROM_EMAIL = process.env.SENDGRID_FROM_EMAIL || 'noreply@lebane.com';
const TO_EMAIL = process.env.SENDGRID_TO_EMAIL;

if (SENDGRID_API_KEY) {
  sgMail.setApiKey(SENDGRID_API_KEY);
}

function getStatusLabel(status) {
  return status === 'passed' ? 'PASSED' : status === 'failed' ? 'FAILED' : 'PENDING';
}

function getStatusBadge(status) {
  const colors = {
    passed: { bg: '#e8f5e9', text: '#2e7d32', border: '#4caf50' },
    failed: { bg: '#ffebee', text: '#c62828', border: '#f44336' },
    pending: { bg: '#fff3e0', text: '#e65100', border: '#ff9800' }
  };
  const color = colors[status] || colors.passed;
  return `<span style="display: inline-block; padding: 4px 12px; background-color: ${color.bg}; color: ${color.text}; border: 1px solid ${color.border}; border-radius: 12px; font-size: 0.75em; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">${getStatusLabel(status)}</span>`;
}

function generateReportHTML(reportData) {
  const { summary, testResults, coverage } = reportData;
  const statusColor = summary.numFailedTests > 0 ? '#d32f2f' : '#2e7d32';
  const statusText = summary.numFailedTests > 0 ? 'FAILED' : 'PASSED';
  const statusBg = summary.numFailedTests > 0 ? '#ffebee' : '#e8f5e9';

  let html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          line-height: 1.6;
          color: #212121;
          background-color: #f5f5f5;
          padding: 20px;
        }
        .email-container {
          max-width: 800px;
          margin: 0 auto;
          background-color: #ffffff;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 32px 40px;
          text-align: center;
        }
        .header h1 {
          font-size: 24px;
          font-weight: 600;
          margin-bottom: 8px;
          color: white;
        }
        .header .status-badge {
          display: inline-block;
          padding: 6px 16px;
          background-color: ${statusBg};
          color: ${statusColor};
          border-radius: 20px;
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-top: 8px;
        }
        .content {
          padding: 40px;
        }
        .section {
          margin-bottom: 32px;
        }
        .section-title {
          font-size: 18px;
          font-weight: 600;
          color: #212121;
          margin-bottom: 20px;
          padding-bottom: 12px;
          border-bottom: 2px solid #e0e0e0;
        }
        .summary-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          margin-top: 20px;
        }
        .summary-card {
          background-color: #fafafa;
          border: 1px solid #e0e0e0;
          border-radius: 6px;
          padding: 20px;
          text-align: center;
        }
        .summary-card-label {
          font-size: 12px;
          color: #757575;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 8px;
          font-weight: 600;
        }
        .summary-card-value {
          font-size: 32px;
          font-weight: 700;
          color: #212121;
        }
        .summary-card-value.passed { color: #2e7d32; }
        .summary-card-value.failed { color: #d32f2f; }
        .summary-card-value.pending { color: #ed6c02; }
        .info-row {
          display: flex;
          justify-content: space-between;
          padding: 12px 0;
          border-bottom: 1px solid #f0f0f0;
        }
        .info-row:last-child {
          border-bottom: none;
        }
        .info-label {
          color: #757575;
          font-size: 14px;
        }
        .info-value {
          color: #212121;
          font-size: 14px;
          font-weight: 500;
        }
        .coverage-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          margin-top: 20px;
        }
        .coverage-card {
          background-color: #f5f5f5;
          border: 1px solid #e0e0e0;
          border-radius: 6px;
          padding: 20px;
          text-align: center;
        }
        .coverage-label {
          font-size: 12px;
          color: #757575;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 12px;
          font-weight: 600;
        }
        .coverage-percentage {
          font-size: 36px;
          font-weight: 700;
          color: #1976d2;
          margin-bottom: 4px;
        }
        .coverage-detail {
          font-size: 11px;
          color: #9e9e9e;
        }
        .file-list {
          background-color: #fafafa;
          border: 1px solid #e0e0e0;
          border-radius: 6px;
          padding: 20px;
          margin-top: 20px;
        }
        .file-list-item {
          padding: 12px 0;
          border-bottom: 1px solid #e0e0e0;
          font-family: 'Monaco', 'Courier New', monospace;
          font-size: 13px;
        }
        .file-list-item:last-child {
          border-bottom: none;
        }
        .file-list-item .file-path {
          color: #212121;
          margin-bottom: 4px;
        }
        .file-list-item .file-stats {
          color: #757575;
          font-size: 12px;
        }
        .test-file-card {
          border: 1px solid #e0e0e0;
          border-radius: 6px;
          margin-bottom: 24px;
          overflow: hidden;
        }
        .test-file-header {
          background-color: #fafafa;
          padding: 16px 20px;
          border-bottom: 1px solid #e0e0e0;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .test-file-name {
          font-size: 16px;
          font-weight: 600;
          color: #212121;
          font-family: 'Monaco', 'Courier New', monospace;
        }
        .test-file-path {
          font-size: 12px;
          color: #757575;
          margin-top: 4px;
        }
        .test-file-stats {
          text-align: right;
        }
        .test-file-stats-value {
          font-size: 20px;
          font-weight: 700;
          color: #212121;
        }
        .test-file-stats-label {
          font-size: 11px;
          color: #757575;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-top: 4px;
        }
        .test-case-list {
          padding: 0;
        }
        .test-case-item {
          padding: 14px 20px;
          border-bottom: 1px solid #f0f0f0;
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .test-case-item:last-child {
          border-bottom: none;
        }
        .test-case-item.passed {
          background-color: #f1f8f4;
        }
        .test-case-item.failed {
          background-color: #fff5f5;
        }
        .test-case-item.pending {
          background-color: #fffbf0;
        }
        .test-case-number {
          font-size: 12px;
          font-weight: 600;
          color: #9e9e9e;
          min-width: 24px;
        }
        .test-case-title {
          flex: 1;
          font-size: 14px;
          color: #212121;
          font-weight: 500;
        }
        .test-case-duration {
          font-size: 12px;
          color: #9e9e9e;
          font-family: 'Monaco', 'Courier New', monospace;
        }
        .failure-message {
          margin-top: 12px;
          padding: 12px;
          background-color: #ffffff;
          border-left: 3px solid #d32f2f;
          border-radius: 4px;
          font-family: 'Monaco', 'Courier New', monospace;
          font-size: 12px;
          color: #c62828;
          white-space: pre-wrap;
          line-height: 1.5;
        }
        .footer {
          background-color: #fafafa;
          padding: 24px 40px;
          text-align: center;
          border-top: 1px solid #e0e0e0;
          color: #757575;
          font-size: 12px;
        }
        @media (max-width: 600px) {
          .summary-grid, .coverage-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .content {
            padding: 24px;
          }
        }
      </style>
    </head>
    <body>
      <div class="email-container">
        <div class="header">
          <h1>Test Report</h1>
          <div class="status-badge">${statusText}</div>
        </div>
        
        <div class="content">
          <div class="section">
            <h2 class="section-title">Summary</h2>
            <div class="summary-grid">
              <div class="summary-card">
                <div class="summary-card-label">Total Tests</div>
                <div class="summary-card-value">${summary.numTotalTests}</div>
              </div>
              <div class="summary-card">
                <div class="summary-card-label">Passed</div>
                <div class="summary-card-value passed">${summary.numPassedTests}</div>
              </div>
              <div class="summary-card">
                <div class="summary-card-label">Failed</div>
                <div class="summary-card-value failed">${summary.numFailedTests}</div>
              </div>
            </div>
            <div class="info-row">
              <span class="info-label">Pending Tests</span>
              <span class="info-value">${summary.numPendingTests}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Duration</span>
              <span class="info-value">${summary.duration}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Execution Date</span>
              <span class="info-value">${new Date(summary.startTime).toLocaleString('es-ES')}</span>
            </div>
          </div>
  `;

  if (coverage) {
    html += `
          <div class="section">
            <h2 class="section-title">Code Coverage</h2>
            <div class="coverage-grid">
              <div class="coverage-card">
                <div class="coverage-label">Lines</div>
                <div class="coverage-percentage">${coverage.lines.percentage}%</div>
                <div class="coverage-detail">${coverage.lines.covered} / ${coverage.lines.total}</div>
              </div>
              <div class="coverage-card">
                <div class="coverage-label">Statements</div>
                <div class="coverage-percentage">${coverage.statements.percentage}%</div>
                <div class="coverage-detail">${coverage.statements.covered} / ${coverage.statements.total}</div>
              </div>
              <div class="coverage-card">
                <div class="coverage-label">Functions</div>
                <div class="coverage-percentage">${coverage.functions.percentage}%</div>
                <div class="coverage-detail">${coverage.functions.covered} / ${coverage.functions.total}</div>
              </div>
              <div class="coverage-card">
                <div class="coverage-label">Branches</div>
                <div class="coverage-percentage">${coverage.branches.percentage}%</div>
                <div class="coverage-detail">${coverage.branches.covered} / ${coverage.branches.total}</div>
              </div>
            </div>
          </div>
    `;
  }

  html += `
          <div class="section">
            <h2 class="section-title">Test Files (${testResults.length})</h2>
            <div class="file-list">
  `;
  
  testResults.forEach((testFile) => {
    const filePath = testFile.testFilePath.replace(process.cwd(), '').replace(/^\//, '');
    const status = testFile.numFailingTests > 0 ? 'failed' : testFile.numPendingTests > 0 ? 'pending' : 'passed';
    html += `
              <div class="file-list-item">
                <div class="file-path">${filePath}</div>
                <div class="file-stats">${getStatusBadge(status)} | Passed: ${testFile.numPassingTests} | Failed: ${testFile.numFailingTests} | Pending: ${testFile.numPendingTests} | Cases: ${testFile.testResults.length}</div>
              </div>
    `;
  });
  
  html += `
            </div>
          </div>

          <div class="section">
            <h2 class="section-title">Detailed Results</h2>
  `;

  testResults.forEach((testFile) => {
    const fileName = testFile.testFilePath.split('/').pop();
    const filePath = testFile.testFilePath.replace(process.cwd(), '').replace(/^\//, '');
    const fileDir = filePath.substring(0, filePath.lastIndexOf('/')) || 'root';
    
    html += `
            <div class="test-file-card">
              <div class="test-file-header">
                <div>
                  <div class="test-file-name">${fileName}</div>
                  <div class="test-file-path">${fileDir}</div>
                </div>
                <div class="test-file-stats">
                  <div class="test-file-stats-value">${testFile.numPassingTests} / ${testFile.numFailingTests} / ${testFile.numPendingTests}</div>
                  <div class="test-file-stats-label">Passed / Failed / Pending</div>
                </div>
              </div>
              <div class="test-case-list">
    `;

    testFile.testResults.forEach((testCase, index) => {
      html += `
                <div class="test-case-item ${testCase.status}">
                  <span class="test-case-number">${index + 1}</span>
                  <span class="test-case-title">${testCase.title}</span>
                  ${testCase.duration ? `<span class="test-case-duration">${testCase.duration}ms</span>` : ''}
                </div>
      `;

      if (testCase.failureMessages && testCase.failureMessages.length > 0) {
        html += `
                <div class="failure-message">${testCase.failureMessages.join('\n\n')}</div>
        `;
      }
    });

    html += `
              </div>
            </div>
    `;
  });

  html += `
          </div>
        </div>
        
        <div class="footer">
          <p>Automated test report generated by Jest</p>
          <p>Lebane Admin Panel - Testing System</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return html;
}

function generateReportText(reportData) {
  const { summary, testResults, coverage } = reportData;
  let text = `
================================================================================
  TEST REPORT - ${summary.numFailedTests > 0 ? 'FAILED' : 'PASSED'}
================================================================================

SUMMARY:
  Total Tests: ${summary.numTotalTests}
  Passed: ${summary.numPassedTests}
  Failed: ${summary.numFailedTests}
  Pending: ${summary.numPendingTests}
  Duration: ${summary.duration}
  Date: ${new Date(summary.startTime).toLocaleString('es-ES')}
`;

  if (coverage) {
    text += `
CODE COVERAGE:
  Lines: ${coverage.lines.percentage}% (${coverage.lines.covered}/${coverage.lines.total})
  Statements: ${coverage.statements.percentage}% (${coverage.statements.covered}/${coverage.statements.total})
  Functions: ${coverage.functions.percentage}% (${coverage.functions.covered}/${coverage.functions.total})
  Branches: ${coverage.branches.percentage}% (${coverage.branches.covered}/${coverage.branches.total})
`;
  }

  text += `
================================================================================
TEST FILES (${testResults.length} files):
================================================================================
`;

  testResults.forEach((testFile, idx) => {
    const filePath = testFile.testFilePath.replace(process.cwd(), '').replace(/^\//, '');
    const status = testFile.numFailingTests > 0 ? 'FAILED' : testFile.numPendingTests > 0 ? 'PENDING' : 'PASSED';
    text += `  ${idx + 1}. [${status}] ${filePath}\n`;
    text += `     Passed: ${testFile.numPassingTests} | Failed: ${testFile.numFailingTests} | Pending: ${testFile.numPendingTests} | Cases: ${testFile.testResults.length}\n`;
  });

  text += `
================================================================================
DETAILED RESULTS:
================================================================================
`;

  testResults.forEach((testFile) => {
    const fileName = testFile.testFilePath.split('/').pop();
    const filePath = testFile.testFilePath.replace(process.cwd(), '').replace(/^\//, '');
    text += `\nFile: ${filePath}\n`;
    text += `  Name: ${fileName}\n`;
    text += `  Summary: Passed: ${testFile.numPassingTests} | Failed: ${testFile.numFailingTests} | Pending: ${testFile.numPendingTests}\n`;
    text += `  Total Cases: ${testFile.testResults.length}\n\n`;

    testFile.testResults.forEach((testCase, index) => {
      const status = testCase.status === 'passed' ? 'PASSED' : testCase.status === 'failed' ? 'FAILED' : 'PENDING';
      text += `  ${index + 1}. [${status}] ${testCase.title}`;
      if (testCase.duration) {
        text += ` (${testCase.duration}ms)`;
      }
      text += '\n';

      if (testCase.failureMessages && testCase.failureMessages.length > 0) {
        text += `     Error: ${testCase.failureMessages.join('\n     ')}\n`;
      }
    });
  });

  text += `
================================================================================
Automated test report generated by Jest
Lebane Admin Panel - Testing System
================================================================================
`;

  return text;
}

export async function sendTestReport(reportData) {
  if (!SENDGRID_API_KEY) {
    console.warn(
      'SENDGRID_API_KEY no está configurada. El reporte no se enviará por correo.'
    );
    return;
  }

  if (!TO_EMAIL) {
    console.warn(
      'SENDGRID_TO_EMAIL no está configurada. El reporte no se enviará por correo.'
    );
    return;
  }

  const { summary } = reportData;
  const subject = `Test Report - ${summary.numFailedTests > 0 ? 'FAILED' : 'PASSED'} - ${new Date().toLocaleDateString('es-ES')}`;

  const htmlContent = generateReportHTML(reportData);
  const textContent = generateReportText(reportData);

  const toEmails = TO_EMAIL.split(',').map(email => email.trim()).filter(email => email);

  const msg = {
    to: toEmails,
    from: FROM_EMAIL,
    subject: subject,
    text: textContent,
    html: htmlContent,
  };

  try {
    await sgMail.send(msg);
    console.log(`Reporte de tests enviado exitosamente a: ${toEmails.join(', ')}`);
  } catch (error) {
    console.error('Error al enviar el reporte por correo:', error);
    if (error.response) {
      console.error('Detalles del error:', error.response.body);
    }
    throw error;
  }
}
