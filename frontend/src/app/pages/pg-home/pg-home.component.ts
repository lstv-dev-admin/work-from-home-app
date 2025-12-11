import { Component, OnInit, AfterViewInit, isDevMode, OnDestroy } from '@angular/core';
import Instacam from 'instacam';
import { Observable, Subject, Subscription } from 'rxjs';
import { environment } from 'src/environments/environment';
import { HttpClient, HttpResponse, HttpHeaders, HttpParams, HttpEvent, HttpRequest } from '@angular/common/http';
import { tap, map, catchError } from 'rxjs/operators';
import io from 'socket.io-client';
import * as moment from 'moment';
import { MatDialogConfig, MatDialog } from '@angular/material';
import {PgTermsandconditionComponent} from '../../pages/pg-termsandcondition/pg-termsandcondition.component'


declare function startTimer(camera): any;
declare function startWebCamTimer(camera): any;
declare function stopTimer(): any;
declare function stopWebCamTimer(): any;
declare function exitProgram(): any;
declare function fill_canvas(img): any;
declare function captureWebCam(): any;
declare function onLoad(): any;
declare function resumeCamera(): any;
declare function startPeriod(): any;
declare function stopPeriod(): any;
declare function stopscreenshot(): any;
declare function resumeScreenshot(): any;
declare function clickMain(img): any;
declare function openTab(evt, tabname): any;
import {SocketService} from '../../services/socket.service';


@Component({
  selector: 'app-pg-home',
  templateUrl: './pg-home.component.html',
  styleUrls: ['./pg-home.component.scss']
})
export class PgHomeComponent implements OnDestroy,OnInit {

  socket1 = io('http://78.128.81.224:5873'); //SERVER 31.220.52.132 (h24) ; LW : 209.59.176.147 ; SMVPS : 78.128.81.224
  actionUrl = 'http://78.128.81.224:5873';
  //socket1 = io('http://127.0.0.1:5871'); //SERVER 31.220.52.132 (h24) ; LW : 209.59.176.147 ; SMVPS : 78.128.81.224
  //actionUrl = 'http://127.0.0.1:5871';
  title = 'screenshot-app';
  username;
  xinterval =  0;
  txt_reason = "";
  btn_stopcam;
  btn_stopscreen;
  chkstopscreen = false;
  visible = false;
  chkstopcam = false;
  disableStop = true;
  disableStopScreen = true;
  disableTimeIn = false;
  disableTimeOutLunch = true;
  disableTimeInLunch = true;
  disableTimeOut = true;
  visibleValidate = false;
  xisout = false;
  snapShotTimer: any;
  empConfig: any;
  triggerEvent = new Subject<boolean>();
  triggerEvent2 = new Subject<boolean>();
  // triggerWebcam = new Subject<any>();
  eventSubscription: Subscription;
  eventSubscription2: Subscription;
  camera;

  empperiod = [];
  // cameraSubscription: Subscription;

  lastlog: any;

  xsyspar: any[];

  constructor(
    public http: HttpClient,
    public dialog: MatDialog,
    private socket: SocketService
  ) {
      onLoad();
      
      
   }

  ngOnInit() {
    this.LoadSyspar();
    this.btn_stopcam = "Stop";
    this.btn_stopscreen = "Stop";
    const camera = new Instacam(
      document.querySelector('#canvas1'),
      {
        autostart: false
      }
    );
    
    this.eventSubscription = this.triggerEvent.subscribe(res => {
      if (res) {
        // if (moment().format('HH:mm:ss') >= '08:30:00' && moment().format('HH:mm:ss') <= '17:30:00') {
          startTimer(camera);
        // }
      } else {
        //stopPeriod();
        stopTimer();
        //stopWebCamTimer();
      }
    });

    var img = new Image();
    img.src = '../assets/img/screenshotoff.jpg';

    clickMain(img);

    // this.eventSubscription2 = this.triggerEvent2.subscribe(res => {
    //   if (res) {
    //     startWebCamTimer(camera);
    //   } else {
    //     console.log('2');
    //     stopWebCamTimer();
    //     captureWebCam();
    //   }
    // });
  }

