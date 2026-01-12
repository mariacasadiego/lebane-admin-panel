class SendGridReporter {
  constructor(globalConfig, options) {
    this._globalConfig = globalConfig;
    this._options = options;
    this._testResults = [];
    this._testSuites = [];
  }

  onRunStart(_results, _options) {
    this._startTime = Date.now();
    this._testResults = [];
    this._testSuites = [];
  }

  onTestResult(_test, testResult, _aggregatedResult) {
    this._testResults.push({
      testFilePath: testResult.testFilePath,
      numPassingTests: testResult.numPassingTests,
      numFailingTests: testResult.numFailingTests,
      numPendingTests: testResult.numPendingTests,
      numTodoTests: testResult.numTodoTests,
      testResults: testResult.testResults.map((result) => ({
        title: result.title,
        status: result.status,
        failureMessages: result.failureMessages,
        duration: result.duration,
      })),
    });
  }

  onRunComplete(contexts, results) {
    const duration = Date.now() - this._startTime;
    const {
      numPassedTests,
      numFailedTests,
      numPendingTests,
      numTodoTests,
      numTotalTests,
      startTime,
    } = results;

    const coverage = results.coverageMap
      ? this._formatCoverage(results.coverageMap)
      : null;

    const reportData = {
      summary: {
        numPassedTests,
        numFailedTests,
        numPendingTests,
        numTodoTests,
        numTotalTests,
        startTime: new Date(startTime).toISOString(),
        duration: `${(duration / 1000).toFixed(2)}s`,
      },
      testResults: this._testResults,
      coverage,
    };

    this._sendEmailReport(reportData);
  }

  _formatCoverage(coverageMap) {
    const coverageSummary = {
      lines: { total: 0, covered: 0, percentage: 0 },
      statements: { total: 0, covered: 0, percentage: 0 },
      functions: { total: 0, covered: 0, percentage: 0 },
      branches: { total: 0, covered: 0, percentage: 0 },
    };

    coverageMap.files().forEach((file) => {
      const fileCoverage = coverageMap.fileCoverageFor(file);
      const summary = fileCoverage.toSummary();

      coverageSummary.lines.total += summary.lines.total;
      coverageSummary.lines.covered += summary.lines.covered;
      coverageSummary.statements.total += summary.statements.total;
      coverageSummary.statements.covered += summary.statements.covered;
      coverageSummary.functions.total += summary.functions.total;
      coverageSummary.functions.covered += summary.functions.covered;
      coverageSummary.branches.total += summary.branches.total;
      coverageSummary.branches.covered += summary.branches.covered;
    });

    coverageSummary.lines.percentage =
      coverageSummary.lines.total > 0
        ? ((coverageSummary.lines.covered / coverageSummary.lines.total) * 100).toFixed(2)
        : 0;
    coverageSummary.statements.percentage =
      coverageSummary.statements.total > 0
        ? ((coverageSummary.statements.covered / coverageSummary.statements.total) * 100).toFixed(2)
        : 0;
    coverageSummary.functions.percentage =
      coverageSummary.functions.total > 0
        ? ((coverageSummary.functions.covered / coverageSummary.functions.total) * 100).toFixed(2)
        : 0;
    coverageSummary.branches.percentage =
      coverageSummary.branches.total > 0
        ? ((coverageSummary.branches.covered / coverageSummary.branches.total) * 100).toFixed(2)
        : 0;

    return coverageSummary;
  }

  async _sendEmailReport(reportData) {
    setImmediate(async () => {
      try {
        if (!process.env.SENDGRID_API_KEY) {
          try {
            const dotenv = await import('dotenv');
            if (dotenv && dotenv.config) {
              dotenv.config();
            }
          } catch (_dotenvError) {
            // No se pudo cargar dotenv, usando variables de entorno del sistema
          }
        }

        if (!process.env.SENDGRID_API_KEY || !process.env.SENDGRID_TO_EMAIL) {
          return;
        }

        const sendEmailService = await import('./src/services/sendEmailService.js');
        await sendEmailService.sendTestReport(reportData);
      } catch (error) {
        if (error.message && !error.message.includes('SENDGRID')) {
          console.error('Error al enviar el reporte por correo:', error.message);
        }
      }
    });
  }
}

export default SendGridReporter;
