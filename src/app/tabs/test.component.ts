import { Component } from '@angular/core';
import { WorkbenchPanelComponent } from '../workbench-panel.component';

const SYSTEM = `You are an Angular testing expert. Given Angular component code or a component description, write comprehensive unit tests:

- Use Angular TestBed with standalone component setup
- Test: component creation, @Input() bindings, @Output() emissions, public methods, template rendering, and edge cases
- Use async/fakeAsync for async code, HttpClientTestingModule for HTTP
- Include a brief test plan as a top comment block
- Group tests with describe() blocks by feature area

Output one complete TypeScript test file (*.spec.ts) in a labeled code block.`;

@Component({
  selector: 'app-test',
  standalone: true,
  imports: [WorkbenchPanelComponent],
  template: `
    <app-panel
      [systemPrompt]="sys"
      placeholder="Paste your Angular component code here, or describe the component to test...

Example: A CounterComponent with a count signal, increment() and decrement() methods, and a reset button that disables when count is 0."
      [hints]="hints"
      buttonLabel="Generate Tests"
    />
  `,
})
export class TestComponent {
  sys = SYSTEM;
  hints = [
    'Component with @Input/@Output',
    'Service with HTTP calls',
    'Reactive form validation',
    'Guard / resolver',
    'Pipe transformation',
    'Signal-based component',
  ];
}
