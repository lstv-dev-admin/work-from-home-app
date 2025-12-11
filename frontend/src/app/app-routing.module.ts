import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {PgTermsandconditionComponent} from './pages/pg-termsandcondition/pg-termsandcondition.component';
import {PgHomeComponent} from './pages/pg-home/pg-home.component';
import {PgContentComponent} from './pages/pg-termsandcondition/pg-content/pg-content.component'


const routes: Routes = [
  { 
    path: '',
    component: PgTermsandconditionComponent 
  },
  {
    path: 'pg-home',
    component: PgHomeComponent
  },
  {
    path: 'pg-content',
    component: PgContentComponent
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }