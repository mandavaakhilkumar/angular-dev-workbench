import { Component } from '@angular/core';
import { WorkbenchPanelComponent } from '../workbench-panel.component';

const SYSTEM = `You are an expert Angular developer using Angular 17+. Given a feature or component requirement, generate production-ready code:

- Standalone component with inline template, TypeScript, and styles
- Signals for state management (signal, computed, effect)
- inject() for dependency injection — no constructor injection
- input() / output() functions for component API
- Typed interfaces for all data structures
- No NgModules, no legacy patterns

Output one complete TypeScript file in a labeled code block. Add inline comments only where the logic is non-obvious.`;

@Component({
  selector: 'app-implement',
  standalone: true,
  imports: [WorkbenchPanelComponent],
  template: `
    <app-panel
      [systemPrompt]="sys"
      placeholder="Describe the feature or component to implement...

Example: A reactive search input that debounces HTTP requests by 300ms, shows a spinner during loading, and displays results in a dropdown with keyboard navigation (arrow keys + Enter)."
      [hints]="hints"
      buttonLabel="Implement"
    />
  `,
})
export class ImplementComponent {
  sys = SYSTEM;
  hints = [
    'Infinite scroll list',
    'Debounced search with HTTP',
    'Form with reactive validation',
    'Drag-and-drop list',
    'Chart with live data',
    'File upload with progress',
  ];
}
