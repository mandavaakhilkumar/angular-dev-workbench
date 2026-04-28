import { Component, input, inject, signal, computed } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ClaudeService } from './claude.service';

@Component({
  selector: 'app-panel',
  standalone: true,
  template: `
    <div class="panel">
      <div class="input-side">
        <textarea
          class="input-area"
          [placeholder]="placeholder()"
          [value]="userInput()"
          (input)="userInput.set($any($event.target).value)"
          (keydown.control.enter)="generate()"
          (keydown.meta.enter)="generate()"
        ></textarea>

        @if (hints().length) {
          <div class="hints">
            @for (h of hints(); track h) {
              <button class="hint" (click)="userInput.set(h)">{{ h }}</button>
            }
          </div>
        }

        <button
          class="generate-btn"
          [disabled]="loading() || !userInput().trim()"
          (click)="generate()"
        >
          @if (loading()) {
            <span class="spinner"></span> Generating...
          } @else {
            ▶ {{ buttonLabel() }}
          }
        </button>
        <span class="shortcut-hint">Ctrl+Enter to generate</span>
      </div>

      <div class="output-side">
        @if (error()) {
          <div class="error-box"><strong>Error:</strong> {{ error() }}</div>
        }

        @if (!output() && !loading() && !error()) {
          <div class="empty-state">Output will appear here</div>
        }

        @if (loading() && !output()) {
          <div class="loading-state"><span class="spinner dark"></span> Generating&hellip;</div>
        }

        @if (output()) {
          <div class="output-content" [innerHTML]="renderedOutput()"></div>
        }
      </div>
    </div>
  `,
  styles: [`
    .panel {
      display: grid;
      grid-template-columns: 1fr 1fr;
      height: 100%;
      gap: 1px;
      background: var(--border);
    }

    .input-side, .output-side {
      background: var(--bg);
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      overflow: hidden;
    }

    .input-area {
      flex: 1;
      resize: none;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      color: var(--text);
      font-family: var(--mono);
      font-size: 13px;
      padding: 12px;
      outline: none;
      line-height: 1.6;
      transition: border-color 0.15s;
    }
    .input-area:focus { border-color: var(--accent); }
    .input-area::placeholder { color: var(--text-dim); }

    .hints {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .hint {
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: 4px;
      padding: 3px 9px;
      font-size: 11px;
      color: var(--text-dim);
      cursor: pointer;
      transition: all 0.12s;
      font-family: var(--font);
    }
    .hint:hover { color: var(--text); border-color: var(--accent); }

    .generate-btn {
      background: var(--accent);
      color: #fff;
      border: none;
      border-radius: var(--radius);
      padding: 10px 20px;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      justify-content: center;
      transition: background 0.15s;
      flex-shrink: 0;
    }
    .generate-btn:hover:not(:disabled) { background: var(--accent-hover); }
    .generate-btn:disabled { opacity: 0.45; cursor: not-allowed; }

    .shortcut-hint { font-size: 11px; color: var(--text-dim); text-align: center; }

    .output-side { overflow-y: auto; }

    .empty-state, .loading-state {
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text-dim);
      font-size: 13px;
      gap: 8px;
    }

    .error-box {
      background: rgba(248, 81, 73, 0.08);
      border: 1px solid var(--error);
      border-radius: var(--radius);
      padding: 12px;
      color: var(--error);
      font-size: 13px;
      flex-shrink: 0;
    }

    .output-content { font-size: 13px; line-height: 1.7; }

    .spinner {
      width: 13px;
      height: 13px;
      border: 2px solid rgba(255,255,255,0.3);
      border-top-color: #fff;
      border-radius: 50%;
      display: inline-block;
      animation: spin 0.6s linear infinite;
      flex-shrink: 0;
    }
    .spinner.dark {
      border-color: var(--border);
      border-top-color: var(--accent);
    }
  `],
})
export class WorkbenchPanelComponent {
  readonly systemPrompt = input.required<string>();
  readonly placeholder = input.required<string>();
  readonly hints = input<string[]>([]);
  readonly buttonLabel = input<string>('Generate');

  private claude = inject(ClaudeService);
  private sanitizer = inject(DomSanitizer);

  userInput = signal('');
  output = signal('');
  loading = signal(false);
  error = signal('');

  renderedOutput = computed(() => this.renderMarkdown(this.output()));

  async generate(): Promise<void> {
    if (!this.userInput().trim() || this.loading()) return;
    this.loading.set(true);
    this.error.set('');
    this.output.set('');

    try {
      for await (const chunk of this.claude.stream(this.systemPrompt(), this.userInput())) {
        this.output.update(prev => prev + chunk);
      }
    } catch (e: unknown) {
      this.error.set(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      this.loading.set(false);
    }
  }

  private renderMarkdown(raw: string): SafeHtml {
    if (!raw) return this.sanitizer.bypassSecurityTrustHtml('');

    const parts: string[] = [];
    let lastIndex = 0;
    const codeRe = /```(\w*)\n?([\s\S]*?)```/g;
    let m: RegExpExecArray | null;

    while ((m = codeRe.exec(raw)) !== null) {
      if (m.index > lastIndex) {
        parts.push(this.textToHtml(raw.slice(lastIndex, m.index)));
      }
      parts.push(
        `<div class="code-block">` +
        `<div class="code-lang">${this.esc(m[1] || 'text')}</div>` +
        `<pre><code>${this.esc(m[2].trim())}</code></pre>` +
        `</div>`
      );
      lastIndex = m.index + m[0].length;
    }

    if (lastIndex < raw.length) {
      parts.push(this.textToHtml(raw.slice(lastIndex)));
    }

    return this.sanitizer.bypassSecurityTrustHtml(parts.join(''));
  }

  private textToHtml(text: string): string {
    return text
      .split(/\n\n+/)
      .map(block => {
        const t = block.trim();
        if (!t) return '';
        const e = this.esc(t)
          .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
          .replace(/`([^`\n]+)`/g, '<code class="ic">$1</code>')
          .replace(/^#{3} (.+)$/gm, '<h3>$1</h3>')
          .replace(/^#{2} (.+)$/gm, '<h2>$1</h2>')
          .replace(/^# (.+)$/gm, '<h1>$1</h1>')
          .replace(/\n/g, '<br>');
        return /^<h[123]>/.test(e) ? e : `<p>${e}</p>`;
      })
      .join('');
  }

  private esc(s: string): string {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
}
