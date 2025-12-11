import { Time } from '@angular/common';

export interface Daytran {
    id: number;
    empcde: string;
    time: Time;
    date: Date;
    type: string;
}