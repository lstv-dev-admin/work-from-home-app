import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialogConfig, MatDialog } from '@angular/material';
import { PgContentComponent} from './pg-content/pg-content.component'

declare function onLoad(): any;
declare function exitProgram(): any;

@Component({
  selector: 'app-pg-termsandcondition',
  templateUrl: './pg-termsandcondition.component.html',
  styleUrls: ['./pg-termsandcondition.component.scss']
})
export class PgTermsandconditionComponent implements OnInit {

  constructor(
    public router: Router,
    public dialog: MatDialog
  ) {
   }

  ngOnInit() {
  }

  Accept(){
    this.router.navigateByUrl('pg-home');
  }

  Exit(){
    exitProgram();
  }

}
