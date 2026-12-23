# ngx-mutation-observer

Angular directive that tells you when an element changes in the DOM. It uses [MutationObserver](https://developer.mozilla.org/en-US/docs/Web/API/MutationObserver).

A mutation is a change to attributes, child nodes or text. An element with a width of 50% does not mutate when the window is resized. For that, use [ngx-resize-observer](https://github.com/fidian/ngx-resize-observer). To know when an element scrolls into view, use [ngx-visibility](https://github.com/fidian/ngx-visibility).


## Installation

    npm install ngx-mutation-observer

Version 3 is for Angular 22. It works with or without zone.js, with `OnPush` components and with server-side rendering, where it does nothing.


## Usage

Import the directive in your component. In an `NgModule`, import `NgxMutationObserverModule` instead.

```ts
import { Component } from '@angular/core';
import { NgxMutationObserverDirective } from 'ngx-mutation-observer';

@Component({
    selector: 'app-example',
    imports: [NgxMutationObserverDirective],
    template: `<div (onMutation)="handleMutation($event)"></div>`,
})
export class ExampleComponent {
    handleMutation(records: MutationRecord[]) {
        console.log(records);
    }
}
```

By default this reports changes to the element's own attributes and its direct children. Set `mutationConfig` to any [MutationObserver options](https://developer.mozilla.org/en-US/docs/Web/API/MutationObserver/observe#options) to change that. Your options replace the defaults.

```html
<!-- Only the "class" attribute. -->
<div
    (onMutation)="handleMutation($event)"
    [mutationConfig]="{ attributeFilter: ['class'] }"
></div>

<!-- Everything inside the element, including edits to existing text. -->
<div
    (onMutation)="handleMutation($event)"
    [mutationConfig]="{ childList: true, characterData: true, subtree: true }"
></div>
```

Changing the observed element in the handler causes another event, so avoid endless loops.


## Development

`npm start` runs the demo in `projects/demo`. `npm test` needs Google Chrome. `npm run build && npm run test:package` checks the built package in a small app.


## License

[MIT](LICENSE.md)
