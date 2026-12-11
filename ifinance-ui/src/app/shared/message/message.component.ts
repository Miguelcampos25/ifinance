import { Component, Input } from '@angular/core';
import { AbstractControl, AbstractControlDirective } from '@angular/forms';

@Component({
  selector: 'app-message',
  template: `
    @if (hasError()) {
      <div class="p-message p-message-error" role="alert">{{ text }}</div>
    }
  `,
  styles: `
    .p-message-error {
      padding: 3px;
      margin: 4px 0 0;
      color: #991b1b;
    }
  `
})
export class MessageComponent {
  @Input({ required: true }) control!: AbstractControl | AbstractControlDirective;
  @Input({ required: true }) error!: string;
  @Input({ required: true }) text!: string;

  hasError(): boolean {
    return !!this.control.hasError(this.error) && !!(this.control.dirty || this.control.touched);
  }
}
