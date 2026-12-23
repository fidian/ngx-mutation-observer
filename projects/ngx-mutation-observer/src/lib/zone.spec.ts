import 'zone.js';
import { Component, NgZone, provideZoneChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NgxMutationObserverDirective } from './ngx-mutation-observer.directive';

@Component({
    imports: [NgxMutationObserverDirective],
    template: `<div (onMutation)="handle()"></div>`,
})
class HostComponent {
    zones: boolean[] = [];

    handle() {
        this.zones.push(NgZone.isInAngularZone());
    }
}

it('emits inside the Angular zone', async () => {
    TestBed.configureTestingModule({
        providers: [provideZoneChangeDetection()],
    });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.nativeElement.querySelector('div').append('text');
    await new Promise(resolve => setTimeout(resolve, 20));

    expect(fixture.componentInstance.zones).toEqual([true]);
});
