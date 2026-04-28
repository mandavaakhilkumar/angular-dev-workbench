import { Component } from '@angular/core';
import { WorkbenchPanelComponent } from '../workbench-panel.component';

const SYSTEM = `You are an Angular UI architect specializing in Angular 17+. Given a UI component description, output:

1. A complete standalone Angular component (template + TypeScript + CSS in one file)
2. Angular 17+ patterns only: standalone components, signals, input()/output() functions, inject()
3. Clean, responsive CSS scoped to the component
4. A short "Design notes" section explaining key decisions

Format output with clearly labeled markdown code blocks (typescript, css). Be concise.`;

@Component({
  selector: 'app-design',
  standalone: true,
  imports: [WorkbenchPanelComponent],
  template: `
    <app-panel
      [systemPrompt]="sys"
      placeholder="Describe the UI component or page you want to design...

Example: A card grid showing user profiles with avatar, name, role badge, and a Follow button. Cards animate on hover and show a loading skeleton while data loads."
      [hints]="hints"
      buttonLabel="Design Component"
    />
  `,
})
export class DesignComponent {
  sys = SYSTEM;
  hints = [
    'Profile card with avatar',
    'Data table with sort + filter',
    'Modal dialog',
    'Sidebar navigation',
    'Search bar with autocomplete',
    'Toast notification',
  ];
}
