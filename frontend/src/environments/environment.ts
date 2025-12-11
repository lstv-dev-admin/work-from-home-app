// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.
const ip = '127.0.0.1';
const port = '5871';
const protocol = 'http';
export const environment = {
  production: false,
  CryptoKey: 'lstventures',
  path: `${protocol}://${ip}/lstv/`,
  API_OPTIONS: {
    // base: `${protocol}://${ip}:5000/api/`,
    baseprint: `${protocol}://${ip}/POS/reports/`,
    base: 'api/',
    upload: 'lstv/api/uploads',
    validateuser: 'lstv/api/validateuser',
    socket: `${protocol}://${ip}:${port}`,
    ENDPOINT: {

    }
  }
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.
