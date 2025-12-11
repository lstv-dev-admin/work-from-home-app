import { Time } from '@angular/common';

export interface Screenshot {
    id: number;
    empcde: string;
    imagename: string;
    date: Date;
    time: Time;
}