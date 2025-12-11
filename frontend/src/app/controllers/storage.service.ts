import { Injectable } from '@angular/core';
import { CryptoService } from './crypto.service';

export enum StorageType {
  LocalStorage,
  SessionStorage
}
@Injectable({
  providedIn: 'root'
})
export class StorageService {
  constructor(private cryptoService: CryptoService) { }
  GetData(key: string, storage = StorageType.SessionStorage) {
    switch (storage) {
      case StorageType.LocalStorage:
        return this.cryptoService.decryptor(localStorage.getItem(key));
        break;
      case StorageType.SessionStorage:
        // console.log(sessionStorage.getItem(key));
        return this.cryptoService.decryptor(sessionStorage.getItem(key));
        break;
    }
  }
  SaveData(key: string, data: string | object, storage = StorageType.SessionStorage): void {
    switch (storage) {
      case StorageType.LocalStorage:
        if (localStorage.getItem(key)) {
          localStorage.removeItem(key);
        }
        localStorage.setItem(key, this.cryptoService.encryptor(data));
        break;
      case StorageType.SessionStorage:
        if (sessionStorage.getItem(key)) {
          sessionStorage.removeItem(key);
        }
        sessionStorage.setItem(key, this.cryptoService.encryptor(data));
        break;
    }
  }
}