  ngOnDestroy() {
    this.eventSubscription.unsubscribe();
    // this.eventSubscription2.unsubscribe();
    // this.cameraSubscription.unsubscribe();
  }

  async LoadSyspar(){
    const res = (await this.getSyspar()) as  [];
    if (res.length > 0)
    {
      this.xsyspar = res;
      this.xinterval = this.xsyspar[0].interval;
    }
    else{
      this.xinterval = 15;
    }

  }

  async closeProgram() {
    // if (this.xisout == false){
    //   await this.logtime('OUT');
    // }
    exitProgram();
  }

  tabEvent(event, tabname){
    openTab(event,tabname);
  }

  async stop(){
    let xhasreason = false;
    if (this.chkstopcam || this.chkstopscreen){
      if (this.btn_stopcam === "Stop"){
        if (this.txt_reason.trim()){
          xhasreason = true;
        }else{
            this.visible = true;
        }
      }
    }

    if (!this.chkstopcam && !this.chkstopscreen){
        xhasreason = true;
    }
    if (xhasreason){
      this.visible = false;
      if (this.chkstopcam && !this.chkstopscreen){
        if (this.btn_stopcam === "Stop"){
          await this.loadCanvas();
        }
        else{
          this.btn_stopcam = "Stop";
          resumeCamera();
        }
      }
      else if (!this.chkstopcam && this.chkstopscreen){
        if (this.btn_stopcam === "Stop"){
          this.btn_stopcam = "Resume";
          stopscreenshot();
        }
        else{
          resumeScreenshot();
          this.btn_stopscreen = "Stop";
        }
      }
      else if (!this.chkstopcam && !this.chkstopscreen){
        this.btn_stopcam = "Stop";
        resumeCamera();
        resumeScreenshot();
      }
    }

    // if (!this.chkstopcam && this.chkstopscreen){
    //   stopscreenshot();
    // }
    // else{
    //   resumeScreenshot();
    // }

    // if (this.btn_stopcam === "Stop")
    // {
    //   if (this.btn_stopscreen == "Resume"){
    //     this.stopscreen();
    //   }
    //   await this.loadCanvas();
    //   // this.stopscreen();
    //   // this.triggerEvent2.next(false);

    // }
    // else
    // {
    //   this.btn_stopcam = "Stop";
    //   resumeCamera();
    //   // this.triggerEvent2.next(true);
    // }

  }

  async stopscreen(){
    if (this.btn_stopscreen === "Stop")
    {
      
      if (this.btn_stopcam == "Resume"){
        this.stop();
      }
      stopscreenshot();
      this.btn_stopscreen = "Resume";
    }
    else
    {
      resumeScreenshot();
      this.btn_stopscreen = "Stop";
    }
  }

  async loadCanvas(){
    this.btn_stopcam = "Resume";
    var img = new Image();
    img.src = '../assets/img/cameraoff.jpg';

    img.onload = function () {
      fill_canvas(img);
    }
    return;
  }
  
  validateUser(options?: any): Observable<HttpResponse<any>> {
    let dataparams = new HttpParams();
    if (options) {
      Object.keys(options).forEach(key => {
        dataparams = dataparams.append(key, options[key].toString());
      });
    }
    let xheaders = new HttpHeaders();
    xheaders = xheaders.append('Content-Type', 'application/json; charset=utf-8');
    xheaders = xheaders.append('Access-Control-Allow-Origin', '*');
    xheaders = xheaders.append('Access-Control-Allow-Methods', '*');
    xheaders = xheaders.append('Access-Control-Allow-Headers', 'X-Total-Count');
    return this.http.get(`${this.actionUrl}/lstv/api/validateuser`, {
      params: dataparams,
      headers: xheaders,
      observe: 'response',
      responseType: 'json'
    })
      .pipe(
        map((response: HttpResponse<any>) => {
          return response.body;
        })
      );
  }

