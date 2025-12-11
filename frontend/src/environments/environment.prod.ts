const ip = '78.128.81.224';
const port = '5873';
const protocol = 'http';
export const environment = {
  production: true,
  CryptoKey: 'lstventures',
  path: `${protocol}://${ip}/lstv/`,
  API_OPTIONS: {
    // base: `${protocol}://${ip}:5000/api/`,
    baseprint: `${protocol}://${ip}/POS/reports/`,
    base: 'api/',
    import: 'lstv/api/import',
    validateuser: 'lstv/api/validateuser',
    socket: `${protocol}://${ip}:${port}`,
    ENDPOINT: {

    }
  }
};
