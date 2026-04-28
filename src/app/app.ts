import { Component, signal, inject } from '@angular/core';
import { ClaudeService } from './claude.service';
import { DesignComponent } from './tabs/design.component';
import { ImplementComponent } from './tabs/implement.component';
import { TestComponent } from './tabs/test.component';
import { DebugComponent } from './tabs/debug.component';

type Tab = 'design' | 'implement' | 'test' | 'debug';

const TABS: { id: Tab; icon: string; label: string }[] = [
  { id: 'design',    icon: '◈', label: 'Design'    },
  { id: 'implement', icon: '⚡', label: 'Implement' },
  { id: 'test',      icon: '✓', label: 'Test'       },
  { id: 'debug',     icon: '⊘', label: 'Debug'      },
];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [DesignComponent, ImplementComponent, TestComponent, DebugComponent],
  template: `
    <div class="app">
      <header class="header">
        <span class="logo">⚡ Angular Dev Workbench</span>

        <div class="header-right">
          @if (showKeyInput()) {
            <div class="key-row">
              <input
                class="key-input"
                type="password"
                placeholder="sk-ant-api03-..."
                [value]="claude.apiKey()"
                (input)="claude.setApiKey($any($event.target).value)"
                (keydown.enter)="showKeyInput.set(false)"
                (keydown.escape)="showKeyInput.set(false)"
                autofocus
              />
              <button class="key-save" (click)="showKeyInput.set(false)">Save</button>
            </div>
          }
          <button
            class="api-btn"
            [class.set]="claude.apiKey()"
            (click)="showKeyInput.update(v => !v)"
          >
            {{ claude.apiKey() ? '🔑 Key set' : '🔑 Add API Key' }}
          </button>
        </div>
      </header>

      <nav class="tab-bar">
        @for (tab of tabs; track tab.id) {
          <button
            class="tab"
            [class.active]="active() === tab.id"
            (click)="active.set(tab.id)"
          >
            <span class="tab-icon">{{ tab.icon }}</span>
            {{ tab.label }}
          </button>
        }
        <div class="tab-spacer"></div>
        <span class="model-badge">llama-3.3-70b (Groq)</span>
      </nav>

      <main class="content">
        @switch (active()) {
          @case ('design')    { <app-design />    }
          @case ('implement') { <app-implement /> }
          @case ('test')      { <app-test />      }
          @case ('debug')     { <app-debug />     }
        }
      </main>
    </div>
  `,
  styles: [`
    .app {
      display: grid;
      grid-template-rows: 52px 42px 1fr;
      height: 100vh;
      overflow: hidden;
    }

    /* ── Header ── */
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 20px;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
    }

    .logo {
      font-size: 15px;
      font-weight: 600;
      letter-spacing: -0.3px;
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .key-row {
      display: flex;
      gap: 6px;
    }

    .key-input {
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      color: var(--text);
      padding: 5px 10px;
      font-size: 12px;
      width: 260px;
      outline: none;
      font-family: var(--mono);
    }
    .key-input:focus { border-color: var(--accent); }

    .key-save {
      background: var(--accent);
      color: #fff;
      border: none;
      border-radius: var(--radius);
      padding: 5px 12px;
      font-size: 12px;
      cursor: pointer;
      transition: background 0.15s;
    }
    .key-save:hover { background: var(--accent-hover); }

    .api-btn {
      background: var(--surface-2);
      border: 1px solid var(--border);
      color: var(--text-dim);
      border-radius: var(--radius);
      padding: 5px 12px;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.15s;
    }
    .api-btn:hover, .api-btn.set {
      border-color: var(--accent);
      color: var(--text);
    }

    /* ── Tab bar ── */
    .tab-bar {
      display: flex;
      align-items: stretch;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      padding: 0 8px;
      gap: 2px;
    }

    .tab {
      display: flex;
      align-items: center;
      gap: 6px;
      background: none;
      border: none;
      border-bottom: 2px solid transparent;
      color: var(--text-dim);
      padding: 0 14px;
      font-size: 13px;
      cursor: pointer;
      margin-bottom: -1px;
      transition: all 0.12s;
    }
    .tab:hover { color: var(--text); }
    .tab.active { color: var(--accent); border-bottom-color: var(--accent); }

    .tab-icon { font-size: 14px; }

    .tab-spacer { flex: 1; }

    .model-badge {
      font-size: 11px;
      color: var(--text-dim);
      font-family: var(--mono);
      align-self: center;
      padding-right: 4px;
    }

    /* ── Content ── */
    .content { overflow: hidden; }
  `],
})
export class App {
  readonly claude = inject(ClaudeService);
  readonly active = signal<Tab>('design');
  readonly showKeyInput = signal(!this.claude.apiKey());
  readonly tabs = TABS;
}
