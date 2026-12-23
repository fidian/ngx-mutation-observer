import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    signal,
    viewChild,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgxMutationObserverDirective } from './ngx-mutation-observer.directive';
import { NgxMutationObserverModule } from './ngx-mutation-observer.module';

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [NgxMutationObserverDirective],
    template: `
        @if (show()) {
            <div
                #target
                [title]="title()"
                [mutationConfig]="config()"
                (onMutation)="handle($event)"
            ></div>
        }
        <output>{{ count }}</output>
    `,
})
class HostComponent {
    config = signal<MutationObserverInit>({ attributes: true });
    count = 0; // Not a signal: only the output event marks the view dirty.
    records: MutationRecord[] = [];
    show = signal(true);
    target = viewChild<ElementRef<HTMLElement>>('target');
    title = signal('initial');

    handle(records: MutationRecord[]) {
        this.count += 1;
        this.records.push(...records);
    }
}

@Component({
    imports: [NgxMutationObserverModule],
    template: `<div (onMutation)="records.push(...$event)"></div>`,
})
class ModuleHostComponent {
    records: MutationRecord[] = [];
}

const settle = () => new Promise(resolve => setTimeout(resolve, 20));

describe('NgxMutationObserverDirective', () => {
    let fixture: ComponentFixture<HostComponent>;
    let host: HostComponent;
    let element: HTMLElement;

    beforeEach(async () => {
        fixture = TestBed.createComponent(HostComponent);
        host = fixture.componentInstance;
        await fixture.whenStable();
        element = host.target()!.nativeElement;
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('emits records and refreshes an OnPush, zoneless view', async () => {
        element.setAttribute('data-x', '1');
        await settle();
        await fixture.whenStable();

        expect(host.records.map(r => r.attributeName)).toEqual(['data-x']);
        expect(
            fixture.nativeElement.querySelector('output').textContent
        ).toBe('1');
    });

    it('uses the new config after it changes', async () => {
        host.config.set({ childList: true });
        await fixture.whenStable();
        element.setAttribute('data-x', '1');
        element.append('text');
        await settle();

        expect(host.records.map(r => r.type)).toEqual(['childList']);
    });

    it('keeps mutations made while the config changes', async () => {
        host.title.set('changed');
        host.config.set({ attributes: true, childList: true });
        await fixture.whenStable();
        await settle();

        expect(host.records.map(r => r.attributeName)).toContain('title');
    });

    it('falls back to the default config', async () => {
        host.config.set(null as unknown as MutationObserverInit);
        await fixture.whenStable();
        element.setAttribute('data-x', '1');
        element.append('text');
        await settle();

        expect(host.records.map(r => r.type)).toEqual([
            'attributes',
            'childList',
        ]);
    });

    it('disconnects when destroyed', async () => {
        const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect');
        host.show.set(false);
        await fixture.whenStable();
        element.setAttribute('data-x', '1');
        await settle();

        expect(disconnect).toHaveBeenCalledTimes(1);
        expect(host.records).toEqual([]);
    });

    it('never observes when destroyed before the first render', async () => {
        const observe = vi.spyOn(MutationObserver.prototype, 'observe');
        const early = TestBed.createComponent(HostComponent);
        early.changeDetectorRef.detectChanges();
        early.destroy();
        await settle();

        expect(observe).not.toHaveBeenCalled();
    });

    it('is exported by the module and has a default config', async () => {
        const moduleFixture = TestBed.createComponent(ModuleHostComponent);
        await moduleFixture.whenStable();
        moduleFixture.nativeElement.querySelector('div').append('text');
        await settle();

        expect(
            moduleFixture.componentInstance.records.map(r => r.type)
        ).toEqual(['childList']);
    });
});
