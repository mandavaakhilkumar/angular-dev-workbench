import { Component } from '@angular/core';
import { WorkbenchPanelComponent } from '../workbench-panel.component';

const SYSTEM = `You are an Angular debugging specialist. Given an error message, stack trace, or problematic Angular code:

1. **Root cause** — identify exactly which Angular system or API is responsible
2. **Why it happens** — explain the Angular-specific reason (change detection, DI, lifecycle, etc.)
3. **Fix** — show before/after code with labeled code blocks
4. **Prevention** — one actionable tip to avoid this class of error

Be concise and direct. Skip generic advice — focus on Angular-specific diagnosis.`;

@Component({
  selector: 'app-debug',
  standalone: true,
  imports: [WorkbenchPanelComponent],
  template: `
    <app-panel
      [systemPrompt]="sys"
      placeholder="Paste your error message, stack trace, or problematic code here...

Example:
ERROR Error: NG0100: ExpressionChangedAfterItHasBeenCheckedError
Previous value: 'false'. Current value: 'true'.
at checkForChangedValue (core.mjs:12345)"
      [hints]="hints"
      buttonLabel="Diagnose"
    />
  `,
})
export class DebugComponent {
  sys = SYSTEM;
  hints = [
    'ExpressionChangedAfterChecked',
    'NullInjectorError',
    'NG0303: no directive found',
    'CORS / HTTP errors',
    'Memory leak in subscription',
    'Change detection not triggering',
  ];
}
