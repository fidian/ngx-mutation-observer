import '@angular/compiler';
import { Component, NgModule } from '@angular/core';
import {
    BootstrapContext,
    bootstrapApplication,
} from '@angular/platform-browser';
import {
    provideServerRendering,
    renderApplication,
} from '@angular/platform-server';
import {
    NgxMutationObserverDirective,
    NgxMutationObserverModule,
} from 'ngx-mutation-observer';

@Component({
    selector: 'app-legacy',
    standalone: false,
    template: `<p (onMutation)="handle($event)">module</p>`,
})
class LegacyComponent {
    handle(records: MutationRecord[]) {
        console.log(records.length);
    }
}

@NgModule({
    declarations: [LegacyComponent],
    exports: [LegacyComponent],
    imports: [NgxMutationObserverModule],
})
class LegacyModule {}

@Component({
    selector: 'app-root',
    imports: [LegacyModule, NgxMutationObserverDirective],
    template: `
        <p (onMutation)="handle($event)" [mutationConfig]="{ subtree: true, childList: true }">
            standalone
        </p>
        <app-legacy />
    `,
})
class AppComponent {
    handle(records: MutationRecord[]) {
        console.log(records.length);
    }
}

const html = await renderApplication(
    (context: BootstrapContext) =>
        bootstrapApplication(
            AppComponent,
            { providers: [provideServerRendering()] },
            context
        ),
    { document: '<app-root></app-root>', url: '/' }
);

for (const text of ['standalone', 'module']) {
    if (!html.includes(text)) {
        throw new Error(`Server render is missing "${text}": ${html}`);
    }
}

console.log('Package installs, compiles and renders on the server.');
