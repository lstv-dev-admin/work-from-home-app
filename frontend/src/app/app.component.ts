import { Component, OnInit, AfterViewInit, isDevMode, OnDestroy } from '@angular/core';
import Instacam from 'instacam';
import { Observable, Subject, Subscription } from 'rxjs';
import { environment } from 'src/environments/environment';
import { HttpClient, HttpResponse, HttpHeaders, HttpParams, HttpEvent, HttpRequest } from '@angular/common/http';
import { tap, map, catchError } from 'rxjs/operators';
import io from 'socket.io-client';
import * as moment from 'moment';
import { MatDialogConfig, MatDialog } from '@angular/material';
import {PgTermsandconditionComponent} from './pages/pg-termsandcondition/pg-termsandcondition.component';
import {SocketService} from './services/socket.service';

declare function startTimer(): any;
declare function startWebCamTimer(camera): any;
declare function stopTimer(): any;
declare function stopWebCamTimer(): any;
declare function exitProgram(): any;
declare function fill_canvas(img): any;
declare function captureWebCam(): any;
declare function onLoad(): any;

// declare function startIdleTimer(): any;
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
 
  constructor(
    private socket: SocketService
  ) {
    
   }

  ngOnInit() {
    
  }

}
