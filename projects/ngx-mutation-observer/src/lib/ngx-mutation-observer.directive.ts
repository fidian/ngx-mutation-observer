import {
    afterNextRender,
    Directive,
    ElementRef,
    EventEmitter,
    Input,
    NgZone,
    OnChanges,
    OnDestroy,
    Output,
    SimpleChanges,
} from '@angular/core';

const DEFAULT_CONFIG: MutationObserverInit = {
    attributes: true,
    characterData: true,
    childList: true,
};

@Directive({
    selector: '[onMutation]',
})
export class NgxMutationObserverDirective implements OnChanges, OnDestroy {
    @Input() mutationConfig: MutationObserverInit = { ...DEFAULT_CONFIG };
    @Output() onMutation = new EventEmitter<MutationRecord[]>();
    private observer: MutationObserver | null = null;

    constructor(
        private readonly elementRef: ElementRef,
        private readonly ngZone: NgZone
    ) {
        afterNextRender(() => {
            this.observe();
        });
    }

    ngOnChanges(changes: SimpleChanges) {
        if (this.observer && changes['mutationConfig']) {
            this.observe();
        }
    }

    ngOnDestroy() {
        this.observer?.disconnect();
        this.observer = null;
    }

    private observe() {
        this.observer ??= new MutationObserver(mutations => {
            this.ngZone.run(() => {
                this.onMutation.emit(mutations);
            });
        });

        // Observing the same element again replaces the options. Do not
        // disconnect first because that drops undelivered records.
        this.observer.observe(
            this.elementRef.nativeElement,
            this.mutationConfig && typeof this.mutationConfig === 'object'
                ? this.mutationConfig
                : DEFAULT_CONFIG
        );
    }
}
