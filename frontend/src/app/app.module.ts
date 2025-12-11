import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';

import { AppComponent } from './app.component';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { PgTermsandconditionComponent } from './pages/pg-termsandcondition/pg-termsandcondition.component';

import {MatDialogModule} from "@angular/material";
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AppRoutingModule } from './app-routing.module';
import { PgHomeComponent } from './pages/pg-home/pg-home.component';
import { PgContentComponent } from './pages/pg-termsandcondition/pg-content/pg-content.component';

import {SocketService} from './services/socket.service';

@NgModule({
  declarations: [
    AppComponent,
    PgTermsandconditionComponent,
    PgHomeComponent,
    PgContentComponent
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    FormsModule,
    MatDialogModule,
    BrowserAnimationsModule,
    AppRoutingModule
  ],
  providers: [SocketService],
  bootstrap: [AppComponent]
})
export class AppModule { }
