const mockSgMail = {
  setApiKey: jest.fn(),
  send: jest.fn(),
};

jest.mock('@sendgrid/mail', () => ({
  __esModule: true,
  default: mockSgMail,
}));

describe('sendEmailService', () => {
  let sendTestReport;
  let sgMail;
  const originalEnv = process.env;
  const mockConsoleWarn = jest.spyOn(console, 'warn').mockImplementation();
  const mockConsoleLog = jest.spyOn(console, 'log').mockImplementation();
  const mockConsoleError = jest.spyOn(console, 'error').mockImplementation();

  const reimportModule = () => {
    jest.resetModules();
    const sgMailModule = require('@sendgrid/mail');
    sgMail = sgMailModule.default;
    const module = require('./sendEmailService');
    sendTestReport = module.sendTestReport;
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockSgMail.setApiKey.mockClear();
    mockSgMail.send.mockClear();
    process.env = { ...originalEnv };
    reimportModule();
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  afterAll(() => {
    mockConsoleWarn.mockRestore();
    mockConsoleLog.mockRestore();
    mockConsoleError.mockRestore();
  });

  describe('sendTestReport', () => {
    const mockReportData = {
      summary: {
        numTotalTests: 10,
        numPassedTests: 8,
        numFailedTests: 2,
        numPendingTests: 0,
        duration: 5000,
        startTime: Date.now(),
      },
      testResults: [
        {
          testFilePath: '/path/to/test1.test.jsx',
          numPassingTests: 5,
          numFailingTests: 1,
          numPendingTests: 0,
          testResults: [
            {
              title: 'Test 1',
              status: 'passed',
              duration: 100,
            },
            {
              title: 'Test 2',
              status: 'failed',
              duration: 200,
              failureMessages: ['Error message'],
            },
          ],
        },
        {
          testFilePath: '/path/to/test2.test.jsx',
          numPassingTests: 3,
          numFailingTests: 1,
          numPendingTests: 0,
          testResults: [
            {
              title: 'Test 3',
              status: 'passed',
              duration: 150,
            },
          ],
        },
      ],
      coverage: {
        lines: { percentage: 80, covered: 80, total: 100 },
        statements: { percentage: 75, covered: 75, total: 100 },
        functions: { percentage: 90, covered: 90, total: 100 },
        branches: { percentage: 70, covered: 70, total: 100 },
      },
    };

    test('should send email when SENDGRID_API_KEY and TO_EMAIL are configured', async () => {
      process.env.SENDGRID_API_KEY = 'test-api-key';
      process.env.SENDGRID_TO_EMAIL = 'test@example.com';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';
      reimportModule();

      mockSgMail.send.mockResolvedValue([{ statusCode: 202 }, {}]);

      await sendTestReport(mockReportData);

      expect(sgMail.send).toHaveBeenCalledTimes(1);
      const sentMessage = mockSgMail.send.mock.calls[0][0];
      expect(sentMessage.to).toEqual(['test@example.com']);
      expect(sentMessage.from).toBe('from@example.com');
      expect(sentMessage.subject).toContain('Test Report');
      expect(sentMessage.html).toContain('Test Report');
      expect(sentMessage.text).toContain('TEST REPORT');
      expect(mockConsoleLog).toHaveBeenCalledWith(
        expect.stringContaining('Reporte de tests enviado exitosamente')
      );
    });

    test('should use default FROM_EMAIL when not configured', async () => {
      process.env.SENDGRID_API_KEY = 'test-api-key';
      process.env.SENDGRID_TO_EMAIL = 'test@example.com';
      delete process.env.SENDGRID_FROM_EMAIL;
      reimportModule();

      mockSgMail.send.mockResolvedValue([{ statusCode: 202 }, {}]);

      await sendTestReport(mockReportData);

      const sentMessage = mockSgMail.send.mock.calls[0][0];
      expect(sentMessage.from).toBe('noreply@lebane.com');
    });

    test('should handle multiple TO_EMAIL addresses', async () => {
      process.env.SENDGRID_API_KEY = 'test-api-key';
      process.env.SENDGRID_TO_EMAIL = 'test1@example.com, test2@example.com, test3@example.com';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';
      reimportModule();

      mockSgMail.send.mockResolvedValue([{ statusCode: 202 }, {}]);

      await sendTestReport(mockReportData);

      const sentMessage = mockSgMail.send.mock.calls[0][0];
      expect(sentMessage.to).toEqual([
        'test1@example.com',
        'test2@example.com',
        'test3@example.com',
      ]);
      expect(mockConsoleLog).toHaveBeenCalledWith(
        expect.stringContaining('test1@example.com, test2@example.com, test3@example.com')
      );
    });

    test('should handle empty spaces in TO_EMAIL', async () => {
      process.env.SENDGRID_API_KEY = 'test-api-key';
      process.env.SENDGRID_TO_EMAIL = 'test1@example.com, , test2@example.com';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';
      reimportModule();

      mockSgMail.send.mockResolvedValue([{ statusCode: 202 }, {}]);

      await sendTestReport(mockReportData);

      const sentMessage = mockSgMail.send.mock.calls[0][0];
      expect(sentMessage.to).toEqual(['test1@example.com', 'test2@example.com']);
    });

    test('should warn and return early when SENDGRID_API_KEY is not configured', async () => {
      delete process.env.SENDGRID_API_KEY;
      process.env.SENDGRID_TO_EMAIL = 'test@example.com';
      reimportModule();

      await sendTestReport(mockReportData);

      expect(mockSgMail.send).not.toHaveBeenCalled();
      expect(mockConsoleWarn).toHaveBeenCalledWith(
        expect.stringContaining('SENDGRID_API_KEY no está configurada')
      );
    });

    test('should warn and return early when TO_EMAIL is not configured', async () => {
      process.env.SENDGRID_API_KEY = 'test-api-key';
      delete process.env.SENDGRID_TO_EMAIL;
      reimportModule();

      await sendTestReport(mockReportData);

      expect(mockSgMail.send).not.toHaveBeenCalled();
      expect(mockConsoleWarn).toHaveBeenCalledWith(
        expect.stringContaining('SENDGRID_TO_EMAIL no está configurada')
      );
    });

    test('should handle email send errors', async () => {
      process.env.SENDGRID_API_KEY = 'test-api-key';
      process.env.SENDGRID_TO_EMAIL = 'test@example.com';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';
      reimportModule();

      const error = new Error('SendGrid error');
      error.response = {
        body: { errors: ['Invalid API key'] },
      };
      sgMail.send.mockRejectedValue(error);

      await expect(sendTestReport(mockReportData)).rejects.toThrow('SendGrid error');
      expect(mockConsoleError).toHaveBeenCalledWith(
        'Error al enviar el reporte por correo:',
        error
      );
      expect(mockConsoleError).toHaveBeenCalledWith(
        'Detalles del error:',
        { errors: ['Invalid API key'] }
      );
    });

    test('should handle email send errors without response', async () => {
      process.env.SENDGRID_API_KEY = 'test-api-key';
      process.env.SENDGRID_TO_EMAIL = 'test@example.com';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';
      reimportModule();

      const error = new Error('Network error');
      sgMail.send.mockRejectedValue(error);

      await expect(sendTestReport(mockReportData)).rejects.toThrow('Network error');
      expect(mockConsoleError).toHaveBeenCalledWith(
        'Error al enviar el reporte por correo:',
        error
      );
      expect(mockConsoleError).not.toHaveBeenCalledWith(
        'Detalles del error:',
        expect.anything()
      );
    });

    test('should generate correct subject for passed tests', async () => {
      process.env.SENDGRID_API_KEY = 'test-api-key';
      process.env.SENDGRID_TO_EMAIL = 'test@example.com';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';
      reimportModule();

      const passedReportData = {
        ...mockReportData,
        summary: {
          ...mockReportData.summary,
          numFailedTests: 0,
        },
      };

      mockSgMail.send.mockResolvedValue([{ statusCode: 202 }, {}]);

      await sendTestReport(passedReportData);

      const sentMessage = mockSgMail.send.mock.calls[0][0];
      expect(sentMessage.subject).toContain('PASSED');
    });

    test('should generate correct subject for failed tests', async () => {
      process.env.SENDGRID_API_KEY = 'test-api-key';
      process.env.SENDGRID_TO_EMAIL = 'test@example.com';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';
      reimportModule();

      mockSgMail.send.mockResolvedValue([{ statusCode: 202 }, {}]);

      await sendTestReport(mockReportData);

      const sentMessage = mockSgMail.send.mock.calls[0][0];
      expect(sentMessage.subject).toContain('FAILED');
    });

    test('should generate HTML report with coverage when provided', async () => {
      process.env.SENDGRID_API_KEY = 'test-api-key';
      process.env.SENDGRID_TO_EMAIL = 'test@example.com';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';
      reimportModule();

      mockSgMail.send.mockResolvedValue([{ statusCode: 202 }, {}]);

      await sendTestReport(mockReportData);

      const sentMessage = mockSgMail.send.mock.calls[0][0];
      expect(sentMessage.html).toContain('Code Coverage');
      expect(sentMessage.html).toContain('80%');
      expect(sentMessage.html).toContain('75%');
      expect(sentMessage.html).toContain('90%');
      expect(sentMessage.html).toContain('70%');
    });

    test('should generate HTML report without coverage when not provided', async () => {
      process.env.SENDGRID_API_KEY = 'test-api-key';
      process.env.SENDGRID_TO_EMAIL = 'test@example.com';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';
      reimportModule();

      const reportWithoutCoverage = {
        ...mockReportData,
        coverage: undefined,
      };

      mockSgMail.send.mockResolvedValue([{ statusCode: 202 }, {}]);

      await sendTestReport(reportWithoutCoverage);

      const sentMessage = mockSgMail.send.mock.calls[0][0];
      expect(sentMessage.html).not.toContain('Code Coverage');
    });

    test('should generate text report with coverage when provided', async () => {
      process.env.SENDGRID_API_KEY = 'test-api-key';
      process.env.SENDGRID_TO_EMAIL = 'test@example.com';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';
      reimportModule();

      mockSgMail.send.mockResolvedValue([{ statusCode: 202 }, {}]);

      await sendTestReport(mockReportData);

      const sentMessage = mockSgMail.send.mock.calls[0][0];
      expect(sentMessage.text).toContain('CODE COVERAGE');
      expect(sentMessage.text).toContain('80%');
      expect(sentMessage.text).toContain('75%');
      expect(sentMessage.text).toContain('90%');
      expect(sentMessage.text).toContain('70%');
    });

    test('should generate text report without coverage when not provided', async () => {
      process.env.SENDGRID_API_KEY = 'test-api-key';
      process.env.SENDGRID_TO_EMAIL = 'test@example.com';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';
      reimportModule();

      const reportWithoutCoverage = {
        ...mockReportData,
        coverage: undefined,
      };

      mockSgMail.send.mockResolvedValue([{ statusCode: 202 }, {}]);

      await sendTestReport(reportWithoutCoverage);

      const sentMessage = mockSgMail.send.mock.calls[0][0];
      expect(sentMessage.text).not.toContain('CODE COVERAGE');
    });

    test('should include test file details in HTML report', async () => {
      process.env.SENDGRID_API_KEY = 'test-api-key';
      process.env.SENDGRID_TO_EMAIL = 'test@example.com';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';
      reimportModule();

      mockSgMail.send.mockResolvedValue([{ statusCode: 202 }, {}]);

      await sendTestReport(mockReportData);

      const sentMessage = mockSgMail.send.mock.calls[0][0];
      expect(sentMessage.html).toContain('test1.test.jsx');
      expect(sentMessage.html).toContain('test2.test.jsx');
      expect(sentMessage.html).toContain('Test 1');
      expect(sentMessage.html).toContain('Test 2');
      expect(sentMessage.html).toContain('Test 3');
    });

    test('should include test file details in text report', async () => {
      process.env.SENDGRID_API_KEY = 'test-api-key';
      process.env.SENDGRID_TO_EMAIL = 'test@example.com';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';
      reimportModule();

      mockSgMail.send.mockResolvedValue([{ statusCode: 202 }, {}]);

      await sendTestReport(mockReportData);

      const sentMessage = mockSgMail.send.mock.calls[0][0];
      expect(sentMessage.text).toContain('test1.test.jsx');
      expect(sentMessage.text).toContain('test2.test.jsx');
      expect(sentMessage.text).toContain('Test 1');
      expect(sentMessage.text).toContain('Test 2');
      expect(sentMessage.text).toContain('Test 3');
    });

    test('should handle pending tests correctly', async () => {
      process.env.SENDGRID_API_KEY = 'test-api-key';
      process.env.SENDGRID_TO_EMAIL = 'test@example.com';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';
      reimportModule();

      const reportWithPending = {
        summary: {
          numTotalTests: 1,
          numPassedTests: 0,
          numFailedTests: 0,
          numPendingTests: 1,
          duration: 50,
          startTime: Date.now(),
        },
        testResults: [
          {
            testFilePath: '/path/to/pending.test.jsx',
            numPassingTests: 0,
            numFailingTests: 0,
            numPendingTests: 1,
            testResults: [
              {
                title: 'Pending Test',
                status: 'pending',
                duration: 50,
              },
            ],
          },
        ],
        coverage: undefined,
      };

      mockSgMail.send.mockResolvedValue([{ statusCode: 202 }, {}]);

      await sendTestReport(reportWithPending);

      const sentMessage = mockSgMail.send.mock.calls[0][0];
      // El HTML debe contener el badge de PENDING en el test case
      expect(sentMessage.html).toMatch(/PENDING/i);
      // El texto debe contener información sobre tests pendientes
      expect(sentMessage.text).toMatch(/Pending/i);
      expect(sentMessage.text).toContain('Pending Test');
    });

    test('should handle failure messages in HTML report', async () => {
      process.env.SENDGRID_API_KEY = 'test-api-key';
      process.env.SENDGRID_TO_EMAIL = 'test@example.com';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';
      reimportModule();

      mockSgMail.send.mockResolvedValue([{ statusCode: 202 }, {}]);

      await sendTestReport(mockReportData);

      const sentMessage = mockSgMail.send.mock.calls[0][0];
      expect(sentMessage.html).toContain('Error message');
    });

    test('should handle failure messages in text report', async () => {
      process.env.SENDGRID_API_KEY = 'test-api-key';
      process.env.SENDGRID_TO_EMAIL = 'test@example.com';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';
      reimportModule();

      mockSgMail.send.mockResolvedValue([{ statusCode: 202 }, {}]);

      await sendTestReport(mockReportData);

      const sentMessage = mockSgMail.send.mock.calls[0][0];
      expect(sentMessage.text).toContain('Error message');
    });

    test('should format dates correctly in reports', async () => {
      process.env.SENDGRID_API_KEY = 'test-api-key';
      process.env.SENDGRID_TO_EMAIL = 'test@example.com';
      process.env.SENDGRID_FROM_EMAIL = 'from@example.com';

      const fixedTime = 1609459200000; // 2021-01-01 00:00:00 UTC
      const reportWithFixedTime = {
        ...mockReportData,
        summary: {
          ...mockReportData.summary,
          startTime: fixedTime,
        },
      };

      mockSgMail.send.mockResolvedValue([{ statusCode: 202 }, {}]);

      await sendTestReport(reportWithFixedTime);

      const sentMessage = mockSgMail.send.mock.calls[0][0];
      // Verificar que la fecha se formatee correctamente (puede variar según la configuración regional)
      const date = new Date(fixedTime);
      const year = date.getFullYear().toString();
      expect(sentMessage.html).toContain(year);
      expect(sentMessage.text).toContain(year);
      // Verificar que contiene información de fecha
      expect(sentMessage.html).toMatch(/\d{1,2}\/\d{1,2}\/\d{4}/);
      expect(sentMessage.text).toMatch(/\d{1,2}\/\d{1,2}\/\d{4}/);
    });
  });
});
