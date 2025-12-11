import { Injectable } from '@angular/core';
import io from 'socket.io-client';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable()
export class SocketService {

  socket = io(environment.API_OPTIONS.socket);
  constructor() {
    this.socket.on('connect', () => {
      console.log("Server connected");
    });

   }

   on(name: string): Observable<any> {
    return Observable.create(observer => {
      this.socket.on(name, data => {

        observer.next(data);
      });
    });
  }

  emit(name: string, value: any): void {
    this.socket.emit(name, value);
  }

  
}
