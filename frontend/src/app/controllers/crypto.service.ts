import { Injectable } from '@angular/core';
import CryptoJS from 'crypto-js';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CryptoService {
  password = environment.CryptoKey;
  constructor() { }

  IsJSON(value: string) {
    try {
      const json = JSON.parse(value);
      return (typeof json === 'object');
    } catch (e) {
      return false;
    }
  }
  encryptor(data: string | object) {
    if (typeof data === 'object') {
      data = JSON.stringify(data);
    }
    return CryptoJS.AES.encrypt(data, this.password.trim()).toString();
  }
  decryptor(data: string | object) {
    let decrypted = CryptoJS.AES.decrypt(data, this.password.trim()).toString(CryptoJS.enc.Utf8);
    if (this.IsJSON(decrypted)) {
      decrypted = JSON.parse(decrypted);
    }
    return decrypted;
  }
}