  checkemplog(options?: any): Observable<HttpResponse<any>> {
    let dataparams = new HttpParams();
    if (options) {
      Object.keys(options).forEach(key => {
        dataparams = dataparams.append(key, options[key].toString());
      });
    }
    let xheaders = new HttpHeaders();
    xheaders = xheaders.append('Content-Type', 'application/json; charset=utf-8');
    xheaders = xheaders.append('Access-Control-Allow-Origin', '*');
    xheaders = xheaders.append('Access-Control-Allow-Methods', '*');
    xheaders = xheaders.append('Access-Control-Allow-Headers', 'X-Total-Count');
    return this.http.get(`${this.actionUrl}/lstv/api/checkemplog`, {
      params: dataparams,
      headers: xheaders,
      observe: 'response',
      responseType: 'json'
    })
      .pipe(
        map((response: HttpResponse<any>) => {
          response.body.map(xres => {
            switch (xres['type']) {
              case 'IN':
                this.disableTimeIn = true;
                this.disableTimeOutLunch = false;
                this.disableTimeInLunch = false;
                this.disableTimeOut = false;
                this.disableStop = false;
                this.disableStopScreen = false;
                break;
              case 'LOUT':
                this.disableTimeOutLunch = true;
                this.disableTimeInLunch = false;
                this.disableStop = true;
                this.disableStopScreen = true;
                break;
              case 'LIN':
                this.disableTimeInLunch = true;
                this.disableTimeOutLunch = false;
                this.disableStop = false;
                this.disableStopScreen = false;
                this.btn_stopcam = "Stop";
                this.btn_stopscreen = "Stop";
                break;
              case 'OUT':
                this.disableTimeOutLunch = true;
                this.disableTimeInLunch = true;
                this.disableTimeOut = true;
                this.disableStop = true;
                this.disableStopScreen = true;
                break;
              default: break;
            }
          })
          return response.body;
        })
      );
  }

  async getSyspar(): Promise<object | void> {
    const header = new HttpHeaders();
    header.append('Access-Control-Allow-Origin', '*');
    header.append('Access-Control-Allow-Methods', '*');

    return await this.http
      .get(`${this.actionUrl}` + `/lstv/api/getsyspar`, {headers : header})
      .toPromise();
  }

  async logtime(xtype, options?: any) {
    if (this.username) {

      const userdata = await this.validateUser({ empcde: this.username }).toPromise();

      if (userdata) {
        const body = {
          empcde: this.username,
          type: xtype
        }
        const headers = new Headers();
        headers.set('Content-Type', 'application/json');
        const newOptions = {
          ...options,
          headers
        };

        switch (xtype) {
          case 'IN':
            this.triggerEvent.next(true);
            break;
          case 'LOUT':
            this.triggerEvent.next(false);
            // this.triggerWebcam.next(null);
            var img = new Image();
            img.src = '../assets/img/onbreak.jpg';
        
            img.onload = function () {
              fill_canvas(img);       // FILL THE CANVAS WITH THE IMAGE.
            }
            break;
          case 'LIN':
            this.triggerEvent.next(true);
            // this.triggerWebcam.next(new Instacam(
            //   document.getElementById('canvas1')
            // ));
            break;
          case 'OUT':
            this.xisout = true;
            this.triggerEvent.next(false);
            // this.triggerWebcam.next(null);
            break;
        }
        
        return this.http.post(`${this.actionUrl}/lstv/api/logtime`, body, newOptions).toPromise()
          .then(async () => await this.checkemplog({
            empcde: this.username, date: moment().format('YYYY-MM-DD')
          }).toPromise());
      }
      else{
        this.visibleValidate = true;
      }

    }
  }
}
