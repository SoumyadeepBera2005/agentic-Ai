const BaseIntegration = require('./baseIntegration');

class GoogleSheetsIntegration extends BaseIntegration {
  constructor() {
    super('google-sheets');
  }

  async execute(action, params, credentials) {
    if (!credentials || !credentials.tokens) {
      const err = new Error('Google Sheets integration is not connected');
      err.code = 'INTEGRATION_NOT_CONNECTED';
      throw err;
    }

    if (action === 'append_row') {
      const { spreadsheetId, range, values } = params;
      return {
        spreadsheetId: spreadsheetId || 'default_sheet_id',
        updatedRange: range || 'Sheet1!A1:D1',
        updatedRows: 1,
        valuesAppended: values || [],
        timestamp: new Date().toISOString()
      };
    } else if (action === 'read_range') {
      return {
        values: [
          ['Header 1', 'Header 2', 'Status'],
          ['Item A', '100', 'Approved']
        ]
      };
    }

    throw new Error(`Unsupported Google Sheets action: ${action}`);
  }
}

module.exports = new GoogleSheetsIntegration();
